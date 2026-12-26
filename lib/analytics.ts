import { getCloudflareContext } from '@opennextjs/cloudflare';

export const db = () => getCloudflareContext().env.DB;

let ready: Promise<unknown> | null = null;
/** Creates the analytics + directory tables once per isolate (idempotent). */
export function ensureTables() {
  ready ??= db().batch([
    db().prepare("CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, day TEXT NOT NULL, kind TEXT NOT NULL, path TEXT NOT NULL DEFAULT '', target TEXT NOT NULL DEFAULT '', biz INTEGER, visitor TEXT NOT NULL DEFAULT '', lang TEXT NOT NULL DEFAULT '', device TEXT NOT NULL DEFAULT '', ref TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '')"),
    db().prepare('CREATE INDEX IF NOT EXISTS idx_events_day_kind ON events(day, kind)'),
    db().prepare('CREATE INDEX IF NOT EXISTS idx_events_biz ON events(biz, day)'),
    db().prepare("CREATE TABLE IF NOT EXISTS businesses (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, category TEXT NOT NULL DEFAULT '', area TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', url TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', map_url TEXT NOT NULL DEFAULT '', logo_url TEXT NOT NULL DEFAULT '', featured INTEGER NOT NULL DEFAULT 0, featured_from TEXT NOT NULL DEFAULT '', featured_to TEXT NOT NULL DEFAULT '', active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL)"),
    db().prepare('CREATE TABLE IF NOT EXISTS admin_fails (ts INTEGER NOT NULL)'),
  ]).catch((e) => { ready = null; throw e; });
  return ready;
}

export interface Business {
  id: number; name: string; category: string; area: string; description: string; url: string; phone: string;
  map_url: string; logo_url: string; featured: number; featured_from: string; featured_to: string; active: number; created_at: string;
}

const today = () => new Date().toISOString().slice(0, 10);

export async function activeBusinesses(): Promise<Business[]> {
  await ensureTables();
  const r = await db().prepare('SELECT * FROM businesses WHERE active = 1 ORDER BY featured DESC, name').all<Business>();
  return r.results ?? [];
}

/** The featured business for today (rotates by day when several), or null. */
export async function sponsor(): Promise<Business | null> {
  const d = today();
  const f = (await activeBusinesses()).filter((b) => b.featured && (!b.featured_from || b.featured_from <= d) && (!b.featured_to || b.featured_to >= d));
  return f.length ? f[Math.floor(Date.now() / 86400000) % f.length] : null;
}

/** http(s) only (and tel: for phones): anything else is rejected, so /go can never redirect to a script or data URL. */
export const safeHttp = (u: string) => { try { const p = new URL(u); return p.protocol === 'https:' || p.protocol === 'http:' ? p.toString() : ''; } catch { return ''; } };
export const cleanPhone = (p: string) => p.replace(/[^\d+]/g, '').slice(0, 20);

export const isBot = (ua: string) => !ua || /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|uptime|curl|wget|python|axios|go-http|facebookexternalhit|whatsapp|telegram|viber/i.test(ua);
export const deviceOf = (ua: string) => (/ipad|tablet/i.test(ua) ? 'tablet' : /mobi|android|iphone/i.test(ua) ? 'mobile' : 'desktop');

async function sha(s: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

/** Anonymous per-day visitor id: salted hash of IP+UA that changes every day and is never stored with the IP. */
export async function visitorId(req: Request) {
  const env = getCloudflareContext().env as unknown as Record<string, string | undefined>;
  const day = today();
  const h = await sha(`${env.ADMIN_KEY ?? 'asfales'}|${day}|${req.headers.get('cf-connecting-ip') ?? ''}|${req.headers.get('user-agent') ?? ''}`);
  return h.slice(0, 16);
}

export async function logEvent(e: { kind: string; path?: string; target?: string; biz?: number | null; visitor: string; lang?: string; device: string; ref?: string; country?: string }) {
  await ensureTables();
  const now = new Date();
  await db()
    .prepare('INSERT INTO events (ts, day, kind, path, target, biz, visitor, lang, device, ref, country) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
    .bind(now.toISOString(), now.toISOString().slice(0, 10), e.kind, e.path ?? '', e.target ?? '', e.biz ?? null, e.visitor, e.lang ?? '', e.device, e.ref ?? '', e.country ?? '')
    .run();
  if (Math.random() < 0.002) await db().prepare("DELETE FROM events WHERE day < date('now', '-400 days')").run(); // keep ~13 months
}
