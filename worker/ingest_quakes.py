"""Earthquakes in/near Greece -> D1 (tab «Έκτακτα»), no AI: deterministic.

Source: EMSC-CSEM SeismicPortal FDSN event service (CC BY 4.0, credit "EMSC-CSEM SeismicPortal"), which also carries NOA/AUTH
solutions for Greece. If it fails, the USGS earthquake catalogue (public GeoJSON API) is used instead.
The official Greek source is the Geodynamic Institute of the National Observatory of Athens (NOA);
every item points to it. Env: CF_ACCOUNT_ID, CF_API_TOKEN, D1_DATABASE_ID.
Optional: QUAKE_MIN_MAG (default 3.5), QUAKE_DAYS (default 3).
"""
import os
import re
import sys
from datetime import datetime, timedelta, timezone

import requests

from common import UA, d1, insert, log
from taxonomy import NATIONWIDE, NOMOI
from quake_places import nearest

API = "https://earthquake.usgs.gov/fdsnws/event/1/query"
EMSC_API = "https://www.seismicportal.eu/fdsnws/event/1/query"
EMSC_EVENT = "https://www.emsc-csem.org/Earthquake_information/earthquake.php?id="
NOA = "https://www.gein.noa.gr/en/seismicity/earthquake-catalogs/"
OTHER = re.compile(r"Turkey|T[uü]rkiye|Albania|Bulgaria|Macedonia|Italy|Libya|Egypt|Cyprus|Syria|Montenegro|Serbia|Kosovo|Lebanon|Israel", re.I)


def severity(m):
    return 5 if m >= 6.0 else 4 if m >= 5.5 else 3 if m >= 5.0 else 2 if m >= 4.5 else 1


REGION_EL = {
    "GREECE": "Ελλάδα", "SOUTHERN GREECE": "Νότια Ελλάδα", "CRETE, GREECE": "Κρήτη", "CENTRAL MEDITERRANEAN SEA": "Κεντρική Μεσόγειος",
    "AEGEAN SEA": "Αιγαίο", "IONIAN SEA": "Ιόνιο", "DODECANESE ISLANDS, GREECE": "Δωδεκάνησα", "NORTHERN GREECE": "Βόρεια Ελλάδα",
    "GREECE-ALBANIA BORDER REGION": "Σύνορα Ελλάδας-Αλβανίας", "GREECE-BULGARIA BORDER REGION": "Σύνορα Ελλάδας-Βουλγαρίας",
    "GREECE-MACEDONIA REGION": "Σύνορα Ελλάδας-Βόρειας Μακεδονίας", "CYCLADES ISLANDS, GREECE": "Κυκλάδες", "SOUTHERN GREECE": "Νότια Ελλάδα",
    "MEDITERRANEAN SEA": "Μεσόγειος", "CRETE": "Κρήτη", "SEA OF CRETE": "Θάλασσα της Κρήτης", "NORTH AEGEAN SEA": "Βόρειο Αιγαίο",
    "TURKEY-GREECE BORDER REGION": "Σύνορα Ελλάδας-Τουρκίας", "CENTRAL GREECE": "Κεντρική Ελλάδα", "EASTERN MEDITERRANEAN SEA": "Ανατολική Μεσόγειος",
}


def fetch_emsc(min_mag, start):
    r = requests.get(EMSC_API, params={
        "format": "json", "start": start, "minmag": min_mag, "orderby": "time", "limit": 200,
        "minlat": 34.5, "maxlat": 42.0, "minlon": 19.0, "maxlon": 30.0,
    }, headers=UA, timeout=30)
    r.raise_for_status()
    out = []
    for f in r.json().get("features", []):
        p = f.get("properties") or {}
        if p.get("mag") is None or not p.get("time"):
            continue
        t = re.sub(r"\.\d+", "", p["time"]).replace("Z", "+00:00")
        region = (p.get("flynn_region") or "").upper()
        name_el = REGION_EL.get(region, "Ευρύτερη περιοχή Ελλάδας")
        pos = f"{p.get('lat'):.2f}°N {p.get('lon'):.2f}°E" if p.get("lat") is not None and p.get("lon") is not None else ""
        out.append({
            "id": f"quake-{p.get('unid') or f.get('id')}", "ref": str(p.get("unid") or f.get("id")), "mag": float(p["mag"]),
            "place_en": f"{region.title()} ({pos})" if pos else region.title(), "place_el": f"{name_el} ({pos})" if pos else name_el,
            "region": region, "lat": p.get("lat"), "lon": p.get("lon"), "when": datetime.fromisoformat(t), "agency": "EMSC-CSEM SeismicPortal",
            "url": EMSC_EVENT + str(p.get("source_id")) if p.get("source_id") else NOA,
        })
    return out


def fetch_usgs(min_mag, start):
    r = requests.get(API, params={
        "format": "geojson", "starttime": start, "minmagnitude": min_mag, "orderby": "time",
        "minlatitude": 34.5, "maxlatitude": 42.0, "minlongitude": 19.0, "maxlongitude": 30.0,
    }, headers=UA, timeout=30)
    r.raise_for_status()
    out = []
    for f in r.json().get("features", []):
        p = f.get("properties") or {}
        if p.get("mag") is None or not p.get("time"):
            continue
        place = p.get("place") or ""
        out.append({
            "id": f"quake-{f.get('id')}", "ref": str(f.get("id")), "mag": float(p["mag"]), "place_en": place, "place_el": place,
            "region": place, "lat": (f.get("geometry") or {}).get("coordinates", [None, None])[1], "lon": (f.get("geometry") or {}).get("coordinates", [None, None])[0], "when": datetime.fromtimestamp(p["time"] / 1000, timezone.utc), "agency": "USGS", "url": p.get("url") or NOA,
        })
    return out


def main():
    min_mag = float(os.getenv("QUAKE_MIN_MAG") or "3.5")
    days = int(os.getenv("QUAKE_DAYS") or "3")
    start = (datetime.now(timezone.utc) - timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%S")
    try:
        events, src = fetch_emsc(min_mag, start), "EMSC"
    except Exception as e:
        log(f"EMSC failed ({type(e).__name__}), falling back to USGS")
        events, src = fetch_usgs(max(min_mag, 4.0), start), "USGS"
    log(f"{src} returned {len(events)} events (M>={min_mag}, last {days} days)")

    known = {x["id"] for x in d1("SELECT id FROM alerts WHERE id LIKE 'quake-%'")}
    done = 0
    for ev in events:
        mag, when, rid = ev["mag"], ev["when"], ev["id"]
        if OTHER.search(ev["region"]):
            continue
        credit_el = "Δεδομένα: EMSC-CSEM SeismicPortal (CC BY 4.0). " if src == "EMSC" else ""
        credit_en = "Data: EMSC-CSEM SeismicPortal (CC BY 4.0). " if src == "EMSC" else ""
        near = nearest(ev["lat"], ev["lon"]) if ev.get("lat") is not None and ev.get("lon") is not None else None
        if near:
            town_el, town_en, nomos, _km = near
            label_el, label_en = f"Περιοχή {town_el}, ν. {nomos}", f"Near {town_en}, {NOMOI[nomos]}"
        else:
            nomos = NATIONWIDE
            label_el, label_en = re.sub(r" \(.*\)$", "", ev["place_el"]), re.sub(r" \(.*\)$", "", ev["place_en"])
        pos = f"{ev['lat']:.2f}°N {ev['lon']:.2f}°E" if ev.get("lat") is not None and ev.get("lon") is not None else ""
        title_el = f"Σεισμός {mag:.1f} Ρίχτερ: {label_el}"
        title_en = f"Earthquake M{mag:.1f}: {label_en}"
        abstract_el = (f"Σεισμός μεγέθους {mag:.1f} καταγράφηκε στις {when.strftime('%d/%m/%Y %H:%M')} UTC "
                       f"({ev['place_el']}). Τα στοιχεία είναι αρχικά και μπορεί να αναθεωρηθούν. {credit_el}"
                       "Επίσημη πηγή για την Ελλάδα: Γεωδυναμικό Ινστιτούτο Εθνικού Αστεροσκοπείου Αθηνών.")
        abstract_en = (f"An earthquake of magnitude {mag:.1f} was recorded at {when.strftime('%Y-%m-%d %H:%M')} UTC "
                       f"({ev['place_en']}). Figures are preliminary and may be revised. {credit_en}"
                       "Official source for Greece: Geodynamic Institute of the National Observatory of Athens.")
        refs = (f"{label_el} · {pos}" if pos else label_el)[:120]
        if rid in known:  # already stored: refresh the wording (Greek place, nomos) without re-creating it
            d1("UPDATE alerts SET title_el = ?, title_en = ?, abstract_el = ?, abstract_en = ?, nomos_el = ?, product_ref = ? WHERE id = ?",
               [title_el, title_en, abstract_el, abstract_en, nomos, refs, rid])
            continue
        insert({
            "id": rid, "reference_code": ev["ref"], "source_agency": ev["agency"],
            "source_url": ev["url"],
            "published_at": when.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "domain_type": "hazard", "category_el": "Έκτακτα", "category_en": "Emergencies",
            "subcategory_el": "Σεισμοί", "subcategory_en": "Earthquakes", "nomos_el": nomos,
            "origin_country_el": "Ελλάδα", "is_import_watchlist": 0,
            "brand_name": f"M{mag:.1f}", "product_ref": (f"{label_el} · {pos}" if pos else label_el)[:120], "severity": severity(mag),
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
