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
          <Link href="/sources">Πηγές & βαθμοί / Sources</Link> · <Link href="/allergens">Αλλεργίες / Allergies</Link> · <Link href="/weekly">Εβδομάδα / Weekly</Link> · <Link href="/guide">Οδηγός / Guide</Link> · <Link href="/check">Έλεγχος κωδικού / Barcode</Link> · <Link href="/stats">Στατιστικά / Stats</Link> · <Link href="/status">Κατάσταση / Status</Link> · <a href="/api/alerts">API</a> · <a href="/feed.xml">RSS</a>
        </p>
        <p className="copyright">{t('copyright')}</p>
      </div>
    </footer>
  );
}
