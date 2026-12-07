import { getCloudflareContext } from '@opennextjs/cloudflare';
import { relayAllowed } from '@/lib/relay-hosts';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 2_000_000;

function secret(): string {
  const env = getCloudflareContext().env as unknown as Record<string, string | undefined>;
  return env.RELAY_TOKEN ?? '';
}

/** Constant-time comparison so the token cannot be guessed from response times. */
function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

const reply = (status: number, body: string, type = 'text/plain; charset=utf-8') =>
  new Response(body, { status, headers: { 'content-type': type, 'cache-control': 'no-store' } });

/**
 * /api/relay?url=<https address>: fetches a page for the ingest job when a source refuses GitHub's servers.
 * Needs «Authorization: Bearer <RELAY_TOKEN>», GET only, and only the hosts in lib/relay-hosts.ts.
 */
export async function GET(req: Request) {
  const token = secret();
  if (token.length < 16) return reply(503, 'relay is not configured');
  const given = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!same(given, token)) return reply(401, 'unauthorized');

  let target: URL;
  try {
    target = new URL(new URL(req.url).searchParams.get('url') ?? '');
  } catch {
    return reply(400, 'bad url');
  }

  // follow at most 3 redirects, each of which must stay on the allowed hosts
  for (let hop = 0; hop < 4; hop++) {
    if (!relayAllowed(target)) return reply(403, 'host not allowed');
    let res: Response;
    try {
      res = await fetch(target.toString(), {
        redirect: 'manual',
        headers: { 'user-agent': 'asfales.gr ingest (+https://asfales.gr)', accept: 'text/html,*/*' },
        signal: AbortSignal.timeout(20_000),
      });
    } catch {
      return reply(502, 'source did not answer');
    }
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      target = new URL(res.headers.get('location') as string, target);
      continue;
    }
    const text = (await res.text()).slice(0, MAX_BYTES);
    // pass the source's status on, so the caller can tell a missing page from a blocked one
    return new Response(text, {
      status: res.status,
      headers: { 'content-type': res.headers.get('content-type') ?? 'text/html; charset=utf-8', 'cache-control': 'no-store' },
    });
  }
  return reply(508, 'too many redirects');
}
