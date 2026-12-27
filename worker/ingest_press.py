"""Safety net for recalls that the press reports before ΕΦΕΤ lists them (example: WOWCHI MOCHI, published by the
distributor and the news on 7 Dec, not yet on efet.gr).

Reads Google News RSS searches for Greek recall news, lets Gemini decide if an item really reports a recall in Greece
and whether we already list it, and stores it as «Δημοσίευμα Τύπου» with a clear note that the official notice is
pending. These items are capped at severity 3 (so they are never auto-posted to Facebook) and are removed when the
official ΕΦΕΤ item arrives (see common.drop_press_duplicates) or after PRESS_KEEP_DAYS.
Only the headline and the news summary are used; we always link to the article.
Env: GEMINI_API_KEY, CF_ACCOUNT_ID, CF_API_TOKEN, D1_DATABASE_ID. Optional: PRESS_MAX_NEW (6), PRESS_KEEP_DAYS (5), PRESS_SINCE_DAYS (3)
"""
import copy
import hashlib
import os
import re
import sys
import time
from datetime import datetime, timedelta, timezone

from common import QuotaExhausted, d1, gemini_json, generic_words, insert, log, official_texts, same_recall
from ingest import PROMPT as BASE_PROMPT, SCHEMA as BASE_SCHEMA, build_row
from ingest_cyber import feed_items, gnews, iso
from taxonomy import NATIONWIDE

HEALTH = "Φάρμακα & Ιατροτεχνολογικά"
FEEDS = [
    {"key": "gn-efet", "name": "Google News", "hint": False, "cap": 6,
     "url": gnews("ΕΦΕΤ ανάκληση when:3d")},
    {"key": "gn-recall", "name": "Google News", "hint": False, "cap": 6,
     "url": gnews('ανάκληση προϊόντος OR "ανακαλείται" OR "ανακαλεί" παρτίδες καταναλωτές when:3d')},
    # supermarkets announce their own recalls (e.g. lidl-hellas.gr) before or without an ΕΦΕΤ notice
    {"key": "gn-retail", "name": "Google News", "hint": False, "cap": 6,
     "url": gnews('ανάκληση (Lidl OR ΑΒ OR Σκλαβενίτης OR Μασούτης OR "My market" OR Μετρό OR Γαλαξίας) προϊόν when:3d')},
]
PLACEHOLDER = re.compile(r"\s*(δεν αναφέρεται|δείτε την πηγή)", re.I)
RECALL_WORDS = re.compile(r"ανάκλη|ανακαλ|ανακλήθ|απόσυρ|ανακλ", re.I)

SCHEMA = copy.deepcopy(BASE_SCHEMA)
SCHEMA["properties"]["is_duplicate"] = {"type": "BOOLEAN"}
SCHEMA["properties"]["in_greece"] = {"type": "BOOLEAN"}
SCHEMA["properties"]["has_product_name"] = {"type": "BOOLEAN"}
SCHEMA["required"] += ["is_duplicate", "in_greece", "has_product_name"]

PROMPT = BASE_PROMPT + """
EXTRA RULES for this item. It is NOT the official notice: it is a news headline plus a short summary written by a news site.
- is_recall: true ONLY if it reports a recall or withdrawal of a consumer product that applies in Greece (ordered by ΕΦΕΤ or another Greek authority, or done by a company in Greece). false for opinions, old stories, recalls in other countries only, fines, inspections.
- in_greece: true if the recall applies to products sold in Greece.
- is_duplicate: true if the SAME product recall is already in the ALREADY LISTED titles (same product and reason), even if worded differently.
- has_product_name: true ONLY if the text names the exact recalled product (brand and product, e.g. «WOWCHI MOCHI SALTED CARAMEL»). false if it only says «παγωτά», «προϊόντα», «τρόφιμα» or names only a company or a category. Never guess a name.
- product_ref: START with the exact product name as written, then the batch numbers and dates that appear in the text; if no batches are given add «Παρτίδες: δείτε την πηγή». brand_name: the brand or company as written.
- abstract_el / abstract_en: one extra last sentence: «Δημοσίευμα Τύπου: η επίσημη ανακοίνωση του ΕΦΕΤ δεν έχει ακόμη καταχωριστεί εδώ. Έλεγξε την πηγή και τις παρτίδες.» / the same in English.
"""


def main():
    max_new = int(os.getenv("PRESS_MAX_NEW") or "6")
    keep = int(os.getenv("PRESS_KEEP_DAYS") or "5")
    since = iso(datetime.now(timezone.utc) - timedelta(days=int(os.getenv("PRESS_SINCE_DAYS") or "3")))

    d1("CREATE TABLE IF NOT EXISTS ingest_skips (id TEXT PRIMARY KEY)")
    d1("DELETE FROM alerts WHERE id LIKE 'press-%' AND published_at < datetime('now', ?)", [f"-{keep} days"])
    # no recall without an exact product name; and none that an official item already covers
    d1("DELETE FROM alerts WHERE id LIKE 'press-%' AND (product_ref IS NULL OR product_ref = '' OR product_ref LIKE 'Δεν αναφέρεται%' OR product_ref LIKE 'Δείτε την πηγή%')")
    official = official_texts()
    generic = generic_words(official)
    for r in d1("SELECT id, title_el, brand_name, product_ref FROM alerts WHERE id LIKE 'press-%'"):
        if any(same_recall(f"{r['title_el']} {r['brand_name']} {r['product_ref']}", o, generic) for o in official):
            d1("DELETE FROM alerts WHERE id = ?", [r["id"]])
            log(f"removed press report {r['id']}: an official item covers it")
    known = {r["id"] for r in d1("SELECT id FROM alerts WHERE id LIKE 'press-%'")}
    known |= {r["id"] for r in d1("SELECT id FROM ingest_skips WHERE id LIKE 'press-%'")}

    todo, ok = [], 0
    for f in FEEDS:
        try:
            items = feed_items(f, since)
            ok += 1
        except Exception as e:
            log(f"source failed: {f['key']}: {type(e).__name__}: {e}")
            continue
        for it in items:
            it["id"] = it["id"].replace("cyber-", "press-", 1)
            if it["id"] in known or not RECALL_WORDS.search(it["ref"]):
                continue
            todo.append(it)
        log(f"{f['key']}: {len(items)} items, {len([t for t in todo if f['key'] in t['id']])} look like recalls and are new")
    if not ok:
        log("every press source failed")
        sys.exit(1)

    recent = [r["title_el"] for r in d1(
        "SELECT title_el FROM alerts WHERE domain_type = 'product' AND published_at >= datetime('now', '-14 days') "
        "ORDER BY published_at DESC LIMIT 60")]
    done = failed = 0
    for it in todo[:max_new]:
        try:
            listed = "\n".join(f"- {t}" for t in recent) or "(nothing yet)"
            ai = gemini_json(PROMPT, SCHEMA, f"ALREADY LISTED:\n{listed}\n\nITEM:\n{it['text'][:2500]}")
            named = bool(ai["has_product_name"]) and len((ai["product_ref"] or "").strip()) >= 6 and not PLACEHOLDER.match(ai["product_ref"])
            covered = any(same_recall(f"{ai['title_el']} {ai['brand_name']} {ai['product_ref']}", o, generic) for o in official)
            if not ai["is_recall"] or not ai["in_greece"] or ai["is_duplicate"] or covered or not named or ai["category_el"] == HEALTH:
                d1("INSERT OR IGNORE INTO ingest_skips (id) VALUES (?)", [it["id"]])
                why = ("duplicate" if ai["is_duplicate"] or covered else "no exact product name" if not named
                       else "health (own collector)" if ai["category_el"] == HEALTH else "not a Greek recall")
                log(f"skip ({why}): {it['ref'][:70]}")
                continue
            row = build_row("x", it["url"], None, ai)
            row.update({
                "id": it["id"], "reference_code": it["id"], "source_agency": f"Δημοσίευμα Τύπου: {it['agency']}",
                "published_at": it["when"], "severity": min(3, row["severity"]),
                "image_credit": None, "nomos_el": row["nomos_el"] or NATIONWIDE,
            })
            insert(row)
            done += 1
            recent.insert(0, ai["title_el"])
            log(f"saved {it['id']}: {ai['title_el']}")
        except QuotaExhausted as e:
            log(f"STOP: {e}. Remaining items are retried on the next run.")
            break
        except Exception as e:
            failed += 1
            log(f"FAILED {it['id']}: {e}")
        time.sleep(12)
    log(f"done: {done} saved, {failed} failed")
    if failed and not done:
        sys.exit(1)


if __name__ == "__main__":
    main()
