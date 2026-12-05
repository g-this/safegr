'use client';
import { useLang } from './LangProvider';
import { iconFor } from '@/lib/nomoi';
import type { Alert } from '@/lib/db';

/** Branded Safety Card: used when no official authority image exists. Never uses retail photos or AI mockups. */
export default function FallbackProductCard({ alert: a }: { alert: Alert }) {
  const { t } = useLang();
  return (
    <div className="fallback">
      <div className="fb-head">
        <span className="fb-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" width={28} height={28} />
          asfales<span>.gr</span>
        </span>
        <span className="fb-icon" aria-hidden="true">{iconFor(a.category_el, a.domain_type)}</span>
      </div>
      <p className="fb-brand">{a.brand_name}</p>
      <p className="fb-ref"><span>{t('productInfo')}</span>{a.product_ref}</p>
    </div>
  );
}
