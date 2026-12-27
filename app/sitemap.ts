import type { MetadataRoute } from 'next';
import { getNomosWithAlerts, getRecentAlertIds } from '@/lib/db';
import { findNomos, nomosSlug } from '@/lib/nomoi';
import { SITE_URL } from '@/lib/i18n';
import { GUIDES } from '@/lib/guides';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rows = await getRecentAlertIds(1000);
  const regions = await getNomosWithAlerts();
  return [
    { url: SITE_URL, changeFrequency: 'hourly' },
    { url: `${SITE_URL}/privacy-terms` },
    { url: `${SITE_URL}/high` },
    { url: `${SITE_URL}/allergens` },
    { url: `${SITE_URL}/sources` },
    { url: `${SITE_URL}/guide` },
    { url: `${SITE_URL}/72-ores` },
    { url: `${SITE_URL}/odigoi` },
    { url: `${SITE_URL}/marka` },
    { url: `${SITE_URL}/i-periochi-mou` },
    { url: `${SITE_URL}/omada/moro` },
    { url: `${SITE_URL}/omada/katoikidia` },
    { url: `${SITE_URL}/sygkrisi` },
    { url: `${SITE_URL}/odigoi/kodikoi` },
    ...GUIDES.map((g) => ({ url: `${SITE_URL}/odigoi/${g.slug}` })),
    { url: `${SITE_URL}/check` },
    { url: `${SITE_URL}/stats` },
    { url: `${SITE_URL}/perioxi` },
    { url: `${SITE_URL}/widget` },
    ...regions.flatMap((r) => { const n = findNomos(r.nomos_el); return n ? [{ url: `${SITE_URL}/perioxi/${nomosSlug(n)}`, lastModified: r.last }] : []; }),
    // Ids that contain a URL (Safety Gate 'sg-https://…') don't resolve to a page yet: keep them out so Google isn't sent 404s.
    ...rows.filter((r) => !r.id.includes('/')).map((r) => ({ url: `${SITE_URL}/alert/${r.id}`, lastModified: r.published_at })),
  ];
}
