import { cache } from 'react';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { NATIONWIDE } from './i18n';
import { HEALTH_CATEGORY, type Tab } from './nomoi';

export interface Alert {
  id: string;
  reference_code: string;
  source_agency: string;
  source_url: string;
  published_at: string;
  domain_type: 'product' | 'water';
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
}

export interface AlertFilters {
  tab: Tab;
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
  if (tab === 'health') return { where: ["domain_type = 'product'", 'category_el = ?'], args: [HEALTH_CATEGORY] };
  return { where: ["domain_type = 'product'", 'is_import_watchlist = ?', 'category_el != ?'], args: [tab === 'import' ? 1 : 0, HEALTH_CATEGORY] };
}

export async function getAlerts(f: AlertFilters): Promise<{ alerts: Alert[]; hasMore: boolean }> {
  const { where, args } = tabWhere(f.tab);

  if (f.nomos && f.tab !== 'import' && f.tab !== 'health') {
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
export async function getUrgent(tab: Tab, limit = 3): Promise<Alert[]> {
  const { where, args } = tabWhere(tab);
  where.push('severity >= 4', "published_at >= datetime('now', '-48 hours')");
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
