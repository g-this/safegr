'use client';
import { useLang } from './LangProvider';
import PixelIcon from './PixelIcon';
import { CYBER_CATEGORY, iconFor } from '@/lib/nomoi';
import { hasValue, quakeRef } from '@/lib/safe';
import type { Alert } from '@/lib/db';

/** Branded Safety Card: used when no official authority image exists. Never uses retail photos or AI mockups. */
export default function FallbackProductCard({ alert: a }: { alert: Alert }) {
  const { t, lang } = useLang();
  const cyber = a.category_el === CYBER_CATEGORY;
  const quake = a.subcategory_el === 'Σεισμοί';
  return (
    <div className="fallback">
      <div className="fb-head">
        <span className="fb-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" width={28} height={28} />
          asfales<span>.gr</span>
        </span>
        <span className="fb-icon" aria-hidden="true"><PixelIcon emoji={iconFor(a.category_el, a.domain_type)} size={40} /></span>
      </div>
      {hasValue(a.brand_name) && <p className="fb-brand">{a.brand_name}</p>}
      {hasValue(a.product_ref) && <p className="fb-ref"><span>{cyber ? (lang === 'en' ? 'Affected' : 'Επηρεάζει') : quake ? (lang === 'en' ? 'Earthquake details' : 'Στοιχεία σεισμού') : t('productInfo')}</span>{quake ? quakeRef(a, lang === 'en') : a.product_ref}</p>}
    </div>
  );
}
