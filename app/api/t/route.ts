import { deviceOf, isBot, logEvent, visitorId } from '@/lib/analytics';

export const dynamic = 'force-dynamic';

const PATH = /^\/[\w\-./%]{0,100}(\?tab=[\w-]{1,20})?$/;
const HOST = /^[a-z0-9.-]{1,80}$/i;
const done = () => new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });

/** First-party, cookieless page-view / click beacon. Respects Do-Not-Track and Global Privacy Control, skips bots, stores no IP. */
export async function POST(req: Request) {
  const ua = req.headers.get('user-agent') ?? '';
  if (isBot(ua) || req.headers.get('dnt') === '1' || req.headers.get('sec-gpc') === '1') return done();
  const text = await req.text();
  if (text.length > 600) return done();
  let b: Record<string, unknown>;
  try { b = JSON.parse(text); } catch { return done(); }
  const kind = b.k === 'view' || b.k === 'out' || b.k === 'nav' ? b.k : '';
  const path = typeof b.p === 'string' && PATH.test(b.p) ? b.p : '';
  if (!kind || !path) return done();
  let target = '';
  if (kind !== 'view') {
    const t = typeof b.t === 'string' ? b.t : '';
    if (kind === 'nav') target = PATH.test(t) ? t : '';
    else if (/^(tel|mailto)$/.test(t)) target = t;
    else { const [h, ...rest] = t.split('/'); target = HOST.test(h) ? `${h}/${rest.join('/').slice(0, 120)}`.replace(/\/$/, '') : ''; }
    if (!target) return done();
  }
  const ref = typeof b.r === 'string' && HOST.test(b.r) ? b.r.toLowerCase() : '';
  await logEvent({
    kind, path, target, visitor: await visitorId(req), lang: b.l === 'en' ? 'en' : 'el', device: deviceOf(ua),
    ref, country: (req.headers.get('cf-ipcountry') ?? '').slice(0, 2),
  });
  return done();
}
