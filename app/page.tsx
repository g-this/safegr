import Sponsor from '@/components/Sponsor';
import { Fragment } from 'react';
import Link from 'next/link';
import AdSlot from '@/components/AdSlot';
import AlertCard from '@/components/AlertCard';
import AllergyBar from '@/components/AllergyBar';
import BeachCard from '@/components/BeachCard';
import Filters from '@/components/Filters';
import InstallBanner from '@/components/InstallBanner';
import PushButton from '@/components/PushButton';
import BreachCheck from '@/components/BreachCheck';
import T from '@/components/T';
import Hero3D from '@/components/Hero3D';
import HeroSearch from '@/components/HeroSearch';
import Ticker from '@/components/Ticker';
import { pickAd } from '@/lib/ads';
import { getAlerts, getBeaches, getLastUpdate, getSourceRuns, getSubcategories, getUrgent } from '@/lib/db';
import { BEACH_SUB, NOMOI, TAXONOMY, type Tab } from '@/lib/nomoi';
import type { Metadata } from 'next';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export const dynamic = 'force-dynamic';

type SP = Record<string, string | string[] | undefined>;
const PAGE = 20;

export default async function Home({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const one = (k: string) => { const v = sp[k]; return (Array.isArray(v) ? v[0] : v) ?? ''; };

  const tab: Tab = ['water', 'health', 'cyber', 'hazard'].includes(one('tab')) ? (one('tab') as Tab) : 'product';
  const domain = tab === 'water' ? 'water' : 'product';
  const nomos = tab === 'water' && NOMOI.some((n) => n.el === one('nomos')) ? one('nomos') : '';
  const cat = TAXONOMY.some((c) => c.domain === domain && c.el === one('cat')) ? one('cat') : '';
  const sub = one('sub').slice(0, 80);
  // products: Greece by default; the old ?tab=import links open the imports view
  const scope = tab === 'product' || tab === 'cyber' ? (one('scope') === 'eu' || one('tab') === 'import' ? 'eu' : 'gr') : '';
  const q = one('q').trim().slice(0, 80);
  const limit = Math.min(Math.max(Number(one('limit')) || PAGE, PAGE), 100);

  const beachMode = tab === 'water' && sub === BEACH_SUB.el;
  const unfiltered = !nomos && !cat && !sub && !q && limit === PAGE;
  const [{ alerts, hasMore: moreAlerts }, subsRaw, urgent, lastUpdate, beachRes] = await Promise.all([
    beachMode ? Promise.resolve({ alerts: [], hasMore: false }) : getAlerts({ tab, scope, nomos, category: cat, subcategory: sub, q, limit }),
    tab === 'water' || tab === 'health' || tab === 'cyber' || tab === 'hazard' || cat ? getSubcategories(tab, cat || undefined) : Promise.resolve([]),
    unfiltered ? getUrgent(tab, 3, scope) : Promise.resolve([]),
    getLastUpdate(),
    beachMode ? getBeaches({ nomos, q, limit }) : Promise.resolve({ beaches: [], hasMore: false, total: 0 }),
  ]);
  const beachRun = beachMode && beachRes.total === 0 ? (await getSourceRuns()).find((r) => r.source === 'beaches') ?? null : null;
  const haveBeaches = tab === 'water' ? (beachMode ? beachRes.total > 0 : (await getBeaches({ limit: 1 })).total > 0) : false;
  const OUTAGES = { el: 'Διακοπές υπηρεσιών', en: 'Service outages' };
  const subs = tab === 'water' && (haveBeaches || beachMode) ? [...subsRaw.filter((s) => s.el !== BEACH_SUB.el), BEACH_SUB]
    : tab === 'cyber' && !cat && !subsRaw.some((s) => s.el === OUTAGES.el) ? [...subsRaw, OUTAGES] // the outages filter is always offered, even when empty
    : subsRaw;
  const hasMore = beachMode ? beachRes.hasMore : moreAlerts;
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
      {unfiltered && <Ticker titles={alerts.slice(0, 8).map((a) => a.title_el)} />}
      {(tab === 'product' || tab === 'import' ? unfiltered : true) && (
        <section className="hero" data-tab={tab}>
          <div className="hero-glow" />
          <div className="hero-dither" />
          <div className="hero-grid" />
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="hero-title"><T k={tab === 'health' ? 'heroTitleHealth' : tab === 'water' ? 'heroTitleWater' : tab === 'cyber' ? 'heroTitleCyber' : tab === 'hazard' ? 'heroTitleHazard' : 'heroTitle'} /></p>
              <p className="hero-text"><T k={tab === 'health' ? 'healthNote' : tab === 'water' ? (nomos ? 'waterNote' : 'heroTextWater') : tab === 'cyber' ? 'cyberNote' : tab === 'hazard' ? 'hazardNote' : 'heroText'} /></p>
              <HeroSearch tab={tab} />
            </div>
            <Hero3D />
          </div>
          <div className="hero-light" />
          <div className="hero-bar" />
        </section>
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

      <InstallBanner />
      <Sponsor />
      <Filters tab={tab} scope={scope} nomos={nomos} cat={cat} sub={sub} q={q} subs={subs} />

      {tab === 'product' && (
        <>
          <p className="scan-row">
            <span className="scan-demo" aria-hidden="true"><i className="scan-laser" /></span>
            <Link className="btn btn-ghost" href="/check"><span aria-hidden="true">▮▯▮▮ </span><T k="scanBtn" /></Link>
          </p>
          <AllergyBar />
        </>
      )}

      {tab === 'health' && <AllergyBar />}

      {tab === 'hazard' && (
        <PushButton />
      )}

      {tab === 'cyber' && (
        <div className="beach-card">
          {!sub && <p><Link href="/guide#cyber"><T k="cyberGuide" /></Link></p>}
          <BreachCheck />
          <p><a href="https://haveibeenpwned.com/OptOut" target="_blank" rel="noopener noreferrer"><T k="cyberOptOut" /></a></p>
          <p><T k="cyberAlt" /> <a href="https://xposedornot.com" target="_blank" rel="noopener noreferrer">XposedOrNot</a> · <a href="https://monitor.mozilla.org" target="_blank" rel="noopener noreferrer">Mozilla Monitor</a></p>
        </div>
      )}


      {tab === 'water' && !cat && !sub && !q && !nomos && (
        <aside className="beach-card">
          <h2><T k="beachTitle" /></h2>
          <p><T k="beachText" /></p>
          {haveBeaches ? (
            <Link className="btn" href="/?tab=water&sub=%CE%A0%CE%B1%CF%81%CE%B1%CE%BB%CE%AF%CE%B5%CF%82"><T k="beachSearch" /></Link>
          ) : (
            <a className="btn" href="https://bathingwaterprofiles.gr" target="_blank" rel="noopener noreferrer"><T k="beachOfficial" /></a>
          )}
        </aside>
      )}

      {beachMode ? (
        <>
          <p className="hint"><T k="beachCount" />: {beachRes.total}. <a href="https://bathingwaterprofiles.gr" target="_blank" rel="noopener noreferrer"><T k="beachLink" /></a></p>
          {beachRes.beaches.length === 0 ? (
            <>
              <p className="empty"><T k="beachEmpty" /></p>
              {beachRun && beachRun.status !== 'ok' && <p className="hint">Συλλογή παραλιών: {beachRun.note || 'σφάλμα'}</p>}
              {!beachRun && beachRes.total === 0 && !q && !nomos && <p className="hint">Η συλλογή παραλιών δεν έχει ολοκληρωθεί ακόμη. Δες το asfales.gr/status.</p>}
            </>
          ) : (
            <ul className="list">
              {beachRes.beaches.map((b) => <li key={b.code}><BeachCard beach={b} /></li>)}
            </ul>
          )}
        </>
      ) : alerts.length === 0 ? (
        <p className="empty"><T k={tab === 'water' && !nomos && !cat && !sub && !q ? 'waterEmpty' : tab === 'cyber' ? 'cyberEmpty' : tab === 'hazard' ? 'hazardEmpty' : 'empty'} /></p>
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
