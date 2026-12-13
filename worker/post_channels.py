"""Post new alerts of ANY severity (last 24 h) to a Telegram channel and/or a Viber channel, each with a category tag.

Each channel is used only when its secrets exist, so nothing happens until you set them:
  Telegram: TG_BOT_TOKEN (from @BotFather) and TG_CHAT_ID (e.g. @asfales_gr, the bot must be an admin of the channel)
  Viber:    VIBER_TOKEN (channel info screen -> Developer Tools) and VIBER_FROM (channel super admin id)
Each alert is posted once per channel (table chan_posted). At most CHAN_MAX_POSTS per channel per run (default 10, most severe first).
Greek items come first; imported ones only when severity >= CHAN_IMPORT_MIN_SEVERITY (default 4), at most CHAN_MAX_IMPORTS (default 2) per run; near-duplicate titles are skipped.
Every post carries a picture: the official image_url if there is one, else our category card (public/cards, needs a deploy).
Only alerts published TODAY (Athens time) are posted; older ones stay on the site. Optional: CHAN_MIN_SEVERITY (default 1 = everything),
CHAN_HOURS (use the last N hours instead of today).
Env: CF_ACCOUNT_ID, CF_API_TOKEN, D1_DATABASE_ID
"""
import os
import sys
import time
from datetime import datetime, timedelta, timezone
from urllib.parse import quote
from zoneinfo import ZoneInfo

import requests

from common import UA, d1, generic_words, log, same_recall

SITE = "https://asfales.gr"
MIN_SEVERITY = int(os.getenv("CHAN_MIN_SEVERITY") or "1")
HOURS = int(os.getenv("CHAN_HOURS") or "0")  # 0 = only alerts published today (Athens time)
NATIONWIDE = "Πανελλαδικά"
IMPORT_MIN_SEVERITY = int(os.getenv("CHAN_IMPORT_MIN_SEVERITY") or "4")
VIBER_ALL = os.getenv("VIBER_ALL") == "1"  # set to 1 to restore Viber posting of imports and picture-less items
MAX_IMPORTS = int(os.getenv("CHAN_MAX_IMPORTS") or "2")  # EU/imported items per channel per run, so Greek items are not buried


def since_iso():
    """Start of today in Athens (or now minus CHAN_HOURS), as the UTC ISO string used by published_at."""
    if HOURS:
        start = datetime.now(timezone.utc) - timedelta(hours=HOURS)
    else:
        start = datetime.now(ZoneInfo("Europe/Athens")).replace(hour=0, minute=0, second=0, microsecond=0)
    return start.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def link_for(r):
    return f"{SITE}/alert/{quote(str(r['id']), safe='')}"


def tag_for(r):
    """Category tag line, e.g. «🔐 #Κυβερνοασφάλεια #Ελλάδα»."""
    if r["domain_type"] == "hazard":
        tag = "🚨 #Έκτακτα " + ("#Σεισμός" if r.get("subcategory_el") == "Σεισμοί" else "#Καιρός")
    elif r["domain_type"] == "water":
        tag = "💧 #Νερό"
    elif r["category_el"] == "Κυβερνοασφάλεια" and r.get("subcategory_el") == "Διακοπές υπηρεσιών":
        tag = "📡 #Υπηρεσίες " + ("#Παγκόσμια" if r["is_import_watchlist"] else "#Ελλάδα")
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
            f"Τι να κάνετε και επίσημη πηγή:\n{link_for(r)}")


def card_for(r):
    """Our own category card (public/cards/*.jpg), used when the alert has no official image."""
    if r["domain_type"] == "hazard":
        k = "hazard"
    elif r["domain_type"] == "water":
        k = "water"
    elif r["category_el"] == "Κυβερνοασφάλεια":
        k = "cyberworld" if r["is_import_watchlist"] else "cyber"
    elif r["category_el"] == "Φάρμακα & Ιατροτεχνολογικά":
        k = "health"
    elif r["category_el"] in ("Τρόφιμα", "Ποτά"):
        k = "food"
    else:
        k = "products"
    return f"{SITE}/cards/{k}.jpg"


def photo_of(r):
    """The alert's official image if it has one, otherwise the category card."""
    u = str(r.get("image_url") or "")
    return u if u.startswith("https://") and len(u) < 500 else card_for(r)


def short_caption(r):
    link = link_for(r)
    emoji = tag_for(r).split(" ")[0]
    room = 118 - len(link) - len(emoji) - 3
    title = r["title_el"] if len(r["title_el"]) <= room else r["title_el"][:room - 1].rstrip() + "…"
    return f"{emoji} {title}\n{link}"


def send_telegram(token, chat, r):
    try:
        photo = photo_of(r)
        if photo:
            resp = requests.post(f"https://api.telegram.org/bot{token}/sendPhoto", headers=UA,
                                 json={"chat_id": chat, "photo": photo, "caption": text_for(r)[:1000]}, timeout=30)
            if resp.ok:
                return True, "photo"
        resp = requests.post(f"https://api.telegram.org/bot{token}/sendMessage", headers=UA,
                             json={"chat_id": chat, "text": text_for(r)}, timeout=30)
    except requests.RequestException as e:  # the message of the exception can contain the token URL
        return False, type(e).__name__
    return resp.ok, f"HTTP {resp.status_code} {resp.text[:200]}"


def send_viber(token, sender, r):
    try:
        photo = photo_of(r)
        if photo:
            resp = requests.post("https://chatapi.viber.com/pa/post", headers=UA, timeout=30,
                                 json={"auth_token": token, "from": sender, "type": "picture", "text": short_caption(r), "media": photo})
            if resp.ok and resp.json().get("status") == 0:
                return True, "photo"
            log(f"viber: photo post failed ({resp.text[:120]}), sending text instead")
        resp = requests.post("https://chatapi.viber.com/pa/post", headers=UA, timeout=30,
                             json={"auth_token": token, "from": sender, "type": "text", "text": text_for(r)})
    except requests.RequestException as e:
        return False, type(e).__name__
    ok = resp.ok and resp.json().get("status") == 0
    return ok, f"HTTP {resp.status_code} {resp.text[:200]}"


def has_official_image(r):
    u = str(r.get("image_url") or "")
    return u.startswith("https://") and len(u) < 500


def pick(name, limit):
    """Candidates for one channel: Greek first, no near-duplicates of recent posts or of each other, few imports."""
    rows = d1(
        "SELECT id, title_el, severity, domain_type, category_el, subcategory_el, is_import_watchlist, nomos_el, image_url, published_at FROM alerts "
        "WHERE severity >= ? AND published_at >= ? "
        "AND id NOT IN (SELECT id FROM chan_posted WHERE channel = ?) "
        "ORDER BY is_import_watchlist ASC, severity DESC, published_at DESC LIMIT 80", [MIN_SEVERITY, since_iso(), name])
    recent = [r["title_el"] for r in d1(
        "SELECT a.title_el FROM chan_posted c JOIN alerts a ON a.id = c.id "
        "WHERE c.channel = ? AND c.posted_at >= datetime('now', '-7 days')", [name])]
    generic = generic_words(recent + [r["title_el"] for r in rows])
    chosen, imports = [], 0
    for r in rows:
        if len(chosen) >= limit:
            break
        t = r["title_el"]
        if any(same_recall(t, x, generic) for x in recent + [c["title_el"] for c in chosen]):
            log(f"{name}: skip near-duplicate {r['id']}: {t[:60]}")
            continue
        if name == "viber" and (r["is_import_watchlist"] or not has_official_image(r)) and not VIBER_ALL:
            continue  # Viber: only items we publish on the site (Greek, not EU imports) that have an official picture
        if r["domain_type"] == "hazard" and r["severity"] < 2:
            continue  # small quakes (below M4.5) stay on the site only
        if r["is_import_watchlist"] and r["domain_type"] != "water":
            if r["severity"] < IMPORT_MIN_SEVERITY or imports >= MAX_IMPORTS:
                continue
            imports += 1
        chosen.append(r)
    if os.getenv("CHAN_ONLY"):  # backfill: oldest first so the channel reads in order
        chosen.sort(key=lambda r: r["published_at"])
    return chosen


def main():
    channels = []
    tg_token, tg_chat = os.getenv("TG_BOT_TOKEN", "").strip(), os.getenv("TG_CHAT_ID", "").strip()
    if tg_token and tg_chat:
        channels.append(("telegram", lambda r: send_telegram(tg_token, tg_chat, r)))
    v_token, v_from = os.getenv("VIBER_TOKEN", "").strip(), os.getenv("VIBER_FROM", "").strip()
    if v_token and v_from:
        channels.append(("viber", lambda r: send_viber(v_token, v_from, r)))
    only = os.getenv("CHAN_ONLY", "").strip()
    if only:
        channels = [c for c in channels if c[0] == only]
    if not channels:
        log("Channel posting skipped: no TG_BOT_TOKEN/TG_CHAT_ID or VIBER_TOKEN/VIBER_FROM set.")
        return

    d1("CREATE TABLE IF NOT EXISTS chan_posted (id TEXT, channel TEXT, posted_at TEXT, PRIMARY KEY (id, channel))")
    limit = int(os.getenv("CHAN_MAX_POSTS") or "10")
    failed_all = True
    for name, send in channels:
        rows = pick(name, limit)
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
