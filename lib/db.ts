import { cache } from 'react';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { NATIONWIDE } from './i18n';
import type { Tab } from './nomoi';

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
  return { where: ["domain_type = 'product'", 'is_import_watchlist = ?'], args: [tab === 'import' ? 1 : 0] };
}

export async function getAlerts(f: AlertFilters): Promise<{ alerts: Alert[]; hasMore: boolean }> {
  const { where, args } = tabWhere(f.tab);

  if (f.nomos && f.tab !== 'import') {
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
    const like = `%${f.q.replace(/[\\%_]/g, '\\$&')}%`;
    const cols = ['title_el', 'title_en', 'brand_name', 'product_ref', 'abstract_el', 'abstract_en'];
    where.push('(' + cols.map((c) => `${c} LIKE ? ESCAPE '\\'`).join(' OR ') + ')');
    args.push(...cols.map(() => like));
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
