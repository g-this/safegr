// Worker entry point: the edge cache, then the OpenNext worker that `opennextjs-cloudflare build` generates.
import next from '../.open-next/worker.js';
import { serveCached } from './cache.ts';

export default {
  fetch(request, env, ctx) {
    return serveCached(request, {
      version: env.CF_VERSION_METADATA?.id || 'local',
      cache: caches.default,
      render: (req) => next.fetch(req, env, ctx),
      waitUntil: (p) => ctx.waitUntil(p),
      now: () => Date.now(),
      pause: () => scheduler.wait(100),
    });
  },
};
