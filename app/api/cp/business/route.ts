import { adminPost } from '@/lib/admin';
import { cleanPhone, db, ensureTables, safeHttp } from '@/lib/analytics';

export const dynamic = 'force-dynamic';

const s = (f: FormData, k: string, max: number) => String(f.get(k) ?? '').trim().slice(0, max);
const date = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');

/** Admin form actions: add | save | toggle | delete. */
export async function POST(req: Request) {
  const back = (m = '') => new Response(null, { status: 303, headers: { location: new URL(`/cp/businesses${m}`, req.url).toString(), 'cache-control': 'no-store' } });
  if (!(await adminPost(req))) return new Response('Not found', { status: 404 });
  const f = await req.formData();
  const op = s(f, 'op', 10);
  const id = Number(s(f, 'id', 9));
  await ensureTables();
  if (op === 'toggle' && id) await db().prepare('UPDATE businesses SET active = 1 - active WHERE id = ?').bind(id).run();
  else if (op === 'delete' && id) await db().prepare('DELETE FROM businesses WHERE id = ?').bind(id).run();
  else if (op === 'add' || op === 'save') {
    const name = s(f, 'name', 80);
    if (!name) return back('?e=name');
    const v = [
      name, s(f, 'category', 40), s(f, 'area', 40), s(f, 'description', 240), safeHttp(s(f, 'url', 300)), cleanPhone(s(f, 'phone', 30)),
      safeHttp(s(f, 'map_url', 400)), safeHttp(s(f, 'logo_url', 300)), f.get('featured') ? 1 : 0, date(s(f, 'featured_from', 10)), date(s(f, 'featured_to', 10)),
    ];
    if (op === 'add') {
      await db().prepare("INSERT INTO businesses (name, category, area, description, url, phone, map_url, logo_url, featured, featured_from, featured_to, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,datetime('now'))").bind(...v).run();
    } else if (id) {
      await db().prepare('UPDATE businesses SET name=?, category=?, area=?, description=?, url=?, phone=?, map_url=?, logo_url=?, featured=?, featured_from=?, featured_to=? WHERE id=?').bind(...v, id).run();
    }
  }
  return back();
}
