"""Shared helpers: logging, Cloudflare D1 REST access, Gemini structured output."""
import json
import os
import re
import sys
import time
import unicodedata

import requests

UA = {"User-Agent": "asfales.gr ingest (+https://asfales.gr)"}


def get_text(url, timeout=25):
    """Page text. If the source refuses us directly (GitHub's servers are often blocked) and RELAY_TOKEN is set,
    ask our own Cloudflare Worker to fetch it. The relay only serves the hosts in lib/relay-hosts.ts."""
    try:
        r = requests.get(url, headers=UA, timeout=timeout)
        r.raise_for_status()
        return r.text
    except requests.RequestException as direct:
        token = os.getenv("RELAY_TOKEN")
        if not token:
            raise
        relay = os.getenv("RELAY_URL") or "https://asfales.gr/api/relay"
        r = requests.get(relay, params={"url": url}, headers={"Authorization": f"Bearer {token}"}, timeout=timeout + 15)
        if r.status_code in (401, 403, 503):
            raise RuntimeError(f"relay refused ({r.status_code}: {r.text[:60]}) after direct failure: {direct}") from direct
        r.raise_for_status()
        log(f"fetched through the relay: {url}")
        return r.text

MODEL = os.getenv("GEMINI_MODEL") or "gemini-3.8-flash"
# Tried in order when the main model is rate-limited, over quota or timing out.
FALLBACKS = [m.strip() for m in (os.getenv("GEMINI_FALLBACK_MODELS") or "gemini-3.5-flash-lite,gemini-3.1-flash-lite").split(",") if m.strip()]
MODELS = [MODEL] + [m for m in FALLBACKS if m != MODEL]


class QuotaExhausted(RuntimeError):
    """Every configured Gemini model is out of quota or unavailable for this run."""


COLS = ["id", "reference_code", "source_agency", "source_url", "published_at", "domain_type",
        "category_el", "category_en", "subcategory_el", "subcategory_en", "nomos_el",
        "origin_country_el", "is_import_watchlist", "brand_name", "product_ref", "severity",
        "title_el", "title_en", "abstract_el", "abstract_en", "image_url", "image_credit", "created_at"]


def log(msg):
    print(msg, flush=True)
    m = re.match(r"done: (\d+) saved, (\d+) failed", str(msg))
    if m:
        _record_run("ok" if not (int(m.group(2)) and not int(m.group(1))) else "error", int(m.group(1)), int(m.group(2)), "")


def _source_name():
    n = os.path.basename(sys.argv[0] or "worker").removesuffix(".py").removeprefix("ingest_")
    return "efet" if n in ("ingest", "") else n


def _record_run(status, saved, failed, note):
    """Remember the last run of this collector for the /status page. Never breaks a collector."""
    try:
        now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        d1("CREATE TABLE IF NOT EXISTS source_runs (source TEXT PRIMARY KEY, ran_at TEXT, last_ok_at TEXT, "
           "status TEXT, saved INTEGER, failed INTEGER, note TEXT)")
        d1("INSERT INTO source_runs (source, ran_at, last_ok_at, status, saved, failed, note) VALUES (?,?,?,?,?,?,?) "
           "ON CONFLICT(source) DO UPDATE SET ran_at=excluded.ran_at, status=excluded.status, saved=excluded.saved, "
           "failed=excluded.failed, note=excluded.note, "
           "last_ok_at=CASE WHEN excluded.status='ok' THEN excluded.ran_at ELSE source_runs.last_ok_at END",
           [_source_name(), now, now if status == "ok" else None, status, saved, failed, note[:300]])
    except Exception:
        pass


def record_run(status, saved, failed, note):
    """Write this collector's run (shown on /status). status: 'ok' or 'error'."""
    _record_run(status, saved, failed, note)


def _crash_hook(exc_type, exc, tb):
    _record_run("error", 0, 0, f"{exc_type.__name__}: {exc}")
    sys.__excepthook__(exc_type, exc, tb)


sys.excepthook = _crash_hook


def d1(sql, params=None):
    url = (f"https://api.cloudflare.com/client/v4/accounts/{os.environ['CF_ACCOUNT_ID']}"
           f"/d1/database/{os.environ['D1_DATABASE_ID']}/query")
    r = requests.post(url, json={"sql": sql, "params": params or []},
                      headers={"Authorization": f"Bearer {os.environ['CF_API_TOKEN']}"}, timeout=30)
    data = r.json()
    if not r.ok or not data.get("success"):
        raise RuntimeError(f"D1 error {r.status_code}: {data.get('errors')}")
    return data["result"][0].get("results", [])


def insert(row, extra_text=""):
    d1(f"INSERT OR IGNORE INTO alerts ({','.join(COLS)}) VALUES ({','.join('?' * len(COLS))})",
       [row[c] for c in COLS])
    save_barcodes(row["id"], f"{row.get('product_ref') or ''} {extra_text}")


def _tokens(text):
    t = unicodedata.normalize("NFD", str(text or "").lower())
    t = "".join(c for c in t if not unicodedata.combining(c)).replace("ς", "σ")
    return {w for w in re.findall(r"[^\W\d_]{5,}", t)}


def same_recall(a, b, generic=frozenset()):
    """True if two texts talk about the same recalled product: >= 2 shared distinctive words, or one shared Latin brand-like
    word (WOWCHI, VEMONDO). Words that appear in many recent titles (salmonella, chicken, recall...) never count."""
    shared = (_tokens(a) & _tokens(b)) - generic
    return len(shared) >= 2 or any(re.fullmatch(r"[a-z]{5,}", w) for w in shared)


def generic_words(texts, min_df=4):
    """Words found in at least min_df of the given texts: too common to identify one product."""
    from collections import Counter
    c = Counter(w for t in texts for w in _tokens(t))
    return frozenset(w for w, n in c.items() if n >= min_df)


def official_texts(days=14):
    """Title + brand + product of the recent non-press product alerts."""
    return [f"{r['title_el']} {r['brand_name']} {r['product_ref']}" for r in d1(
        "SELECT title_el, brand_name, product_ref FROM alerts WHERE domain_type = 'product' AND id NOT LIKE 'press-%' "
        "AND published_at >= datetime('now', ?) ORDER BY published_at DESC LIMIT 300", [f"-{days} days"])]


def drop_press_duplicates(text):
    """When an official item arrives, remove the press-report items about the same recall."""
    try:
        generic = generic_words(official_texts())
        for r in d1("SELECT id, title_el, brand_name, product_ref FROM alerts WHERE id LIKE 'press-%'"):
            if same_recall(text, f"{r['title_el']} {r['brand_name']} {r['product_ref']}", generic):
                d1("DELETE FROM alerts WHERE id = ?", [r["id"]])
                log(f"removed press report {r['id']}: the official notice is now listed")
    except Exception:
        pass


def save_barcodes(alert_id, text):
    """Store EAN/UPC-like numbers (12-14 digits) found in the text so /check can match a scanned product."""
    try:
        codes = {c for c in re.findall(r"(?<!\d)\d{12,14}(?!\d)", str(text))}
        if not codes:
            return
        d1("CREATE TABLE IF NOT EXISTS alert_barcodes (barcode TEXT, alert_id TEXT, PRIMARY KEY (barcode, alert_id))")
        for c in list(codes)[:10]:
            d1("INSERT OR IGNORE INTO alert_barcodes (barcode, alert_id) VALUES (?, ?)", [c, alert_id])
    except Exception:
        pass


_dead = set()  # models given up on for the rest of this run


def _retry_delay(resp):
    m = re.search(r'"retryDelay":\s*"(\d+(?:\.\d+)?)s"', resp.text)
    if m:
        return min(float(m.group(1)) + 2, 65)
    ra = resp.headers.get("Retry-After", "")
    return min(float(ra), 65) if ra.replace(".", "", 1).isdigit() else 30


def gemini_json(prompt, schema, text):
    body = {
        "contents": [{"parts": [{"text": f"{prompt}\n{text}"}]}],
        "generationConfig": {"temperature": 0.1, "responseMimeType": "application/json",
                             "responseSchema": schema},
    }
    last = None
    for model in MODELS:
        if model in _dead:
            continue
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        for attempt in range(3):
            try:
                r = requests.post(url, json=body, timeout=60,
                                  headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"]})
            except requests.RequestException as e:  # timeout / connection reset
                last = f"{model}: {type(e).__name__}"
                time.sleep(5)
                continue
            if r.status_code == 429:
                last = f"{model}: 429 {r.text[:200]!r}"
                if "PerDay" in r.text or "per day" in r.text.lower():
                    log(f"model {model}: daily quota used up, switching model")
                    _dead.add(model)
                    break
                wait = _retry_delay(r)
                log(f"model {model}: rate limited, waiting {wait:.0f}s")
                time.sleep(wait)
                continue
            if r.status_code in (500, 503):
                last = f"{model}: {r.status_code}"
                time.sleep(10 * (attempt + 1))
                continue
            if r.status_code == 404:
                log(f"model {model}: not found, switching model")
                _dead.add(model)
                last = f"{model}: 404"
                break
            if not r.ok:
                raise RuntimeError(f"Gemini {r.status_code} ({model}): {r.text[:300]}")
            return json.loads(r.json()["candidates"][0]["content"]["parts"][0]["text"])
        else:
            log(f"model {model}: giving up for this run")
            _dead.add(model)
    raise QuotaExhausted(f"Gemini unavailable ({last})")
