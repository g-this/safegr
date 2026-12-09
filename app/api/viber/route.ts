export const dynamic = 'force-dynamic';

/**
 * Viber webhook. Viber's Channels Post API needs a webhook to be set before posting works,
 * and it checks that the address answers with HTTP 200. We receive nothing we need: events are ignored and not stored.
 */
const ok = () => new Response('{}', { status: 200, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export const GET = ok;
export const POST = ok;
