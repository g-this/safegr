'use client';
import { useEffect, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { useLang } from './LangProvider';
import FallbackProductCard from './FallbackProductCard';
import AlertExtras from './AlertExtras';
import ShareButtons from './ShareButtons';
import WhatToDo from './WhatToDo';
import { NATIONWIDE, severityMeta } from '@/lib/i18n';
import { ALLERGENS, FOOD_CATEGORIES, loadAllergens, matchAllergens } from '@/lib/allergens';
import { findNomos } from '@/lib/nomoi';
import { hasValue, quakeRef, safeUrl } from '@/lib/safe';
import type { Alert } from '@/lib/db';
import PixelIcon from './PixelIcon';

export default function AlertCard({ alert: a, full = false }: { alert: Alert; full?: boolean }) {
  const { lang, t } = useLang();
  const en = lang === 'en';
  const title = (en ? a.title_en : a.title_el) || a.title_el;
  const abstract = (en ? a.abstract_en : a.abstract_el) || a.abstract_el;
  const category = (en ? a.category_en : a.category_el) || a.category_el;
  const sub = (en ? a.subcategory_en : a.subcategory_el) || a.subcategory_el;
  const nomos = a.nomos_el === NATIONWIDE ? t('nationwide') : en ? findNomos(a.nomos_el)?.en ?? a.nomos_el : a.nomos_el;
  const sev = severityMeta(a.severity);
  const [mine, setMine] = useState<string[]>([]);
  useEffect(() => { setMine(loadAllergens()); }, []);
  const hit = FOOD_CATEGORIES.includes(a.category_el) && mine.length
    ? matchAllergens([a.title_el, a.title_en, a.abstract_el, a.abstract_en, a.product_ref, a.brand_name].join(' '), mine)
    : [];
  const date = new Date(a.published_at).toLocaleDateString(en ? 'en-GB' : 'el-GR', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Athens',
  });
  const ageDays = Math.max(0, Math.floor((Date.now() - new Date(a.published_at).getTime()) / 86400000));
  const ago = en
    ? ageDays === 0 ? 'today' : ageDays === 1 ? '1 day ago' : `${ageDays} days ago`
    : ageDays === 0 ? 'σήμερα' : ageDays === 1 ? 'πριν 1 ημέρα' : `πριν ${ageDays} ημέρες`;
  const withdrawn = /απόσυρση ειδοποίησης|αποσύρθηκε η ειδοποίηση|ακύρωση ειδοποίησης|withdrawn|withdrawal of (the )?(alert|notification)/i.test(`${a.title_el} ${a.title_en} ${a.abstract_el}`);
  const image = safeUrl(a.image_url);
  const source = safeUrl(a.source_url);
  const Heading = full ? 'h1' : 'h2';

  return (
    <article className={`card${a.subcategory_el === 'Σεισμοί' ? ' card-quake' : ''}${full ? '' : ' compact'}`} data-allergen={hit.length > 0 ? '1' : undefined} style={{ '--sev': sev.bg } as CSSProperties}>
      <div className="badges">
        {a.subcategory_el !== 'Σεισμοί' && (
          <span className="sev" style={{ background: sev.bg, color: sev.fg }}>
            <b>{a.severity}/5</b> {t(sev.key)}
          </span>
        )}
        {a.is_import_watchlist ? <span className="tag tag-import">{t('importWatch')}</span> : null}
        {withdrawn ? <span className="tag tag-withdrawn">{t('withdrawn')}</span> : null}
        {(a.cyber_status === 'hold' || a.cyber_status === 'ongoing') && (
          <span className="tag tag-withdrawn">{a.cyber_status === 'hold' ? (en ? 'Ongoing: wait for the official update' : 'Σε εξέλιξη: περίμενε επίσημη ενημέρωση') : (en ? 'Ongoing' : 'Σε εξέλιξη')}</span>
        )}
        {a.source_agency.startsWith('Δημοσίευμα Τύπου') && (
          <span className="tag tag-withdrawn">{en ? 'Press report, official notice pending' : 'Δημοσίευμα Τύπου, αναμένεται επίσημη ανακοίνωση'}</span>
        )}
        {hit.length > 0 && (
          <span className="tag tag-allergen"><PixelIcon emoji="⚠" size="1em" /> {en ? 'Your allergens' : 'Τα αλλεργιογόνα σου'}: {hit.map((id) => ALLERGENS.find((x) => x.id === id)?.[en ? 'en' : 'el']).join(', ')}</span>
        )}
      </div>

      <p className="crumb">
        {category} › {sub}
        <span className="tag tag-nomos">{nomos}</span>
      </p>

      {image ? (
        <figure className="media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={title} loading={full ? 'eager' : 'lazy'} referrerPolicy="no-referrer" />
          <figcaption>{t('photo')}: {a.image_credit || a.source_agency}</figcaption>
        </figure>
      ) : (
        <FallbackProductCard alert={a} />
      )}

      <Heading className="card-title">
        {full ? title : <Link href={`/alert/${a.id}`}>{title}</Link>}
      </Heading>

      <p className={`pubdate${ageDays > 30 ? ' old' : ''}`} suppressHydrationWarning>
        {date} · {ago}
      </p>

      {image && (
        <>
          {hasValue(a.brand_name) && <p className="brand">{a.brand_name}</p>}
          {hasValue(a.product_ref) && <p className="ref"><span>{a.subcategory_el === 'Σεισμοί' ? (en ? 'Earthquake details' : 'Στοιχεία σεισμού') : t('productInfo')}</span>{a.subcategory_el === 'Σεισμοί' ? quakeRef(a, en) : a.product_ref}</p>}
        </>
      )}

      {full && <p className="abstract">{abstract}</p>}

      {full && a.origin_country_el && (
        <p className="origin"><b>{t('origin')}:</b> {a.origin_country_el}</p>
      )}

      <div className="actions">
        {!full && <Link href={`/alert/${a.id}`} className="btn">{t('details')}</Link>}
        {a.domain_type !== 'water' || a.subcategory_el !== 'Παραλίες' ? <WhatToDo alert={a} /> : null}
        <ShareButtons id={a.id} title={title} compact={!full} />
      </div>

      {full && <AlertExtras alert={a} />}

      {full ? (
        <footer className="source">
        <p><b>{t('source')}:</b> {a.source_agency}</p>
        <p>{t('refCode')}: {a.reference_code}</p>
        <p>{t('published')}: {date}</p>
        {source && <a href={source} target="_blank" rel="noopener noreferrer">{t('openSource')}</a>}
      </footer>
      ) : (
        <details className="more-info">
          <summary>{en ? 'More' : 'Περισσότερα'}</summary>
          <p className="abstract">{abstract}</p>
      <footer className="source">
        <p><b>{t('source')}:</b> {a.source_agency}</p>
        <p>{t('refCode')}: {a.reference_code}</p>
        <p>{t('published')}: {date}</p>
        {source && <a href={source} target="_blank" rel="noopener noreferrer">{t('openSource')}</a>}
      </footer>
        </details>
      )}
    </article>
  );
}
