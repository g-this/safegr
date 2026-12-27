'use client';
import Link from 'next/link';
import { useLang } from './LangProvider';

export default function SiteFooter() {
  const { t, lang } = useLang();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <p>{t('footer')}</p>
        <p><Link href="/privacy-terms">{t('privacy')}</Link> · <Link href="/perioxi">{t('regions')}</Link> · <Link href="/widget">Widget</Link> · <Link href="/odigoi">Οδηγοί</Link></p>
        <p>
          <a href="/api/alerts">API</a> · <a href="/feed.xml">RSS</a>
        </p>
        <p>{lang === 'en' ? 'Created by ' : 'Δημιουργήθηκε από το '}<a href="https://argolix.gr" target="_blank" rel="noopener">argolix.gr</a></p>
        <p className="copyright">{t('copyright')}</p>
      </div>
    </footer>
  );
}
