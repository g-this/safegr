import { cleanPhone, db, deviceOf, ensureTables, isBot, logEvent, safeHttp, visitorId, type Business } from '@/lib/analytics';

export const dynamic = 'force-dynamic';

/** Counted redirect to a listed business: /go/<id>?k=web|tel|map. Redirects only to what the admin stored for that business. */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const k = new URL(req.url).searchParams.get('k') ?? 'web';
  const home = Response.redirect(new URL('/', req.url).toString(), 302);
  if (!/^\d{1,9}$/.test(id) || !['web', 'tel', 'map'].includes(k)) return home;
  await ensureTables();
  const b = await db().prepare('SELECT * FROM businesses WHERE id = ? AND active = 1').bind(Number(id)).first<Business>();
  if (!b) return home;
  const to = k === 'tel' ? (cleanPhone(b.phone) ? `tel:${cleanPhone(b.phone)}` : '') : safeHttp(k === 'map' ? b.map_url : b.url);
  if (!to) return home;
  const ua = req.headers.get('user-agent') ?? '';
  if (!isBot(ua) && req.headers.get('dnt') !== '1' && req.headers.get('sec-gpc') !== '1') {
    await logEvent({ kind: 'biz', biz: b.id, target: k, visitor: await visitorId(req), device: deviceOf(ua), country: (req.headers.get('cf-ipcountry') ?? '').slice(0, 2) });
  }
  return new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } });
}
