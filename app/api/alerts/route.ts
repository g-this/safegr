import { getAlerts } from '@/lib/db';
import { NOMOI, type Tab } from '@/lib/nomoi';
import { SITE_URL } from '@/lib/i18n';
import { safeUrl } from '@/lib/safe';

export const dynamic = 'force-dynamic';

/**
 * Public read-only JSON feed: /api/alerts?tab=product|import|health|water&nomos=<Νομός>&limit=1..50
 * Free to use with a link back to asfales.gr; data originates from the official sources named in each item.
 */
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const tabParam = sp.get('tab') ?? 'product';
  const tab: Tab = (['product', 'import', 'water', 'health', 'cyber', 'hazard', 'service'] as const).find((t) => t === tabParam) ?? 'product';
  const nomosParam = sp.get('nomos') ?? '';
  const nomos = NOMOI.some((n) => n.el === nomosParam) ? nomosParam : '';
  const limit = Math.min(Math.max(Number(sp.get('limit')) || 20, 1), 50);

  const { alerts } = await getAlerts({ tab, nomos, limit });
  const body = {
    source: 'asfales.gr',
    tab,
    count: alerts.length,
    alerts: alerts.map((a) => ({
      id: a.id,
      url: `${SITE_URL}/alert/${a.id}`,
      published_at: a.published_at,
      title_el: a.title_el,
      title_en: a.title_en,
      summary_el: a.abstract_el,
      summary_en: a.abstract_en,
      severity: a.severity,
      category_el: a.category_el,
      nomos_el: a.nomos_el,
      official_source: a.source_agency,
      official_url: safeUrl(a.source_url),
    })),
  };
  return new Response(JSON.stringify(body), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'access-control-allow-origin': '*',
      'cache-control': 'public, s-maxage=300, max-age=60',
    },
  });
}
