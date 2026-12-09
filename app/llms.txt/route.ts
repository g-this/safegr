import { SITE_URL } from '@/lib/i18n';

export const dynamic = 'force-static';

/** /llms.txt: a short plain-text description for AI assistants and search engines. */
export function GET() {
  const body = `# asfales.gr

> Greek-language aggregator of official food and product recalls, EU food alerts (RASFF), medicine recalls, drinking-water notices and online/cyber incidents. Every item links to the official source. Not an official service.

## Main pages
- [Latest alerts](${SITE_URL}/): products, medicines, water, online incidents
- [High-severity alerts](${SITE_URL}/high)
- [Allergens](${SITE_URL}/allergens)
- [Check a product](${SITE_URL}/check)
- [Sources](${SITE_URL}/sources)
- [Guide](${SITE_URL}/guide)

## Machine-readable
- [RSS feed](${SITE_URL}/feed.xml)
- [JSON API](${SITE_URL}/api/alerts): read-only, free with a link back to asfales.gr
- [Sitemap](${SITE_URL}/sitemap.xml)

## Terms
- [Privacy and terms](${SITE_URL}/privacy-terms)
`;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}
