import { cache } from 'react';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { NATIONWIDE } from './i18n';
import { CYBER_CATEGORY, HEALTH_CATEGORY, type Tab } from './nomoi';

export interface Alert {
  id: string;
  reference_code: string;
  source_agency: string;
  source_url: string;
  published_at: string;
  domain_type: 'product' | 'water' | 'hazard';
  category_el: string;
  category_en: string;
  subcategory_el: string;
  subcategory_en: string;
  nomos_el: string;
  origin_country_el: string;
  is_import_watchlist: number;
  brand_name: string;
  product_ref: string;
  severity: number;
  title_el: string;
  title_en: string;
  abstract_el: string;
  abstract_en: string;
  image_url: string | null;
  image_credit: string | null;
  created_at: string;
  cyber_status?: string | null; // '' | 'ongoing' | 'hold' (in progress) | 'nopass' (leak without passwords)
}

export interface AlertFilters {
  tab: Tab;
  scope?: 'gr' | 'eu' | '';
  nomos?: string;
  category?: string;
  subcategory?: string;
  q?: string;
  limit?: number;
}

const db = () => getCloudflareContext().env.DB;

/** WHERE fragments for a tab: products = Greek recalls, import = EU/international alerts, water = water advisories. */
function tabWhere(tab: Tab): { where: string[]; args: (string | number)[] } {
  if (tab === 'water') return { where: ["domain_type = 'water'", "published_at >= date('now', '-30 days')"], args: [] };
  if (tab === 'hazard') return { where: ["domain_type = 'hazard'", "published_at >= date('now', '-7 days')"], args: [] };
  if (tab === 'health') return { where: ["domain_type = 'product'", 'category_el = ?'], args: [HEALTH_CATEGORY] };
  if (tab === 'cyber') return { where: ["domain_type = 'product'", 'category_el = ?'], args: [CYBER_CATEGORY] };
  if (tab === 'import') return { where: ["domain_type = 'product'", 'is_import_watchlist = 1', 'category_el != ?', 'category_el != ?'], args: [HEALTH_CATEGORY, CYBER_CATEGORY] };
  // products: Greek and European/imported recalls together; the scope filter narrows them
  return { where: ["domain_type = 'product'", 'category_el != ?', 'category_el != ?'], args: [HEALTH_CATEGORY, CYBER_CATEGORY] };
}

export async function getAlerts(f: AlertFilters): Promise<{ alerts: Alert[]; hasMore: boolean }> {
  const { where, args } = tabWhere(f.tab);

  if ((f.tab === 'product' || f.tab === 'cyber') && f.scope) where.push(`is_import_watchlist = ${f.scope === 'eu' ? 1 : 0}`);
  if (f.nomos && f.tab !== 'import' && f.tab !== 'health' && f.tab !== 'cyber') {
    if (f.tab === 'product') {
      where.push('(nomos_el = ? OR nomos_el = ?)'); // regional + nationwide
      args.push(f.nomos, NATIONWIDE);
    } else {
      where.push('nomos_el = ?');
      args.push(f.nomos);
    }
  }
  if (f.category) { where.push('category_el = ?'); args.push(f.category); }
  if (f.subcategory) { where.push('subcategory_el = ?'); args.push(f.subcategory); }
  if (f.q) {
    // every word must match somewhere; Greek text is matched as typed, lower-case and upper-case
    // (SQLite LIKE only ignores case for ASCII)
    const cols = ['title_el', 'title_en', 'brand_name', 'product_ref', 'abstract_el', 'abstract_en'];
    for (const word of f.q.split(/\s+/).filter(Boolean).slice(0, 4)) {
      const forms = [...new Set([word, word.toLocaleLowerCase('el'), word.toLocaleUpperCase('el')])];
      const likes = forms.map((w) => `%${w.replace(/[\\%_]/g, '\\$&')}%`);
      where.push('(' + cols.flatMap((c) => likes.map(() => `${c} LIKE ? ESCAPE '\\'`)).join(' OR ') + ')');
      args.push(...cols.flatMap(() => likes));
    }
  }

  const limit = f.limit ?? 20;
  const { results } = await db()
    .prepare(`SELECT * FROM alerts WHERE ${where.join(' AND ')} ORDER BY published_at DESC, id DESC LIMIT ?`)
    .bind(...args, limit + 1)
    .all<Alert>();

  return { alerts: results.slice(0, limit), hasMore: results.length > limit };
}

export const getAlertById = cache(async (id: string): Promise<Alert | null> => {
  return db().prepare('SELECT * FROM alerts WHERE id = ?').bind(id).first<Alert>();
});

export async function getSubcategories(tab: Tab, categoryEl?: string): Promise<{ el: string; en: string }[]> {
  const { where, args } = tabWhere(tab);
  if (categoryEl) { where.push('category_el = ?'); args.push(categoryEl); }
  const { results } = await db()
    .prepare(`SELECT DISTINCT subcategory_el AS el, subcategory_en AS en FROM alerts WHERE ${where.join(' AND ')} ORDER BY subcategory_el`)
    .bind(...args)
    .all<{ el: string; en: string }>();
  return results;
}

export async function getRecentAlertIds(limit: number): Promise<{ id: string; published_at: string }[]> {
  const { results } = await db()
    .prepare('SELECT id, published_at FROM alerts ORDER BY published_at DESC LIMIT ?')
    .bind(limit)
    .all<{ id: string; published_at: string }>();
  return results;
}

/** Serious (severity 4-5) alerts of the last 48 hours for a tab. */
export async function getUrgent(tab: Tab, limit = 3, scope: 'gr' | 'eu' | '' = ''): Promise<Alert[]> {
  const { where, args } = tabWhere(tab);
  where.push('severity >= 4', "published_at >= datetime('now', '-48 hours')");
  if ((tab === 'product' || tab === 'cyber') && scope) where.push(`is_import_watchlist = ${scope === 'eu' ? 1 : 0}`);
  const { results } = await db()
    .prepare(`SELECT * FROM alerts WHERE ${where.join(' AND ')} ORDER BY severity DESC, published_at DESC LIMIT ?`)
    .bind(...args, limit)
    .all<Alert>();
  return results;
}

/** When the ingest last stored anything (created_at of the newest row), or null. */
export async function getLastUpdate(): Promise<string | null> {
  const row = await db().prepare('SELECT MAX(created_at) AS t FROM alerts').first<{ t: string | null }>();
  return row?.t ?? null;
}

export interface SourceRun {
  source: string;
  ran_at: string;
  last_ok_at: string | null;
  status: string;
  saved: number;
  failed: number;
  note: string | null;
}

/** Last run of every collector (table written by worker/common.py); empty until the first run after the update. */
export async function getSourceRuns(): Promise<SourceRun[]> {
  try {
    const { results } = await db().prepare('SELECT * FROM source_runs ORDER BY source').all<SourceRun>();
    return results;
  } catch {
    return [];
  }
}

export interface Stats {
  total: number;
  last30: number;
  byMonth: { month: string; n: number }[];
  byCategory: { el: string; en: string; n: number }[];
  bySource: { source: string; n: number }[];
}

export async function getStats(): Promise<Stats> {
  const [t, l, m, c, s] = await Promise.all([
    db().prepare('SELECT COUNT(*) AS n FROM alerts').first<{ n: number }>(),
    db().prepare("SELECT COUNT(*) AS n FROM alerts WHERE published_at >= date('now', '-30 days')").first<{ n: number }>(),
    db().prepare("SELECT substr(published_at, 1, 7) AS month, COUNT(*) AS n FROM alerts WHERE published_at >= date('now', '-12 months') GROUP BY month ORDER BY month").all<{ month: string; n: number }>(),
    db().prepare('SELECT category_el AS el, category_en AS en, COUNT(*) AS n FROM alerts GROUP BY category_el, category_en ORDER BY n DESC').all<{ el: string; en: string; n: number }>(),
    db().prepare('SELECT source_agency AS source, COUNT(*) AS n FROM alerts GROUP BY source_agency ORDER BY n DESC').all<{ source: string; n: number }>(),
  ]);
  return { total: t?.n ?? 0, last30: l?.n ?? 0, byMonth: m.results, byCategory: c.results, bySource: s.results };
}

/** True when someone marked the alert as checked against the official source (table alert_review, filled by hand). */
export async function isReviewed(id: string): Promise<boolean> {
  try {
    const row = await db().prepare('SELECT ok FROM alert_review WHERE id = ?').bind(id).first<{ ok: number }>();
    return row?.ok === 1;
  } catch {
    return false;
  }
}

/** Alerts that list this barcode (EAN/UPC). Barcodes are collected from alert texts, mainly EU Safety Gate. */
export async function getAlertsByBarcode(code: string): Promise<Alert[]> {
  const digits = code.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 14) return [];
  const variants = [...new Set([digits, digits.replace(/^0+/, ''), digits.padStart(13, '0'), digits.padStart(14, '0')])].slice(0, 4);
  try {
    const { results } = await db()
      .prepare(`SELECT DISTINCT a.* FROM alerts a JOIN alert_barcodes b ON b.alert_id = a.id WHERE b.barcode IN (${variants.map(() => '?').join(',')}) ORDER BY a.published_at DESC LIMIT 10`)
      .bind(...variants)
      .all<Alert>();
    return results;
  } catch {
    return [];
  }
}

/** Serious alerts (severity 4-5) of the last 30 days: Greek ones (imports=false) or European/import ones (imports=true). */
export async function getHighAlerts(imports: boolean, limit = 40): Promise<Alert[]> {
  const { results } = await db()
    .prepare("SELECT * FROM alerts WHERE severity >= 4 AND domain_type != 'hazard' AND is_import_watchlist = ? AND category_el != ? AND published_at >= date('now', '-30 days') ORDER BY published_at DESC, severity DESC, id DESC LIMIT ?")
    .bind(imports ? 1 : 0, CYBER_CATEGORY, limit)
    .all<Alert>();
  return results;
}

/** Serious cyber incidents (severity 4-5) of the last 90 days: breaches, scams and vulnerabilities people have to act on. */
export async function getHighCyber(limit = 20): Promise<Alert[]> {
  const { results } = await db()
    .prepare("SELECT * FROM alerts WHERE severity >= 4 AND category_el = ? AND published_at >= date('now', '-90 days') ORDER BY published_at DESC, severity DESC, id DESC LIMIT ?")
    .bind(CYBER_CATEGORY, limit)
    .all<Alert>();
  return results;
}



export interface Beach {
  code: string; name: string; municipality: string; nomos_el: string;
  lat: number | null; lng: number | null; eval_id: string | null;
  annual_json: string | null; samples_json: string | null; last_date: string | null; fetched_at: string | null;
}

const normQ = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ς/g, 'σ').replace(/\s+/g, ' ').trim();

/** Beaches from the official portal (table written by worker/ingest_beaches.py). Empty until the first run. */
export async function getBeaches(f: { nomos?: string; q?: string; limit?: number }): Promise<{ beaches: Beach[]; hasMore: boolean; total: number }> {
  try {
    const where: string[] = []; const args: (string | number)[] = [];
    if (f.nomos) { where.push('nomos_el = ?'); args.push(f.nomos); }
    const q = normQ(f.q ?? '');
    if (q) { where.push('(name_norm LIKE ? OR muni_norm LIKE ?)'); args.push(`%${q}%`, `%${q}%`); }
    const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const limit = f.limit ?? 20;
    const [{ results }, cnt] = await Promise.all([
      db().prepare(`SELECT code, name, municipality, nomos_el, lat, lng, eval_id, annual_json, samples_json, last_date, fetched_at FROM beaches ${w} ORDER BY name_norm LIMIT ?`).bind(...args, limit + 1).all<Beach>(),
      db().prepare(`SELECT COUNT(*) AS n FROM beaches ${w}`).bind(...args).first<{ n: number }>(),
    ]);
    return { beaches: results.slice(0, limit), hasMore: results.length > limit, total: cnt?.n ?? 0 };
  } catch {
    return { beaches: [], hasMore: false, total: 0 };
  }
}

/** Alerts tied to one region (water notices and regional recalls), newest first. */
export async function getAlertsByNomos(nomos: string, limit = 30): Promise<Alert[]> {
  const { results } = await db()
    .prepare('SELECT * FROM alerts WHERE nomos_el = ? ORDER BY published_at DESC, id DESC LIMIT ?')
    .bind(nomos, limit)
    .all<Alert>();
  return results;
}

/** Regions that have at least one alert, with the date of the newest one. */
export async function getNomosWithAlerts(): Promise<{ nomos_el: string; last: string }[]> {
  const { results } = await db()
    .prepare('SELECT nomos_el, MAX(published_at) AS last FROM alerts WHERE nomos_el != ? AND nomos_el != \'\' GROUP BY nomos_el')
    .bind(NATIONWIDE)
    .all<{ nomos_el: string; last: string }>();
  return results;
}

const NAMED = "AND %c IS NOT NULL AND %c != '' AND %c NOT LIKE 'Δεν %' AND %c NOT LIKE 'Not %'";
const named = (c: string) => NAMED.replaceAll('%c', c);

/** Brands/companies with the most product recalls in the last 12 months. */
export async function getBrandStats(limit = 60): Promise<{ name: string; n: number; last: string }[]> {
  const { results } = await db()
    .prepare(`SELECT brand_name AS name, COUNT(*) AS n, MAX(published_at) AS last FROM alerts
      WHERE domain_type = 'product' AND published_at >= date('now', '-12 months') ${named('brand_name')}
      GROUP BY brand_name ORDER BY n DESC, last DESC LIMIT ?`)
    .bind(limit)
    .all<{ name: string; n: number; last: string }>();
  return results;
}

export async function getAlertsByBrand(brand: string, limit = 40): Promise<Alert[]> {
  const { results } = await db()
    .prepare("SELECT * FROM alerts WHERE domain_type = 'product' AND brand_name = ? ORDER BY published_at DESC, id DESC LIMIT ?")
    .bind(brand, limit)
    .all<Alert>();
  return results;
}

/** Countries of origin with the most product recalls in the last 12 months. */
export async function getOriginStats(limit = 40): Promise<{ name: string; n: number }[]> {
  const { results } = await db()
    .prepare(`SELECT origin_country_el AS name, COUNT(*) AS n FROM alerts
      WHERE domain_type = 'product' AND published_at >= date('now', '-12 months') ${named('origin_country_el')}
      GROUP BY origin_country_el ORDER BY n DESC LIMIT ?`)
    .bind(limit)
    .all<{ name: string; n: number }>();
  return results;
}

export async function getAlertsByOrigin(country: string, limit = 40): Promise<Alert[]> {
  const { results } = await db()
    .prepare("SELECT * FROM alerts WHERE domain_type = 'product' AND origin_country_el = ? ORDER BY published_at DESC, id DESC LIMIT ?")
    .bind(country, limit)
    .all<Alert>();
  return results;
}

/** Alert counts for one region by category, for the region comparison page. */
export async function getRegionSummary(nomos: string): Promise<{ total: number; last30: number; byCategory: { el: string; n: number }[]; last: string | null }> {
  const [t, c] = await Promise.all([
    db().prepare("SELECT COUNT(*) AS total, SUM(published_at >= date('now', '-30 days')) AS last30, MAX(published_at) AS last FROM alerts WHERE nomos_el = ?").bind(nomos).first<{ total: number; last30: number | null; last: string | null }>(),
    db().prepare('SELECT category_el AS el, COUNT(*) AS n FROM alerts WHERE nomos_el = ? GROUP BY category_el ORDER BY n DESC').bind(nomos).all<{ el: string; n: number }>(),
  ]);
  return { total: t?.total ?? 0, last30: t?.last30 ?? 0, last: t?.last ?? null, byCategory: c.results };
}
