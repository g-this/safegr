'use client';
import { useState } from 'react';
import { useLang } from './LangProvider';
import { SITE_URL } from '@/lib/i18n';

export default function ShareButtons({ id, title, compact = false }: { id: string; title: string; compact?: boolean }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  const url = `${SITE_URL}/alert/${id}`;
  const enc = encodeURIComponent;

  const shareOther = async () => {
    if (navigator.share) {
      try { await navigator.share({ title, url }); } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="share" role="group" aria-label={t('share')}>
      <a className="btn btn-fb" target="_blank" rel="noopener noreferrer"
        href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`}>Facebook</a>
      {!compact && (
        <>
          <a className="btn btn-wa" target="_blank" rel="noopener noreferrer"
            href={`https://wa.me/?text=${enc(`${title} ${url}`)}`}>WhatsApp</a>
          <a className="btn btn-vb" href={`viber://forward?text=${enc(`${title} ${url}`)}`}>Viber</a>
        </>
      )}
      <button type="button" className="btn btn-ghost" onClick={shareOther}>
        {copied ? t('copied') : t('share')}
      </button>
    </div>
  );
}
