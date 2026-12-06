import type { MetadataRoute } from 'next';
import { getRecentAlertIds } from '@/lib/db';
import { SITE_URL } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rows = await getRecentAlertIds(1000);
  return [
    { url: SITE_URL, changeFrequency: 'hourly' },
    { url: `${SITE_URL}/privacy-terms` },
    { url: `${SITE_URL}/high` },
    { url: `${SITE_URL}/allergens` },
    { url: `${SITE_URL}/weekly` },
    { url: `${SITE_URL}/sources` },
    { url: `${SITE_URL}/guide` },
    { url: `${SITE_URL}/check` },
    { url: `${SITE_URL}/stats` },
    ...rows.map((r) => ({ url: `${SITE_URL}/alert/${r.id}`, lastModified: r.published_at })),
  ];
}
