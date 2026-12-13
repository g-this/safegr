"""Earthquakes in/near Greece -> D1 (tab «Έκτακτα»), no AI: deterministic.

Source: USGS earthquake catalogue (public GeoJSON API, https://earthquake.usgs.gov/fdsnws/event/1/).
The official Greek source is the Geodynamic Institute of the National Observatory of Athens (NOA);
every item points to it. Env: CF_ACCOUNT_ID, CF_API_TOKEN, D1_DATABASE_ID.
Optional: QUAKE_MIN_MAG (default 4.0), QUAKE_DAYS (default 3).
"""
import os
import re
import sys
from datetime import datetime, timedelta, timezone

import requests

from common import UA, d1, insert, log
from taxonomy import NATIONWIDE

API = "https://earthquake.usgs.gov/fdsnws/event/1/query"
NOA = "https://www.gein.noa.gr/en/seismicity/earthquake-catalogs/"
OTHER = re.compile(r"Turkey|T[uü]rkiye|Albania|Bulgaria|Macedonia|Italy|Libya|Egypt|Cyprus|Syria|Montenegro|Serbia|Kosovo|Lebanon|Israel", re.I)


def severity(m):
    return 5 if m >= 6.0 else 4 if m >= 5.5 else 3 if m >= 5.0 else 2 if m >= 4.5 else 1


def main():
    min_mag = float(os.getenv("QUAKE_MIN_MAG") or "4.0")
    days = int(os.getenv("QUAKE_DAYS") or "3")
    start = (datetime.now(timezone.utc) - timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%S")
    r = requests.get(API, params={
        "format": "geojson", "starttime": start, "minmagnitude": min_mag, "orderby": "time",
        "minlatitude": 34.5, "maxlatitude": 42.0, "minlongitude": 19.0, "maxlongitude": 30.0,
    }, headers=UA, timeout=30)
    r.raise_for_status()
    feats = r.json().get("features", [])
    log(f"USGS returned {len(feats)} events (M>={min_mag}, last {days} days)")

    known = {x["id"] for x in d1("SELECT id FROM alerts WHERE id LIKE 'quake-%'")}
    done = 0
    for f in feats:
        p = f.get("properties") or {}
        mag, place, ms = p.get("mag"), p.get("place") or "", p.get("time")
        rid = f"quake-{f.get('id')}"
        if mag is None or not ms or rid in known or OTHER.search(place):
            continue
        when = datetime.fromtimestamp(ms / 1000, timezone.utc)
        title_el = f"Σεισμός {mag:.1f} Ρίχτερ: {place}"
        title_en = f"Earthquake M{mag:.1f}: {place}"
        abstract_el = (f"Σεισμός μεγέθους {mag:.1f} καταγράφηκε στις {when.strftime('%d/%m/%Y %H:%M')} UTC "
                       f"({place}). Τα στοιχεία είναι αρχικά και μπορεί να αναθεωρηθούν. "
                       "Επίσημη πηγή για την Ελλάδα: Γεωδυναμικό Ινστιτούτο Εθνικού Αστεροσκοπείου Αθηνών.")
        abstract_en = (f"An earthquake of magnitude {mag:.1f} was recorded at {when.strftime('%Y-%m-%d %H:%M')} UTC "
                       f"({place}). Figures are preliminary and may be revised. "
                       "Official source for Greece: Geodynamic Institute of the National Observatory of Athens.")
        insert({
            "id": rid, "reference_code": str(f.get("id")), "source_agency": "USGS",
            "source_url": p.get("url") or NOA,
            "published_at": when.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "domain_type": "hazard", "category_el": "Έκτακτα", "category_en": "Emergencies",
            "subcategory_el": "Σεισμοί", "subcategory_en": "Earthquakes", "nomos_el": NATIONWIDE,
            "origin_country_el": "Ελλάδα", "is_import_watchlist": 0,
            "brand_name": f"M{mag:.1f}", "product_ref": place[:120], "severity": severity(mag),
            "title_el": title_el, "title_en": title_en, "abstract_el": abstract_el, "abstract_en": abstract_en,
            "image_url": None, "image_credit": None,
            "created_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        })
        done += 1
        log(f"saved {rid}: {title_el}")
    log(f"done: {done} saved, 0 failed")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        log(f"FAILED: {type(e).__name__}")
        sys.exit(1)
