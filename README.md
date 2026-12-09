# asfales.gr

Bilingual (Greek default, English) mobile-first PWA that gathers official food and product recalls, EU food alerts, medicine recalls, drinking-water notices and online/cyber incidents in one place. Every item links back to the official source. It is an information service and not an official one.

Live: https://asfales.gr

## What it shows

| Tab | Content | Sources |
|---|---|---|
| Products 🛒 | Food, product and vehicle recalls, Greece / imported | ΕΦΕΤ, EU RASFF, EU Safety Gate, press reports until ΕΦΕΤ lists them |
| Medicines 💊 | Medicine and medical-device recalls | ΕΟΦ |
| Water 💧 | Drinking-water notices per prefecture | Municipal water utilities (ΔΕΥΑ) |
| Online 🔐 | Cyber incidents, Greece / worldwide | Official advisories and news feeds |

Also: allergen filter (stored only on the device), per-alert «Τι να κάνεις» steps, product check by barcode or lot, RSS feed, read-only JSON API.

## Stack

- Next.js 16 (App Router) on Cloudflare Workers via OpenNext
- Cloudflare D1 (`asfales-db`)
- Python collectors run by GitHub Actions, summaries and translations with Gemini

## Layout

```
app/          pages and API routes (/api/alerts, /api/barcode, /api/relay)
components/   UI components
lib/          database access, i18n, helpers
worker/       Python collectors (ingest*.py), shared code in common.py
.github/      ingest.yml (every 4 hours), beaches.yml (weekly)
schema.sql    database schema      seed.sql    local test data only
```

## Run locally

```bash
npm install
npm run dev
```

Local test data: `npx wrangler d1 execute asfales-db --local --file=seed.sql` (never `--remote`).

## Deploy

```bash
npm run deploy      # builds with OpenNext and publishes to Cloudflare
```

Pushing to GitHub does not publish the site by itself.

## Ingest

`worker/ingest*.py` read the official sources, ask Gemini for a short structured summary, and write to D1. Failing sources are shown on `/status`. A source whose `robots.txt` forbids automated access is recorded as `blocked` and is not fetched.

Secrets (GitHub → Settings → Secrets and variables → Actions): `CF_ACCOUNT_ID`, `CF_API_TOKEN` (D1 edit only), `D1_DATABASE_ID`, `GEMINI_API_KEY`, `GEMINI_MODEL`, and optionally `RELAY_TOKEN`, `FB_PAGE_ID`, `FB_PAGE_TOKEN`. Never commit secrets.

## Data and terms

Data comes from public bodies and is credited per item. Summaries are AI-generated and may contain errors: the official notice always prevails. Privacy and terms: https://asfales.gr/privacy-terms. Contact: contact@asfales.gr.
