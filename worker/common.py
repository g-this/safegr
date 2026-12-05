"""Shared helpers: logging, Cloudflare D1 REST access, Gemini structured output."""
import json
import os
import time

import requests

UA = {"User-Agent": "asfales.gr ingest (+https://asfales.gr)"}

MODEL = os.getenv("GEMINI_MODEL") or "gemini-3.8-flash"
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"

COLS = ["id", "reference_code", "source_agency", "source_url", "published_at", "domain_type",
        "category_el", "category_en", "subcategory_el", "subcategory_en", "nomos_el",
        "origin_country_el", "is_import_watchlist", "brand_name", "product_ref", "severity",
        "title_el", "title_en", "abstract_el", "abstract_en", "image_url", "image_credit", "created_at"]


def log(msg):
    print(msg, flush=True)


def d1(sql, params=None):
    url = (f"https://api.cloudflare.com/client/v4/accounts/{os.environ['CF_ACCOUNT_ID']}"
           f"/d1/database/{os.environ['D1_DATABASE_ID']}/query")
    r = requests.post(url, json={"sql": sql, "params": params or []},
                      headers={"Authorization": f"Bearer {os.environ['CF_API_TOKEN']}"}, timeout=30)
    data = r.json()
    if not r.ok or not data.get("success"):
        raise RuntimeError(f"D1 error {r.status_code}: {data.get('errors')}")
    return data["result"][0].get("results", [])


def insert(row):
    d1(f"INSERT OR IGNORE INTO alerts ({','.join(COLS)}) VALUES ({','.join('?' * len(COLS))})",
       [row[c] for c in COLS])


def gemini_json(prompt, schema, text):
    body = {
        "contents": [{"parts": [{"text": f"{prompt}\n{text}"}]}],
        "generationConfig": {"temperature": 0.1, "responseMimeType": "application/json",
                             "responseSchema": schema},
    }
    last = None
    for attempt in range(4):
        try:
            r = requests.post(GEMINI_URL, json=body, timeout=120,
                              headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"]})
        except requests.RequestException as e:  # timeouts, connection resets
            last = e
            time.sleep(10 * (attempt + 1))
            continue
        if r.status_code in (429, 500, 503):
            last = RuntimeError(f"Gemini {r.status_code}")
            time.sleep(15 * (attempt + 1))
            continue
        if not r.ok:
            raise RuntimeError(f"Gemini {r.status_code} ({MODEL}): {r.text[:300]}")
        return json.loads(r.json()["candidates"][0]["content"]["parts"][0]["text"])
    raise RuntimeError(f"Gemini unavailable after retries: {last}")
