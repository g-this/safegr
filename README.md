<div align="center">

<img src="public/icon-192.png" alt="asfales.gr logo" width="96" height="96">

# asfales.gr

**Official product recalls, food alerts, water notices and online incidents for Greece, in one calm, fast, ad-light page.**

Ελληνικά (default) · English

[**asfales.gr**](https://asfales.gr) · [Sources](https://asfales.gr/sources) · [Privacy & terms](https://asfales.gr/privacy-terms) · [RSS](https://asfales.gr/feed.xml) · [JSON API](https://asfales.gr/api/alerts)

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1-F38020) ![License: MIT](https://img.shields.io/badge/license-MIT-green)

</div>

<!--
Screenshots: add 3 phone screenshots (about 390x844) to docs/screenshots/ and uncomment.

<p align="center">
  <img src="docs/screenshots/home.png" width="240" alt="Latest alerts">
  <img src="docs/screenshots/alert.png" width="240" alt="Alert with «Τι να κάνεις» steps">
  <img src="docs/screenshots/allergens.png" width="240" alt="Allergen filter">
</p>
-->

## What it is

Recalls and safety notices are published by many different bodies, in different places and formats. asfales.gr gathers them, summarises each one in plain language in Greek and English, and links every item back to the official notice.

| Tab | What you find | Official sources |
|---|---|---|
| 🛒 Products | Food, product and vehicle recalls, Greece or imported | ΕΦΕΤ, EU RASFF, EU Safety Gate |
| 💊 Medicines | Medicine and medical-device recalls | ΕΟΦ |
| 💧 Water | Drinking-water notices by prefecture | Municipal water utilities (ΔΕΥΑ) |
| 🔐 Online | Cyber incidents, Greece or worldwide | Official advisories and news feeds |

Also included:

- **«Τι να κάνεις»**: clear next steps for each type of alert (product, medicine, data breach, outage, scam).
- **Allergen filter** in Products and Medicines. The choice stays on your device.
- **Check a product** by barcode or lot number.
- **Installable PWA** that works offline for pages you have seen.
- **RSS feed and a free read-only JSON API**, with a link back to asfales.gr.
- **No accounts, no tracking cookies, no cookie banner.**

## What it is not

- **Not an official service.** It is not affiliated with ΕΦΕΤ, ΕΟΦ, the European Commission or any water utility.
- **Not medical or legal advice.** Always follow the official notice.
- **Not a guarantee of safety.** If a product is not listed, that does not mean it is safe.
- **Not a news site.** Press reports are shown only as a clearly labelled stopgap until the official notice appears, and are removed when it does.

Summaries and translations are produced with AI and can contain errors. The official notice always prevails.

## How it works

```
official sources ──► Python collectors (GitHub Actions, every 4 hours)
                         │  Gemini: short structured summary + translation
                         ▼
                   Cloudflare D1  ──►  Next.js on Cloudflare Workers  ──►  you
```

- Collectors check for duplicates (the official notice replaces a press report) and require an exact product name.
- A source whose `robots.txt` forbids automated access is recorded as `blocked` and is not fetched.
- Source health is public at `/status`.

## Stack

Next.js 16 (App Router) · OpenNext for Cloudflare · Cloudflare Workers and D1 · Python 3 collectors · Gemini API · GitHub Actions

## Repository layout

```
app/          pages and API routes (/api/alerts, /api/barcode, /api/relay)
components/   UI components
lib/          database access, i18n, helpers
worker/       Python collectors (ingest*.py), shared code in common.py
.github/      ingest.yml (every 4 hours), beaches.yml (weekly)
schema.sql    database schema
seed.sql      local test data only
```

## Run it yourself

```bash
npm install
npm run dev
```

Local test data (never use `--remote`):

```bash
npx wrangler d1 execute asfales-db --local --file=schema.sql
npx wrangler d1 execute asfales-db --local --file=seed.sql
```

Deploy to Cloudflare:

```bash
npm run deploy
```

Pushing to GitHub does not publish the site by itself.

The collectors need these GitHub Actions secrets: `CF_ACCOUNT_ID`, `CF_API_TOKEN` (D1 edit only), `D1_DATABASE_ID`, `GEMINI_API_KEY`, `GEMINI_MODEL`, and optionally `RELAY_TOKEN`, `FB_PAGE_ID`, `FB_PAGE_TOKEN`. Never commit secrets.

## Data and attribution

Alert data comes from public bodies and is credited on every item. If you reuse it through the API or RSS, please link back to asfales.gr and to the official source.

## Contributing and corrections

Found a wrong or missing recall, or a bug? Open an issue, or write to **contact@asfales.gr**. Requests to correct or remove an item are handled quickly.

## License

The code is released under the [MIT License](LICENSE). The MIT license covers the code only: the alert text belongs to the official sources it comes from, and the name and logo of asfales.gr are not licensed for reuse.
