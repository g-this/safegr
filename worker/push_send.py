"""Send web-push notifications for today's serious Greek alerts and emergencies.

Needs VAPID_PRIVATE_KEY (and optionally VAPID_SUBJECT, default mailto:info@asfales.gr); without the key it does nothing.
Each alert is sent once (table chan_posted, channel 'push'). Subscribers who chose a region get alerts for that region
and nationwide ones; subscribers with no region get everything. Dead subscriptions (404/410) are deleted.
Env: CF_ACCOUNT_ID, CF_API_TOKEN, D1_DATABASE_ID. Optional: PUSH_MAX (default 5 alerts per run), PUSH_MIN_SEVERITY (default 4).
"""
import json
import os
import sys

from common import d1, log
from post_channels import link_for, since_iso
from taxonomy import NATIONWIDE


def main():
    key = os.getenv("VAPID_PRIVATE_KEY") or ""
    if not key:
        log("push: VAPID_PRIVATE_KEY not set, skipping")
        return
    from pywebpush import WebPushException, webpush

    d1("CREATE TABLE IF NOT EXISTS chan_posted (id TEXT, channel TEXT, posted_at TEXT, PRIMARY KEY (id, channel))")
    d1("CREATE TABLE IF NOT EXISTS push_subs (endpoint TEXT PRIMARY KEY, p256dh TEXT NOT NULL, auth TEXT NOT NULL, "
       "nomos_el TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL)")
    subs = d1("SELECT endpoint, p256dh, auth, nomos_el FROM push_subs")
    if not subs:
        log("push: no subscribers")
        return
    min_sev = int(os.getenv("PUSH_MIN_SEVERITY") or "4")
    rows = d1(
        "SELECT id, title_el, severity, nomos_el FROM alerts WHERE published_at >= ? AND is_import_watchlist = 0 "
        "AND (severity >= ? OR (domain_type = 'hazard' AND severity >= 2)) AND id NOT IN (SELECT id FROM chan_posted WHERE channel = 'push') "
        "ORDER BY severity DESC, published_at DESC LIMIT ?", [since_iso(), min_sev, int(os.getenv("PUSH_MAX") or "5")])
    sent = dead = 0
    claims = {"sub": os.getenv("VAPID_SUBJECT") or "mailto:info@asfales.gr"}
    for r in rows:
        payload = json.dumps({"title": r["title_el"][:120], "body": "asfales.gr", "url": link_for(r).replace("https://asfales.gr", "")})
        for s in subs:
            if s["nomos_el"] and r["nomos_el"] not in (s["nomos_el"], NATIONWIDE):
                continue
            try:
                webpush({"endpoint": s["endpoint"], "keys": {"p256dh": s["p256dh"], "auth": s["auth"]}}, payload,
                        vapid_private_key=key, vapid_claims=dict(claims), timeout=10)
                sent += 1
            except WebPushException as e:
                code = getattr(e.response, "status_code", None)
                if code in (404, 410):
                    d1("DELETE FROM push_subs WHERE endpoint = ?", [s["endpoint"]])
                    subs = [x for x in subs if x["endpoint"] != s["endpoint"]]
                    dead += 1
                else:
                    log(f"push failed: HTTP {code}")
            except Exception as e:
                log(f"push failed: {type(e).__name__}")
        d1("INSERT OR IGNORE INTO chan_posted (id, channel, posted_at) VALUES (?, 'push', datetime('now'))", [r["id"]])
    log(f"push: {len(rows)} alerts, {sent} sent, {dead} subscriptions removed")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        log(f"push FAILED: {type(e).__name__}")
        sys.exit(1)
