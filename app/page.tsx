import { Fragment } from 'react';
import Link from 'next/link';
import AdSlot from '@/components/AdSlot';
import AlertCard from '@/components/AlertCard';
import Filters from '@/components/Filters';
import InstallBanner from '@/components/InstallBanner';
import T from '@/components/T';
import { pickAd } from '@/lib/ads';
import { getAlerts, getSubcategories } from '@/lib/db';
import { NOMOI, TAXONOMY, type Tab } from '@/lib/nomoi';

export const dynamic = 'force-dynamic';

type SP = Record<string, string | string[] | undefined>;
const PAGE = 20;

export default async function Home({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const one = (k: string) => { const v = sp[k]; return (Array.isArray(v) ? v[0] : v) ?? ''; };

  const tab: Tab = one('tab') === 'water' ? 'water' : one('tab') === 'import' ? 'import' : 'product';
  const domain = tab === 'water' ? 'water' : 'product';
  const nomos = tab !== 'import' && NOMOI.some((n) => n.el === one('nomos')) ? one('nomos') : '';
  const cat = TAXONOMY.some((c) => c.domain === domain && c.el === one('cat')) ? one('cat') : '';
  const sub = one('sub').slice(0, 80);
  const q = one('q').trim().slice(0, 80);
  const limit = Math.min(Math.max(Number(one('limit')) || PAGE, PAGE), 100);

  const [{ alerts, hasMore }, subs] = await Promise.all([
    getAlerts({ tab, nomos, category: cat, subcategory: sub, q, limit }),
    tab === 'water' || cat ? getSubcategories(tab, cat || undefined) : Promise.resolve([]),
  ]);

  const more = new URLSearchParams();
  if (tab !== 'product') more.set('tab', tab);
  Object.entries({ nomos, cat, sub, q }).forEach(([k, v]) => v && more.set(k, v));
  more.set('limit', String(limit + PAGE));

  const inlineAd = pickAd('inline', tab, nomos);
  const bottomAd = pickAd('bottom', tab, nomos);

  return (
    <main className="wrap">
      <InstallBanner />
      <Filters tab={tab} nomos={nomos} cat={cat} sub={sub} q={q} subs={subs} />

      {alerts.length === 0 ? (
        <p className="empty"><T k="empty" /></p>
      ) : (
        <ul className="list">
          {alerts.map((a, i) => (
            <Fragment key={a.id}>
              <li><AlertCard alert={a} /></li>
              {i === 2 && inlineAd && <li><AdSlot ad={inlineAd} /></li>}
            </Fragment>
          ))}
        </ul>
      )}

      {hasMore && (
        <Link className="btn btn-more" href={`/?${more}`} scroll={false}><T k="more" /></Link>
      )}

      <AdSlot ad={bottomAd} />
    </main>
  );
}
