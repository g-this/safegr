import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cacheKey, serveCached } from './cache.ts';

const get = (path: string, headers: Record<string, string> = {}, method = 'GET') =>
  new Request(`https://asfales.gr${path}`, { method, headers });

/** In-memory stand-in for caches.default, a clock, and a renderer that counts how often Next would run. */
function setup() {
  const store = new Map<string, Response>();
  const pending: Promise<unknown>[] = [];
  const s = {
    now: 1_000_000,
    renders: [] as string[],
    respond: () => new Response(`page ${s.renders.length}`, {
      headers: { 'content-type': 'text/html', 'cache-control': 'private, no-store', 'set-cookie': 'a=b' },
    }) as Response | Promise<Response>,
    store,
    settle: async () => { await Promise.all(pending.splice(0)); },
    ask: (req: Request, version = 'v1') => serveCached(req, {
      version,
      now: () => s.now,
      cache: {
        match: async (k: string) => store.get(k)?.clone(),
        put: async (k: string, r: Response) => { store.set(k, r); },
      },
      waitUntil: (p: Promise<unknown>) => { pending.push(p); },
      pause: async () => {},
      render: async (r: Request) => { s.renders.push(r.url); return s.respond(); },
    }),
  };
  return s;
}

test('repeated home requests run Next once', async () => {
  const s = setup();
  for (let i = 0; i < 30; i++) { assert.equal(await (await s.ask(get('/'))).text(), 'page 1'); await s.settle(); }
  assert.equal(s.renders.length, 1);
});

test('www and apex, and links with tracking parameters, share one copy', async () => {
  const s = setup();
  await s.ask(get('/?fbclid=abc&utm_source=fb')); await s.settle();
  await s.ask(new Request('https://www.asfales.gr/')); await s.settle();
  assert.deepEqual(s.renders, ['https://asfales.gr/']); // rendered without the tracking parameters too
});

test('a stale page is served at once and refreshed in the background', async () => {
  const s = setup();
  await s.ask(get('/')); await s.settle();
  s.now += 6 * 60_000;
  assert.equal(await (await s.ask(get('/'))).text(), 'page 1');
  await s.settle();
  assert.equal(await (await s.ask(get('/'))).text(), 'page 2');
});

test('visitors keep getting the page while refreshes fail', async () => {
  const s = setup();
  await s.ask(get('/')); await s.settle();
  s.now += 6 * 60_000;
  s.respond = () => Promise.reject(new Error('exceededCpu'));
  assert.equal((await s.ask(get('/'))).status, 200);
  await s.settle();
  s.respond = () => new Response('boom', { status: 500 });
  assert.equal((await s.ask(get('/'))).status, 200);
  await s.settle();
  assert.equal(await (await s.ask(get('/'))).text(), 'page 1');
});

test('old copies are not served: 30 minutes for pages, 10 for emergencies', async () => {
  for (const [path, minutes] of [['/', 31], ['/?tab=hazard', 11]] as const) {
    const s = setup();
    await s.ask(get(path)); await s.settle();
    s.now += minutes * 60_000;
    assert.equal(await (await s.ask(get(path))).text(), 'page 2');
  }
});

test('emergencies are refreshed after one minute', async () => {
  const s = setup();
  await s.ask(get('/?tab=hazard')); await s.settle();
  s.now += 61_000;
  await s.ask(get('/?tab=hazard')); await s.settle();
  assert.equal(s.renders.length, 2);
});

test('a new deployment does not reuse pages of the old one', async () => {
  const s = setup();
  await s.ask(get('/'), 'v1'); await s.settle();
  await s.ask(get('/'), 'v2');
  assert.equal(s.renders.length, 2);
});

test('admin, API, redirects, sitemap, non-GET and server actions are never cached', () => {
  for (const p of ['/cp', '/cp/businesses', '/api/alerts', '/api/push', '/go/x', '/sitemap.xml', '/_next/image?url=x']) {
    assert.equal(cacheKey(get(p), 'v'), null, p);
  }
  assert.equal(cacheKey(get('/', {}, 'POST'), 'v'), null);
  assert.equal(cacheKey(get('/', {}, 'HEAD'), 'v'), null);
  assert.equal(cacheKey(get('/', { 'next-action': 'x' }), 'v'), null);
  assert.equal(cacheKey(get('/', { authorization: 'x' }), 'v'), null);
  assert.ok(cacheKey(get('/cpu-guide'), 'v')); // only the /cp section, not every path that starts with those letters
});

test('filters and in-app navigation payloads get their own copy', () => {
  const keys = [
    get('/'), get('/?tab=water'), get('/?tab=water&nomos=x'), get('/', { rsc: '1' }),
    get('/', { rsc: '1', 'next-router-prefetch': '1' }), get('/', { rsc: '1', 'next-router-state-tree': 'a' }),
  ].map((r) => cacheKey(r, 'v'));
  assert.equal(new Set(keys).size, keys.length);
});

test('errors and missing pages are passed through, not stored', async () => {
  for (const status of [404, 500, 503]) {
    const s = setup();
    s.respond = () => new Response('x', { status });
    assert.equal((await s.ask(get('/alert/x'))).status, status);
    await s.settle();
    assert.equal(s.store.size, 0);
  }
});

test('visitors see the original headers and no stored cookie', async () => {
  const s = setup();
  await s.ask(get('/')); await s.settle();
  const r = await s.ask(get('/'));
  assert.equal(r.headers.get('cache-control'), 'private, no-store');
  assert.equal(r.headers.get('set-cookie'), null);
  assert.equal(r.headers.get('x-edge-cache'), 'HIT');
});
