import { getAlerts } from '@/lib/db';
import { SITE_URL } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** RSS 2.0 feed of the latest product recalls (Greek). */
export async function GET() {
  const { alerts } = await getAlerts({ tab: 'product', limit: 30 });
  const items = alerts.map((a) => `    <item>
      <title>${esc(a.title_el)}</title>
      <link>${SITE_URL}/alert/${esc(a.id)}</link>
      <guid isPermaLink="true">${SITE_URL}/alert/${esc(a.id)}</guid>
      <pubDate>${new Date(a.published_at).toUTCString()}</pubDate>
      <description>${esc(a.abstract_el)}</description>
    </item>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>asfales.gr: ανακλήσεις προϊόντων</title>
    <link>${SITE_URL}</link>
    <description>Επίσημες ανακλήσεις τροφίμων και προϊόντων στα ελληνικά.</description>
    <language>el</language>
${items}
  </channel>
</rss>`;
  return new Response(xml, {
    headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, s-maxage=600' },
  });
}
