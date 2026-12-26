import { cookies } from 'next/headers';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { db, ensureTables } from './analytics';

const COOKIE = 'adm';
const TTL = 12 * 3600;
const enc = new TextEncoder();

const secrets = () => {
  const env = getCloudflareContext().env as unknown as Record<string, string | undefined>;
  return env.ADMIN_PASSWORD && env.ADMIN_KEY ? { pw: env.ADMIN_PASSWORD, key: env.ADMIN_KEY } : null;
};

async function hmac(key: string, msg: string) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}
const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
const same = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.reduce((d, x, i) => d | (x ^ b[i]), 0) === 0;

export const adminEnabled = () => !!secrets();

/** Checks the password in constant time and applies a brute-force limit (8 failures per 15 minutes, all sources together). */
export async function login(password: string): Promise<{ ok: boolean; limited?: boolean; cookie?: string }> {
  const s = secrets();
  if (!s) return { ok: false };
  await ensureTables();
  const since = Date.now() - 15 * 60000;
  const n = await db().prepare('SELECT COUNT(*) AS n FROM admin_fails WHERE ts > ?').bind(since).first<{ n: number }>();
  if ((n?.n ?? 0) >= 8) return { ok: false, limited: true };
  const ok = same(await hmac('pw', password), await hmac('pw', s.pw));
  if (!ok) {
    await db().batch([db().prepare('INSERT INTO admin_fails (ts) VALUES (?)').bind(Date.now()), db().prepare('DELETE FROM admin_fails WHERE ts < ?').bind(since)]);
    return { ok: false };
  }
  const exp = Math.floor(Date.now() / 1000) + TTL;
  return { ok: true, cookie: `${exp}.${hex(await hmac(s.key, `adm.${exp}`))}` };
}

export const cookieHeader = (value: string, maxAge = TTL) =>
  `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

export async function isAdmin(): Promise<boolean> {
  const s = secrets();
  const v = (await cookies()).get(COOKIE)?.value;
  if (!s || !v) return false;
  const [exp, sig] = v.split('.');
  if (!/^\d+$/.test(exp ?? '') || Number(exp) < Date.now() / 1000 || !/^[0-9a-f]{64}$/.test(sig ?? '')) return false;
  return same(await hmac(s.key, `adm.${exp}`), Uint8Array.from(sig.match(/../g)!.map((h) => parseInt(h, 16))));
}

/** For admin POST routes: valid session cookie and same-origin request. */
export async function adminPost(req: Request): Promise<boolean> {
  const o = req.headers.get('origin');
  if (!o || new URL(o).host !== new URL(req.url).host) return false;
  return isAdmin();
}
