/**
 * Edge cache in front of Next. Rendering any page costs 30-170 ms of CPU, but the Workers Free plan allows 10 ms per
 * request: a few overruns are tolerated, steady traffic at one Cloudflare location is not, and visitors there get
 * Error 1102. Pages are the same for everyone (language, theme and allergies live in the browser), so one render can
 * serve all of them.
 */

export interface EdgeDeps {
  /** Id of the deployed version. HTML points to that build's files, so a new deployment must not reuse old pages. */
  version: string;
  cache: { match(key: string): Promise<Response | undefined>; put(key: string, res: Response): Promise<void> };
  render(req: Request): Promise<Response>;
  waitUntil(p: Promise<unknown>): void;
  now(): number;
  /** Lets the cached response leave before a background render starts using CPU. */
  pause(): Promise<unknown>;
}

const PRIVATE = /^\/(api|cp|go|_next|cdn-cgi)(\/|$)/;
const TRACKING = /^(utm_\w+|fbclid|gclid|igshid|mc_cid|mc_eid)$/;
// Next answers the same URL with HTML or with a navigation payload, depending on these headers.
const NEXT_HEADERS = ['rsc', 'next-router-prefetch', 'next-router-segment-prefetch', 'next-router-state-tree', 'next-url'];
const STORED_AT = 'x-edge-stored-at';
const ORIGINAL_CC = 'x-edge-cache-control';

function withoutTracking(req: Request): URL {
  const url = new URL(req.url);
  for (const k of [...url.searchParams.keys()]) if (TRACKING.test(k)) url.searchParams.delete(k);
  return url;
}

/** Seconds a copy counts as fresh, and the age after which it is no longer served at all. */
function ages(url: URL): { fresh: number; max: number } {
  return url.searchParams.get('tab') === 'hazard' ? { fresh: 60, max: 600 } : { fresh: 300, max: 1800 };
}

/** Cache key for a public page, or null when the request must always reach Next. */
export function cacheKey(req: Request, version: string): string | null {
  const url = withoutTracking(req);
  // the sitemap is read by the ingest job right after it stores new alerts, so it has to be current
  if (req.method !== 'GET' || PRIVATE.test(url.pathname) || url.pathname === '/sitemap.xml') return null;
  if (req.headers.has('next-action') || req.headers.has('authorization')) return null;
  const key = new URL(url.pathname + url.search, 'https://asfales.gr');
  key.searchParams.set('__v', version);
  for (const h of NEXT_HEADERS) {
    const v = req.headers.get(h);
    if (v !== null) key.searchParams.set(`__${h}`, v);
  }
  return key.toString();
}

function toStored(res: Response, now: number, max: number): Response {
  const headers = new Headers(res.headers);
  headers.set(ORIGINAL_CC, headers.get('cache-control') ?? '');
  headers.set('cache-control', `public, max-age=${max}`);
  headers.set(STORED_AT, String(now));
  headers.delete('set-cookie');
  headers.delete('vary'); // the headers that matter are part of the key
  return new Response(res.body, { status: res.status, headers });
}

function toVisitor(stored: Response, state: string): Response {
  const headers = new Headers(stored.headers);
  const cc = headers.get(ORIGINAL_CC);
  if (cc) headers.set('cache-control', cc); else headers.delete('cache-control');
  for (const h of [ORIGINAL_CC, STORED_AT, 'age', 'cf-cache-status']) headers.delete(h);
  headers.set('x-edge-cache', state);
  return new Response(stored.body, { status: stored.status, headers });
}

export async function serveCached(req: Request, d: EdgeDeps): Promise<Response> {
  const key = cacheKey(req, d.version);
  if (!key) return d.render(req);

  const url = withoutTracking(req);
  const { fresh, max } = ages(url);
  const clean = url.href === req.url ? req : new Request(url, req);
  const store = (res: Response) => d.cache.put(key, toStored(res, d.now(), max));

  const hit = await d.cache.match(key);
  const age = hit ? (d.now() - Number(hit.headers.get(STORED_AT))) / 1000 : Infinity;
  if (hit && age < max) {
    if (age < fresh) return toVisitor(hit, 'HIT');
    d.waitUntil(
      d.pause()
        .then(() => d.render(clean))
        .then((res) => (res.status === 200 ? store(res) : undefined))
        .catch((e) => console.error('edge cache refresh failed', e)),
    );
    return toVisitor(hit, 'STALE');
  }

  const res = await d.render(clean);
  if (res.status === 200) d.waitUntil(store(res.clone()).catch((e) => console.error('edge cache store failed', e)));
  return res;
}
