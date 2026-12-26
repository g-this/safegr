import { cookieHeader, login } from '@/lib/admin';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const o = req.headers.get('origin');
  const to = (p: string) => new Response(null, { status: 303, headers: { location: new URL(p, req.url).toString(), 'cache-control': 'no-store' } });
  if (!o || new URL(o).host !== new URL(req.url).host) return to('/cp/in?e=1');
  const pw = String((await req.formData()).get('password') ?? '').slice(0, 200);
  const r = await login(pw);
  if (!r.ok) return to(r.limited ? '/cp/in?e=2' : '/cp/in?e=1');
  const res = to('/cp');
  res.headers.append('set-cookie', cookieHeader(r.cookie!));
  return res;
}
