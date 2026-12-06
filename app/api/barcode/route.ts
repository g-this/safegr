import { getAlertsByBarcode } from '@/lib/db';
import { SITE_URL } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

/** /api/barcode?code=<EAN/UPC>: alerts that mention this barcode. No match does not mean the product is safe. */
export async function GET(req: Request) {
  const code = (new URL(req.url).searchParams.get('code') ?? '').slice(0, 20);
  const alerts = await getAlertsByBarcode(code);
  return new Response(
    JSON.stringify({
      code: code.replace(/\D/g, ''),
      matches: alerts.map((a) => ({
        id: a.id, url: `${SITE_URL}/alert/${a.id}`, title_el: a.title_el, title_en: a.title_en,
        severity: a.severity, published_at: a.published_at,
      })),
    }),
    { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } },
  );
}
