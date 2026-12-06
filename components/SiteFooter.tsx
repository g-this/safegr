'use client';
import Link from 'next/link';
import { useLang } from './LangProvider';

export default function SiteFooter() {
  const { t } = useLang();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <p>{t('footer')}</p>
        <p><Link href="/privacy-terms">{t('privacy')}</Link></p>
        <p>
          <Link href="/guide">Οδηγός / Guide</Link> · <Link href="/stats">Στατιστικά / Stats</Link> · <Link href="/status">Πηγές / Sources</Link> · <a href="/api/alerts">API</a>
        </p>
        <p className="copyright">{t('copyright')}</p>
      </div>
    </footer>
  );
}
