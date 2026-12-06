"""Post new SERIOUS alerts (severity >= 4, last 48 h) to the asfales.gr Facebook page.

Does nothing unless both secrets exist: FB_PAGE_ID and FB_PAGE_TOKEN (a long-lived Page access token).
Each alert is posted once (table fb_posted). At most FB_MAX_POSTS per run (default 2).
Env: CF_ACCOUNT_ID, CF_API_TOKEN, D1_DATABASE_ID, FB_PAGE_ID, FB_PAGE_TOKEN
"""
import os
import sys

import requests

from common import UA, d1, log

SITE = "https://asfales.gr"


def main():
    page, token = os.getenv("FB_PAGE_ID", "").strip(), os.getenv("FB_PAGE_TOKEN", "").strip()
    if not page or not token:
        log("Facebook posting skipped: FB_PAGE_ID / FB_PAGE_TOKEN not set.")
        return
    limit = int(os.getenv("FB_MAX_POSTS") or "2")

    d1("CREATE TABLE IF NOT EXISTS fb_posted (id TEXT PRIMARY KEY, posted_at TEXT)")
    rows = d1(
        "SELECT id, title_el, severity FROM alerts "
        "WHERE severity >= 4 AND published_at >= datetime('now', '-48 hours') "
        "AND id NOT IN (SELECT id FROM fb_posted) "
        "ORDER BY severity DESC, published_at DESC LIMIT ?", [limit])
    log(f"{len(rows)} alerts to post")
    failures = 0
    for r in rows:
        link = f"{SITE}/alert/{r['id']}"
        msg = f"⚠️ {r['title_el']}\n\nΔείτε λεπτομέρειες και τι να κάνετε:"
        resp = requests.post(f"https://graph.facebook.com/{page}/feed", headers=UA,
                             data={"message": msg, "link": link, "access_token": token}, timeout=30)
        if resp.ok:
            d1("INSERT OR IGNORE INTO fb_posted (id, posted_at) VALUES (?, datetime('now'))", [r["id"]])
            log(f"posted {r['id']}")
        else:
            failures += 1
            # the token is never printed; Facebook's error text is safe to show
            log(f"FAILED {r['id']}: HTTP {resp.status_code} {resp.text[:300]}")
    if failures and failures == len(rows):
        sys.exit(1)


if __name__ == "__main__":
    main()
