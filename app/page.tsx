import { Fragment } from 'react';
import Link from 'next/link';
import AdSlot from '@/components/AdSlot';
import AlertCard from '@/components/AlertCard';
import AllergyBar from '@/components/AllergyBar';
import Filters from '@/components/Filters';
import InstallBanner from '@/components/InstallBanner';
import T from '@/components/T';
import { pickAd } from '@/lib/ads';
import { getAlerts, getLastUpdate, getSubcategories, getUrgent } from '@/lib/db';
import { NOMOI, TAXONOMY, type Tab } from '@/lib/nomoi';

export const dynamic = 'force-dynamic';

type SP = Record<string, string | string[] | undefined>;
const PAGE = 20;

export default async function Home({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const one = (k: string) => { const v = sp[k]; return (Array.isArray(v) ? v[0] : v) ?? ''; };

  const tab: Tab = ['water', 'health', 'cyber'].includes(one('tab')) ? (one('tab') as Tab) : 'product';
  const domain = tab === 'water' ? 'water' : 'product';
  const nomos = tab === 'water' && NOMOI.some((n) => n.el === one('nomos')) ? one('nomos') : '';
  const cat = TAXONOMY.some((c) => c.domain === domain && c.el === one('cat')) ? one('cat') : '';
  const sub = one('sub').slice(0, 80);
  // products: Greece by default; the old ?tab=import links open the imports view
  const scope = tab === 'product' ? (one('scope') === 'eu' || one('tab') === 'import' ? 'eu' : 'gr') : '';
  const q = one('q').trim().slice(0, 80);
  const limit = Math.min(Math.max(Number(one('limit')) || PAGE, PAGE), 100);

  const unfiltered = !nomos && !cat && !sub && !q && limit === PAGE;
  const [{ alerts, hasMore }, subs, urgent, lastUpdate] = await Promise.all([
    getAlerts({ tab, scope, nomos, category: cat, subcategory: sub, q, limit }),
    tab === 'water' || tab === 'health' || tab === 'cyber' || cat ? getSubcategories(tab, cat || undefined) : Promise.resolve([]),
    unfiltered ? getUrgent(tab, 3, scope) : Promise.resolve([]),
    getLastUpdate(),
  ]);
  // created_at is stored either as 'YYYY-MM-DD HH:MM:SS' (older rows) or 'YYYY-MM-DDTHH:MM:SSZ'
  const lastDate = lastUpdate ? new Date(lastUpdate.endsWith('Z') ? lastUpdate : lastUpdate.replace(' ', 'T') + 'Z') : null;
  const lastOk = lastDate !== null && !Number.isNaN(lastDate.getTime());
  const stale = !lastOk || Date.now() - lastDate.getTime() > 12 * 3600 * 1000;
  const updatedText = lastOk
    ? lastDate.toLocaleString('el-GR', { timeZone: 'Europe/Athens', dateStyle: 'medium', timeStyle: 'short' })
    : '';

  const more = new URLSearchParams();
  if (tab !== 'product') more.set('tab', tab);
  Object.entries({ scope: scope === 'eu' ? 'eu' : '', nomos, cat, sub, q }).forEach(([k, v]) => v && more.set(k, v));
  more.set('limit', String(limit + PAGE));

  const inlineAd = pickAd('inline', tab, nomos);
  const bottomAd = pickAd('bottom', tab, nomos);

  return (
    <main className="wrap">
      <h1 className="sr-only">asfales.gr: ανακλήσεις προϊόντων και ποιότητα νερού</h1>
      <InstallBanner />
      <Filters tab={tab} scope={scope} nomos={nomos} cat={cat} sub={sub} q={q} subs={subs} />

      {tab === 'product' && (
        <>
          <p className="scan-row">
            <Link className="btn btn-ghost" href="/check"><span aria-hidden="true">▮▯▮▮ </span><T k="scanBtn" /></Link>
          </p>
          <AllergyBar />
        </>
      )}

      {tab === 'cyber' && (
        <div className="beach-card">
          <p><Link href="/guide#cyber"><T k="cyberGuide" /></Link></p>
          <p><a href="https://haveibeenpwned.com" target="_blank" rel="noopener noreferrer"><T k="cyberCheck" /></a></p>
        </div>
      )}

      {urgent.length > 0 && (
        <section className="urgent" aria-label="urgent">
          <h2><T k="urgentTitle" /></h2>
          <ul>
            {urgent.map((u) => (
              <li key={u.id}><Link href={`/alert/${u.id}`}>{u.title_el}</Link></li>
            ))}
          </ul>
        </section>
      )}

      {tab === 'water' && !cat && !sub && !q && !nomos && (
        <aside className="beach-card">
          <h2><T k="beachTitle" /></h2>
          <p><T k="beachText" /></p>
          <a className="btn" href="https://bathingwaterprofiles.gr" target="_blank" rel="noopener noreferrer"><T k="beachLink" /></a>
        </aside>
      )}

      {alerts.length === 0 ? (
        <p className="empty"><T k={tab === 'water' && !nomos && !cat && !sub && !q ? 'waterEmpty' : tab === 'cyber' ? 'cyberEmpty' : 'empty'} /></p>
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

      {stale && <p className="stale"><T k="stale" /></p>}
      {updatedText && <p className="updated"><T k="updated" />: {updatedText}</p>}
    </main>
  );
}
