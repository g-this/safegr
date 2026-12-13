import { getCloudflareContext } from '@opennextjs/cloudflare';
import { NOMOI } from '@/lib/nomoi';

export const dynamic = 'force-dynamic';

const MAX_SUBS = 20000;
const MAX_BODY = 2000;
// Only the push services of the big browsers: a subscription pointing anywhere else is rejected.
const PUSH_HOSTS = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)$/;

const reply = (status: number, body: object) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

const db = () => getCloudflareContext().env.DB;

async function ensure() {
  await db().prepare('CREATE TABLE IF NOT EXISTS push_subs (endpoint TEXT PRIMARY KEY, p256dh TEXT NOT NULL, auth TEXT NOT NULL, nomos_el TEXT NOT NULL DEFAULT \'\', created_at TEXT NOT NULL)').run();
}

function validEndpoint(e: unknown): e is string {
  if (typeof e !== 'string' || e.length > 600) return false;
  try { const u = new URL(e); return u.protocol === 'https:' && PUSH_HOSTS.test(u.hostname); } catch { return false; }
}

const b64url = (s: unknown): s is string => typeof s === 'string' && s.length > 10 && s.length < 200 && /^[A-Za-z0-9_-]+={0,2}$/.test(s);

async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  const text = await req.text();
  if (text.length > MAX_BODY) return null;
  try { const v = JSON.parse(text); return v && typeof v === 'object' ? v : null; } catch { return null; }
}

/** Subscribe: { endpoint, keys: { p256dh, auth }, nomos?: <Νομός> }. Stores only what the push service needs and the chosen region. */
export async function POST(req: Request) {
  const body = await readJson(req);
  const keys = (body?.keys ?? {}) as Record<string, unknown>;
  if (!body || !validEndpoint(body.endpoint) || !b64url(keys.p256dh) || !b64url(keys.auth)) return reply(400, { error: 'invalid subscription' });
  const nomos = typeof body.nomos === 'string' && NOMOI.some((n) => n.el === body.nomos) ? body.nomos : '';
  await ensure();
  const n = await db().prepare('SELECT COUNT(*) AS n FROM push_subs').first<{ n: number }>();
  if ((n?.n ?? 0) >= MAX_SUBS) return reply(503, { error: 'full' });
  await db()
    .prepare("INSERT INTO push_subs (endpoint, p256dh, auth, nomos_el, created_at) VALUES (?, ?, ?, ?, datetime('now')) ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, nomos_el = excluded.nomos_el")
    .bind(body.endpoint, keys.p256dh, keys.auth, nomos)
    .run();
  return reply(200, { ok: true });
}

/** Unsubscribe: { endpoint }. */
export async function DELETE(req: Request) {
  const body = await readJson(req);
  if (!body || !validEndpoint(body.endpoint)) return reply(400, { error: 'invalid' });
  await ensure();
  await db().prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(body.endpoint).run();
  return reply(200, { ok: true });
}
