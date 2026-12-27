"""Air-quality alerts for main Greek cities: Copernicus CAMS model data via the free Open-Meteo air-quality API.
An alert is stored only when the European AQI is 80 or higher («πολύ κακή» or worse), at most one per area and day.
These are model estimates, not station measurements; the text says so. Attribution to CAMS and Open-Meteo is required
by their terms (CC BY 4.0) and is part of every notice. No Gemini is used: the text is built from the numbers.
Env: CF_ACCOUNT_ID, CF_API_TOKEN, D1_DATABASE_ID. Optional: AIR_MIN_AQI (80)
"""
import os
import sys
from datetime import datetime, timezone

import requests

from common import UA, insert, log
from taxonomy import NOMOI

API = "https://air-quality-api.open-meteo.com/v1/air-quality"
SITE = "https://open-meteo.com/en/docs/air-quality-api"
POINTS = [  # (nomos_el, city, lat, lon)
    ("Κεντρικού Τομέα Αθηνών", "Αθήνα", 37.98, 23.73),
    ("Πειραιώς", "Πειραιάς", 37.94, 23.65),
    ("Θεσσαλονίκης", "Θεσσαλονίκη", 40.64, 22.94),
    ("Αχαΐας", "Πάτρα", 38.25, 21.73),
    ("Ηρακλείου", "Ηράκλειο", 35.34, 25.14),
    ("Λάρισας", "Λάρισα", 39.64, 22.42),
    ("Μαγνησίας", "Βόλος", 39.36, 22.94),
    ("Ιωαννίνων", "Ιωάννινα", 39.67, 20.85),
    ("Καβάλας", "Καβάλα", 40.94, 24.41),
    ("Ρόδου", "Ρόδος", 36.43, 28.22),
    ("Χανίων", "Χανιά", 35.51, 24.02),
    ("Αργολίδας", "Άργος-Ναύπλιο", 37.57, 22.80),
]
MAIN = [("pm10", "PM10"), ("pm2_5", "PM2.5"), ("ozone", "όζον"), ("nitrogen_dioxide", "διοξείδιο του αζώτου")]


def main():
    min_aqi = int(os.getenv("AIR_MIN_AQI") or "80")
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    saved = failed = 0
    for nomos, city, lat, lon in POINTS:
        if nomos not in NOMOI:
            log(f"skip unknown area {nomos}")
            continue
        try:
            r = requests.get(API, headers=UA, timeout=25, params={
                "latitude": lat, "longitude": lon, "timezone": "Europe/Athens",
                "current": "european_aqi,pm10,pm2_5,ozone,nitrogen_dioxide"})
            r.raise_for_status()
            cur = r.json().get("current") or {}
            aqi = cur.get("european_aqi")
            if aqi is None:
                log(f"{city}: no AQI in the answer")
                continue
            log(f"{city}: AQI {aqi}")
            if aqi < min_aqi:
                continue
            level = "εξαιρετικά κακή" if aqi >= 100 else "πολύ κακή"
            level_en = "extremely poor" if aqi >= 100 else "very poor"
            vals = [f"{label} {round(cur[k])} μg/m³" for k, label in MAIN if cur.get(k) is not None]
            rid = f"air-{NOMOI[nomos].lower().replace(' ', '-')}-{today}"
            insert({
                "id": rid, "reference_code": rid[4:], "source_agency": "Copernicus CAMS / Open-Meteo", "source_url": SITE,
                "published_at": now, "domain_type": "hazard", "category_el": "Έκτακτα", "category_en": "Emergencies",
                "subcategory_el": "Ποιότητα Αέρα", "subcategory_en": "Air Quality",
                "nomos_el": nomos, "origin_country_el": "Ελλάδα", "is_import_watchlist": 0,
                "brand_name": "CAMS", "product_ref": f"{city} · European AQI {round(aqi)}",
                "severity": 4 if aqi >= 100 else 3,
                "title_el": f"Ποιότητα αέρα {level}: {city}",
                "title_en": f"Air quality {level_en}: {city}",
                "abstract_el": (f"Ο ευρωπαϊκός δείκτης ποιότητας αέρα (EAQI) στην περιοχή {city} είναι {round(aqi)} ({level}). "
                                f"{'Τιμές: ' + ', '.join(vals) + '. ' if vals else ''}"
                                "Άτομα με αναπνευστικά ή καρδιακά προβλήματα, παιδιά και ηλικιωμένοι καλό είναι να περιορίσουν τις έντονες δραστηριότητες σε εξωτερικό χώρο. "
                                "Εκτίμηση μοντέλου, όχι μέτρηση σταθμού. Δεδομένα: Copernicus CAMS μέσω Open-Meteo."),
                "abstract_en": (f"The European Air Quality Index (EAQI) in {city} is {round(aqi)} ({level_en}). "
                                "People with respiratory or heart conditions, children and older adults should limit strenuous outdoor activity. "
                                "Model estimate, not a station measurement. Data: Copernicus CAMS via Open-Meteo."),
                "image_url": None, "image_credit": None, "created_at": now,
            })
            saved += 1
        except Exception as e:
            failed += 1
            log(f"FAILED {city}: {type(e).__name__}")
    log(f"done: {saved} saved, {failed} failed")
    if failed and failed == len(POINTS):
        sys.exit(1)


if __name__ == "__main__":
    main()
