"""Post new alerts of ANY severity (last 24 h) to a Telegram channel and/or a Viber channel, each with a category tag.

Each channel is used only when its secrets exist, so nothing happens until you set them:
  Telegram: TG_BOT_TOKEN (from @BotFather) and TG_CHAT_ID (e.g. @asfales_gr, the bot must be an admin of the channel)
  Viber:    VIBER_TOKEN (channel info screen -> Developer Tools) and VIBER_FROM (channel super admin id)
Each alert is posted once per channel (table chan_posted). At most CHAN_MAX_POSTS per channel per run (default 10, most severe first).
Optional: CHAN_MIN_SEVERITY (default 1 = everything), CHAN_HOURS (default 24).
Env: CF_ACCOUNT_ID, CF_API_TOKEN, D1_DATABASE_ID
"""
import os
import sys
import time

import requests

from common import UA, d1, log

SITE = "https://asfales.gr"
MIN_SEVERITY = int(os.getenv("CHAN_MIN_SEVERITY") or "1")
HOURS = int(os.getenv("CHAN_HOURS") or "24")
NATIONWIDE = "Πανελλαδικά"


def tag_for(r):
    """Category tag line, e.g. «🔐 #Κυβερνοασφάλεια #Ελλάδα»."""
    if r["domain_type"] == "water":
        tag = "💧 #Νερό"
    elif r["category_el"] == "Κυβερνοασφάλεια":
        tag = "🔐 #Κυβερνοασφάλεια " + ("#Παγκόσμια" if r["is_import_watchlist"] else "#Ελλάδα")
    elif r["category_el"] == "Φάρμακα & Ιατροτεχνολογικά":
        tag = "💊 #Φάρμακα"
    elif r["category_el"] == "Τρόφιμα" or r["category_el"] == "Ποτά":
        tag = "🍽️ #Τρόφιμα" + (" #Εισαγόμενα" if r["is_import_watchlist"] else "")
    else:
        tag = "🛒 #Προϊόντα" + (" #Εισαγόμενα" if r["is_import_watchlist"] else "")
    return tag


def severity_for(sev):
    return "🔴 Υψηλή σοβαρότητα" if sev >= 4 else "🟠 Μέτρια σοβαρότητα" if sev == 3 else "🟢 Χαμηλή σοβαρότητα"


def text_for(r):
    where = f"\n📍 Π.Ε. {r['nomos_el']}" if r["nomos_el"] and r["nomos_el"] != NATIONWIDE else ""
    return (f"{tag_for(r)} · {severity_for(r['severity'])}\n"
            f"⚠️ {r['title_el']}{where}\n\n"
            f"Τι να κάνετε και επίσημη πηγή:\n{SITE}/alert/{r['id']}")


def send_telegram(token, chat, r):
    try:
        resp = requests.post(f"https://api.telegram.org/bot{token}/sendMessage", headers=UA,
                             json={"chat_id": chat, "text": text_for(r)}, timeout=30)
    except requests.RequestException as e:  # the message of the exception can contain the token URL
        return False, type(e).__name__
    return resp.ok, f"HTTP {resp.status_code} {resp.text[:200]}"


def send_viber(token, sender, r):
    try:
        resp = requests.post("https://chatapi.viber.com/pa/post", headers=UA, timeout=30,
                             json={"auth_token": token, "from": sender, "type": "text", "text": text_for(r)})
    except requests.RequestException as e:
        return False, type(e).__name__
    ok = resp.ok and resp.json().get("status") == 0
    return ok, f"HTTP {resp.status_code} {resp.text[:200]}"


def main():
    channels = []
    tg_token, tg_chat = os.getenv("TG_BOT_TOKEN", "").strip(), os.getenv("TG_CHAT_ID", "").strip()
    if tg_token and tg_chat:
        channels.append(("telegram", lambda r: send_telegram(tg_token, tg_chat, r)))
    v_token, v_from = os.getenv("VIBER_TOKEN", "").strip(), os.getenv("VIBER_FROM", "").strip()
    if v_token and v_from:
        channels.append(("viber", lambda r: send_viber(v_token, v_from, r)))
    if not channels:
        log("Channel posting skipped: no TG_BOT_TOKEN/TG_CHAT_ID or VIBER_TOKEN/VIBER_FROM set.")
        return

    d1("CREATE TABLE IF NOT EXISTS chan_posted (id TEXT, channel TEXT, posted_at TEXT, PRIMARY KEY (id, channel))")
    limit = int(os.getenv("CHAN_MAX_POSTS") or "10")
    failed_all = True
    for name, send in channels:
        rows = d1(
            "SELECT id, title_el, severity, domain_type, category_el, is_import_watchlist, nomos_el FROM alerts "
            "WHERE severity >= ? AND published_at >= datetime('now', ?) "
            "AND id NOT IN (SELECT id FROM chan_posted WHERE channel = ?) "
            "ORDER BY severity DESC, published_at DESC LIMIT ?", [MIN_SEVERITY, f"-{HOURS} hours", name, limit])
        log(f"{name}: {len(rows)} alerts to post")
        for r in rows:
            ok, info = send(r)
            if ok:
                failed_all = False
                d1("INSERT OR IGNORE INTO chan_posted (id, channel, posted_at) VALUES (?, ?, datetime('now'))", [r["id"], name])
                log(f"{name}: posted {r['id']}")
            else:
                log(f"{name}: FAILED {r['id']}: {info}")
            time.sleep(1.2)
        if not rows:
            failed_all = False
    if failed_all:
        sys.exit(1)


if __name__ == "__main__":
    main()
