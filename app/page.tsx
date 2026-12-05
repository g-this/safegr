import Link from 'next/link';
import AlertCard from '@/components/AlertCard';
import Filters from '@/components/Filters';
import InstallBanner from '@/components/InstallBanner';
import T from '@/components/T';
import { getAlerts, getSubcategories } from '@/lib/db';
import { NOMOI, TAXONOMY } from '@/lib/nomoi';

export const dynamic = 'force-dynamic';

type SP = Record<string, string | string[] | undefined>;
const PAGE = 20;

export default async function Home({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const one = (k: string) => { const v = sp[k]; return (Array.isArray(v) ? v[0] : v) ?? ''; };

  const tab = one('tab') === 'water' ? 'water' : 'product';
  const nomos = NOMOI.some((n) => n.el === one('nomos')) ? one('nomos') : '';
  const cat = TAXONOMY.some((c) => c.domain === tab && c.el === one('cat')) ? one('cat') : '';
  const sub = one('sub').slice(0, 80);
  const q = one('q').trim().slice(0, 80);
  const limit = Math.min(Math.max(Number(one('limit')) || PAGE, PAGE), 100);

  const [{ alerts, hasMore }, subs] = await Promise.all([
    getAlerts({ domain: tab, nomos, category: cat, subcategory: sub, q, limit }),
    tab === 'water' || cat ? getSubcategories(tab, cat || undefined) : Promise.resolve([]),
  ]);

  const more = new URLSearchParams();
  if (tab !== 'product') more.set('tab', tab);
  Object.entries({ nomos, cat, sub, q }).forEach(([k, v]) => v && more.set(k, v));
  more.set('limit', String(limit + PAGE));

  return (
    <main className="wrap">
      <InstallBanner />
      <Filters tab={tab} nomos={nomos} cat={cat} sub={sub} q={q} subs={subs} />

      {alerts.length === 0 ? (
        <p className="empty"><T k="empty" /></p>
      ) : (
        <ul className="list">
          {alerts.map((a) => <li key={a.id}><AlertCard alert={a} /></li>)}
        </ul>
      )}

      {hasMore && (
        <Link className="btn btn-more" href={`/?${more}`} scroll={false}><T k="more" /></Link>
      )}
    </main>
  );
}
