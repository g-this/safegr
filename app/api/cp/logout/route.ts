import { cookieHeader } from '@/lib/admin';

export async function POST(req: Request) {
  const res = new Response(null, { status: 303, headers: { location: new URL('/', req.url).toString() } });
  res.headers.append('set-cookie', cookieHeader('', 0));
  return res;
}
