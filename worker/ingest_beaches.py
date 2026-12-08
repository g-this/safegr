"""Beach bathing-water data from the official portal bathingwaterprofiles.gr -> D1 table `beaches`.

The portal has no API, only plain HTML pages:
  /el/bathing-waters-coast-map        JSON in drupalSettings.coastMap: every sampling point (code, coordinates, municipality)
  /el/monresrv/{code}                 monthly samples of one beach (E. coli, intestinal enterococci)
  /el/eperservice/{id}/{code}         one sample record (.views-field blocks), used only if the list has no table
  /el/monitor/eval/{node id}          the official annual classification per year

We store only what the official pages say (numbers and the official class). We never judge a beach ourselves.
The script reads robots.txt first and stops if our paths are disallowed. It fetches directly and uses our own relay
(get_text) only if the portal refuses GitHub's servers. Beaches are refreshed in small batches, oldest first.

Env: CF_ACCOUNT_ID, CF_API_TOKEN, D1_DATABASE_ID (+ GEMINI_API_KEY for the municipality -> regional unit mapping).
Optional: BEACH_BATCH (120), BEACH_DELAY seconds between requests (1.2), BEACH_EVAL_DAYS (60), BEACH_DEBUG (1 = log structure).
"""
import json
import os
import re
import sys
import time
import unicodedata
from datetime import datetime, timezone
from urllib import robotparser
from urllib.parse import urlparse

import requests
from bs4 import BeautifulSoup

from common import QuotaExhausted, d1, gemini_json, get_text, log, record_run
from taxonomy import NOMOI

BASE = "https://bathingwaterprofiles.gr"
MAP_URL = f"{BASE}/el/bathing-waters-coast-map"
AGENT = "asfales.gr"
CODE_RE = re.compile(r"\b(?:GR|EL)BW\d{6,}\b")
DATE_RE = re.compile(r"\b(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})\b|\b(\d{4})-(\d{2})-(\d{2})\b")
DEBUG = os.getenv("BEACH_DEBUG") == "1"


def norm(s):
    s = unicodedata.normalize("NFD", str(s or ""))
    s = "".join(c for c in s if not unicodedata.combining(c)).lower().replace("ς", "σ")
    return re.sub(r"\s+", " ", s).strip()


# ---------- robots.txt ----------
def robots():
    """RobotFileParser for the portal, or None if there is no robots.txt (404). Any other failure aborts: we do not guess."""
    try:
        txt = get_text(f"{BASE}/robots.txt", timeout=20)
    except requests.HTTPError as e:
        if e.response is not None and e.response.status_code == 404:
            log("robots.txt: none (404), nothing is disallowed")
            return None
        raise
    rp = robotparser.RobotFileParser()
    rp.parse(txt.splitlines())
    return rp


def allowed(rp, url):
    return rp is None or rp.can_fetch(AGENT, url)


# ---------- map page ----------
def _json_after(html, key):
    """The {...} JSON object that follows `"key":` somewhere in the page (brace matching), or None."""
    i = html.find(f'"{key}"')
    while i != -1:
        j = html.find("{", i)
        if j == -1:
            return None
        depth, k, in_str, esc = 0, j, False, False
        while k < len(html):
            c = html[k]
            if in_str:
                esc = (c == "\\" and not esc)
                if c == '"' and not esc:
                    in_str = False
            elif c == '"':
                in_str = True
            elif c == "{":
                depth += 1
            elif c == "}":
                depth -= 1
                if depth == 0:
                    try:
                        return json.loads(html[j:k + 1])
                    except ValueError:
                        break
            k += 1
        i = html.find(f'"{key}"', i + 1)
    return None


def drupal_settings(html):
    m = re.search(r'<script[^>]*data-drupal-selector="drupal-settings-json"[^>]*>(.*?)</script>', html, re.S)
    if m:
        try:
            return json.loads(m.group(1))
        except ValueError:
            pass
    found = _json_after(html, "coastMap")
    if found is not None:
        return {"coastMap": found}
    raise RuntimeError("coastMap JSON not found on the map page (the page may have changed, or it was a block page)")


def _num(v):
    try:
        return float(str(v).replace(",", "."))
    except (TypeError, ValueError):
        return None


def _latlng(d):
    """(lat, lng) from an item: lat/lng-like keys, or a coordinates / geometry list (GeoJSON order is lng, lat)."""
    lat = lng = None
    for k, v in d.items():
        kl = k.lower()
        if kl.startswith("lat"):
            lat = _num(v)
        elif kl.startswith(("lng", "lon")):
            lng = _num(v)
    if lat is None or lng is None:
        for k in ("coordinates", "coords", "position", "latlng", "location"):
            v = d.get(k)
            if isinstance(v, dict):
                v = v.get("coordinates") or [v.get("lat"), v.get("lng") or v.get("lon")]
            if isinstance(v, (list, tuple)) and len(v) >= 2:
                a, b = _num(v[0]), _num(v[1])
                if a is not None and b is not None:
                    lat, lng = (a, b) if 34 <= a <= 42 else (b, a)
                    break
    if lat is not None and lng is not None and 33 <= lat <= 43 and 18 <= lng <= 31:
        return round(lat, 5), round(lng, 5)
    return None, None


def _pick(d, pattern):
    for k, v in d.items():
        if re.search(pattern, k, re.I) and isinstance(v, (str, int)) and str(v).strip():
            return str(v).strip()
    return ""


def find_items(node, out, depth=0):
    """Collect every dict that carries a beach code, however deep the JSON nests it (GeoJSON features are flattened)."""
    if depth > 8:
        return
    if isinstance(node, dict):
        flat = dict(node)
        for k in ("properties", "attributes", "data"):
            if isinstance(node.get(k), dict):
                flat = {**node[k], **{kk: vv for kk, vv in node.items() if kk != k}}
        geo = node.get("geometry")
        if isinstance(geo, dict) and "coordinates" in geo:
            flat.setdefault("coordinates", geo["coordinates"])
        code = next((m.group(0) for v in flat.values() if isinstance(v, str) for m in [CODE_RE.search(v)] if m), None)
        if not code:  # a field named like a code, holding a letters+digits id
            code = next((str(v).strip() for k, v in flat.items() if re.search(r"code|kodik|^bw", k, re.I)
                         and isinstance(v, str) and re.fullmatch(r"[A-Za-z]{2,4}[A-Za-z0-9]{6,}", v.strip())), None)
        if code:
            lat, lng = _latlng(flat)
            nomos = _pick(flat, r"nomo|prefect|regional|periferei|ενότητα|enotita")
            out[code] = {
                "code": code,
                "name": _pick(flat, r"^(name|title|label|onoma|bw_?name)") or _pick(flat, r"name|title|όνομα|ονομα"),
                "municipality": _pick(flat, r"dim|δημ|municip"),
                "nomos": nomos if nomos in NOMOI else "",
                "eval_id": next(iter(re.findall(r"/monitor/eval/(\d+)", json.dumps(flat))), "") or _pick(flat, r"^(nid|node|eval)"),
                "lat": lat, "lng": lng,
                "_keys": sorted(flat.keys()),
            }
            return
        for v in node.values():
            find_items(v, out, depth + 1)
    elif isinstance(node, list):
        for v in node:
            find_items(v, out, depth + 1)


def parse_map(html):
    s = drupal_settings(html)
    root = s.get("coastMap", s)
    items = {}
    find_items(root, items)
    if items:
        first = next(iter(items.values()))
        log(f"map: {len(items)} beaches; fields of the first item: {first['_keys']}; example: { {k: v for k, v in first.items() if k != '_keys'} }")
    return list(items.values())


# ---------- results / record / evaluation pages ----------
def parse_date(txt):
    m = DATE_RE.search(txt or "")
    if not m:
        return None
    try:
        if m.group(1):
            return datetime(int(m.group(3)), int(m.group(2)), int(m.group(1))).strftime("%Y-%m-%d")
        return f"{m.group(4)}-{m.group(5)}-{m.group(6)}"
    except ValueError:
        return None


def parse_results(html):
    """-> (headers, rows newest first, links to sample records, eval id). Rows are lists of cell texts, kept as published."""
    soup = BeautifulSoup(html, "html.parser")
    eval_id = next(iter(re.findall(r"/monitor/eval/(\d+)", html)), "")
    records = re.findall(r'href="(/el/eperservice/[^"#?]+)"', html)
    best = ([], [])
    for table in soup.find_all("table"):
        heads = [th.get_text(" ", strip=True) for th in table.find_all("th")]
        rows = []
        for tr in table.find_all("tr"):
            cells = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
            if cells and any(parse_date(c) for c in cells):
                rows.append(cells)
        if len(rows) > len(best[1]):
            best = (heads, rows)
    heads, rows = best
    rows.sort(key=lambda r: next((parse_date(c) for c in r if parse_date(c)), ""), reverse=True)
    return heads, rows[:6], records, eval_id


def parse_record(html):
    """One sample record: .views-field blocks with a .views-label and a .field-content -> (headers, [row])."""
    soup = BeautifulSoup(html, "html.parser")
    heads, row = [], []
    for f in soup.select(".views-field"):
        lab, val = f.select_one(".views-label"), f.select_one(".field-content")
        if lab and val:
            heads.append(lab.get_text(" ", strip=True).rstrip(":"))
            row.append(val.get_text(" ", strip=True))
    return heads, ([row] if row else [])


CLASSES = [("ανεπαρκ", "Ανεπαρκής"), ("εξαιρετ", "Εξαιρετική"), ("επαρκ", "Επαρκής"), ("καλη", "Καλή"),
           ("insufficient", "Ανεπαρκής"), ("poor", "Ανεπαρκής"), ("excellent", "Εξαιρετική"), ("sufficient", "Επαρκής"), ("good", "Καλή")]


def parse_eval(html):
    """{year: official class} from the evaluation page (one row per year)."""
    soup = BeautifulSoup(html, "html.parser")
    out = {}

    def take(text):
        y = re.search(r"\b(20[0-3]\d)\b", text)
        if not y:
            return
        n = norm(text)
        for stem, label in CLASSES:
            if stem in n:
                out.setdefault(y.group(1), label)
                return

    for tr in soup.find_all("tr"):
        take(tr.get_text(" ", strip=True))
    if not out:
        text = soup.get_text("\n", strip=True)
        for line in text.split("\n"):
            take(line)
    return out


# ---------- municipality -> regional unit ----------
MAP_SCHEMA = {"type": "OBJECT", "properties": {"items": {"type": "ARRAY", "items": {"type": "OBJECT", "properties": {
    "municipality": {"type": "STRING"}, "nomos_el": {"type": "STRING"}}, "required": ["municipality", "nomos_el"]}}},
    "required": ["items"]}
MAP_PROMPT = ("For each Greek municipality (Δήμος) below, give the regional unit (Περιφερειακή Ενότητα) it belongs to. "
              "nomos_el must be EXACTLY one of: " + ", ".join(NOMOI) + ". "
              "If the municipality spans several units, choose the one with its seat. If you are not sure, use an empty string. "
              "Return one item per municipality, with the municipality text copied exactly as given.\nMUNICIPALITIES:\n")


def map_municipalities():
    d1("CREATE TABLE IF NOT EXISTS beach_muni (muni TEXT PRIMARY KEY, nomos_el TEXT NOT NULL DEFAULT '')")
    todo = [r["m"] for r in d1(
        "SELECT DISTINCT municipality AS m FROM beaches WHERE (nomos_el = '' OR nomos_el IS NULL) AND municipality != '' "
        "AND municipality NOT IN (SELECT muni FROM beach_muni WHERE nomos_el != '')")]
    log(f"municipalities to map to a regional unit: {len(todo)}")
    for i in range(0, len(todo), 40):
        chunk = todo[i:i + 40]
        try:
            res = gemini_json(MAP_PROMPT, MAP_SCHEMA, "\n".join(chunk))
        except QuotaExhausted as e:
            log(f"STOP mapping: {e}. Retried on the next run.")
            break
        for it in res.get("items", []):
            if it["municipality"] in chunk and it["nomos_el"] in NOMOI:
                d1("INSERT INTO beach_muni (muni, nomos_el) VALUES (?, ?) ON CONFLICT(muni) DO UPDATE SET nomos_el = excluded.nomos_el",
                   [it["municipality"], it["nomos_el"]])
        time.sleep(6)
    d1("UPDATE beaches SET nomos_el = COALESCE((SELECT nomos_el FROM beach_muni m WHERE m.muni = beaches.municipality), '') "
       "WHERE nomos_el = '' OR nomos_el IS NULL")


# ---------- storage ----------
def ensure_tables():
    d1("CREATE TABLE IF NOT EXISTS beaches (code TEXT PRIMARY KEY, name TEXT, name_norm TEXT, municipality TEXT, muni_norm TEXT, "
       "nomos_el TEXT DEFAULT '', lat REAL, lng REAL, eval_id TEXT, annual_json TEXT, annual_at TEXT, samples_json TEXT, "
       "last_date TEXT, fetched_at TEXT)")
    d1("CREATE INDEX IF NOT EXISTS idx_beaches_nomos ON beaches (nomos_el)")


def sync_map(items):
    have = {r["code"]: r for r in d1("SELECT code, name, municipality, lat, lng, eval_id FROM beaches")}
    changed = []
    for it in items:
        old = have.get(it["code"])
        name = it["name"] or it["code"]
        if not old or (old["name"], old["municipality"], old["lat"], old["lng"]) != (name, it["municipality"], it["lat"], it["lng"]) \
                or (it["eval_id"] and not old["eval_id"]):
            changed.append((it, name))
    for i in range(0, len(changed), 10):
        part = changed[i:i + 10]
        sql = ("INSERT INTO beaches (code, name, name_norm, municipality, muni_norm, nomos_el, lat, lng, eval_id) VALUES "
               + ",".join(["(?,?,?,?,?,?,?,?,?)"] * len(part))
               + " ON CONFLICT(code) DO UPDATE SET name=excluded.name, name_norm=excluded.name_norm, municipality=excluded.municipality, "
                 "muni_norm=excluded.muni_norm, lat=excluded.lat, lng=excluded.lng, "
                 "nomos_el=CASE WHEN excluded.nomos_el != '' THEN excluded.nomos_el ELSE beaches.nomos_el END, "
                 "eval_id=CASE WHEN excluded.eval_id != '' THEN excluded.eval_id ELSE beaches.eval_id END")
        params = []
        for it, name in part:
            params += [it["code"], name, norm(name), it["municipality"], norm(it["municipality"]), it["nomos"],
                       it["lat"], it["lng"], it["eval_id"] or ""]
        d1(sql, params)
    log(f"map: {len(items)} beaches, {len(changed)} new or changed")


def fetch(url):
    return get_text(url, timeout=25)


def fetch_results(code):
    """Results page of one beach; if the portal does not know the code in this spelling, try the other prefix (GRBW / ELBW)."""
    try:
        return fetch(f"{BASE}/el/monresrv/{code}"), code
    except requests.HTTPError as e:
        if e.response is not None and e.response.status_code == 404:
            alt = ("GR" if code.startswith("EL") else "EL") + code[2:]
            return fetch(f"{BASE}/el/monresrv/{alt}"), alt
        raise


def main():
    batch = int(os.getenv("BEACH_BATCH") or "120")
    delay = float(os.getenv("BEACH_DELAY") or "1.2")
    eval_days = int(os.getenv("BEACH_EVAL_DAYS") or "60")

    rp = robots()
    sample = [MAP_URL, f"{BASE}/el/monresrv/GRBW000000000000", f"{BASE}/el/monitor/eval/1"]
    if not all(allowed(rp, u) for u in sample):
        log("STOP: robots.txt of bathingwaterprofiles.gr disallows these pages for automated access. Nothing was fetched. "
            "Ask the ministry for permission (ggenvr@ypen.gr) or use the official EEA dataset instead.")
        record_run("blocked", 0, 0, "robots.txt of bathingwaterprofiles.gr disallows automated access: nothing is fetched until the ministry gives permission")
        return
    if rp is not None and rp.crawl_delay(AGENT):
        delay = max(delay, float(rp.crawl_delay(AGENT)))

    ensure_tables()
    try:
        html = fetch(MAP_URL)
        items = parse_map(html)
    except Exception as e:
        record_run("error", 0, 0, f"map page failed: {type(e).__name__}: {e}"[:280])
        raise
    if not items:
        log(f"page start: {html[:300]!r}")
        record_run("error", 0, 0, "no beaches found in the map page JSON (structure changed or blocked page)")
        sys.exit(1)
    sync_map(items)
    try:
        map_municipalities()
    except Exception as e:  # the mapping is a convenience: never stop the data collection for it
        log(f"municipality mapping failed: {e}")

    cutoff = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(time.time() - eval_days * 86400))
    rows = d1("SELECT code, eval_id, annual_at FROM beaches ORDER BY (fetched_at IS NOT NULL), fetched_at LIMIT ?", [batch])
    done = failed = streak = 0
    for b in rows:
        code = b["code"]
        try:
            if not allowed(rp, f"{BASE}/el/monresrv/{code}"):
                continue
            html, used = fetch_results(code)
            heads, srows, records, eval_id = parse_results(html)
            if not srows and records:
                time.sleep(delay)
                rh, rr = parse_record(fetch(BASE + records[0]))
                heads, srows = rh, rr
            last = next((parse_date(c) for r in srows for c in r if parse_date(c)), None)
            eval_id = eval_id or b["eval_id"] or ""
            annual = None
            if eval_id and (not b["annual_at"] or b["annual_at"] < cutoff):
                time.sleep(delay)
                annual = parse_eval(fetch(f"{BASE}/el/monitor/eval/{eval_id}"))
            now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            d1("UPDATE beaches SET samples_json=?, last_date=?, eval_id=?, fetched_at=?"
               + (", annual_json=?, annual_at=?" if annual is not None else "") + " WHERE code=?",
               [json.dumps({"headers": heads, "rows": srows}, ensure_ascii=False), last, eval_id or "", now]
               + ([json.dumps(annual), now] if annual is not None else []) + [code])
            if DEBUG and done < 2:
                log(f"{code}: headers={heads} first_row={srows[:1]} annual={annual} eval_id={eval_id}")
            done += 1
            streak = 0
        except Exception as e:
            failed += 1
            streak += 1
            log(f"FAILED {code}: {e}")
            if isinstance(e, requests.HTTPError) and e.response is not None and e.response.status_code == 404:
                # a page that does not exist: go to the back of the queue instead of blocking every run
                d1("UPDATE beaches SET fetched_at=? WHERE code=?", [time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), code])
            if streak >= 8:
                log("STOP: 8 failures in a row (portal down or blocking us). Retried on the next run.")
                break
        time.sleep(delay)
    total = d1("SELECT COUNT(*) AS n, SUM(fetched_at IS NOT NULL) AS f, SUM(annual_json IS NOT NULL) AS a FROM beaches")[0]
    note = f"{total['n']} beaches in the table, {total['f'] or 0} with samples, {total['a'] or 0} with a classification"
    log(note)
    log(f"done: {done} saved, {failed} failed")
    if failed and not done:
        sys.exit(1)
    record_run("ok", done, failed, note)


if __name__ == "__main__":
    main()
