'use client';
import { useLang } from './LangProvider';
import { safeUrl } from '@/lib/safe';
import type { Ad } from '@/lib/ads';

/** Clearly labelled sponsor/affiliate slot. No scripts, no cookies, no tracking: just a link. */
export default function AdSlot({ ad }: { ad: Ad | null }) {
  const { lang, t } = useLang();
  const href = ad ? safeUrl(ad.url) : null;
  if (!ad || !href) return null;
  const image = ad.image ? (ad.image.startsWith('/') ? ad.image : safeUrl(ad.image)) : null;

  return (
    <aside className="ad" aria-label={t('adLabel')}>
      <p className="ad-label">{t('adLabel')} · {ad.advertiser}</p>
      <a className="ad-body" href={href} target="_blank" rel="sponsored noopener noreferrer">
        {image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={image} alt="" loading="lazy" />}
        <span className="ad-text">
          <strong>{ad.title[lang]}</strong>
          <span>{ad.text[lang]}</span>
        </span>
        <span className="btn">{ad.cta[lang]}</span>
      </a>
    </aside>
  );
}
