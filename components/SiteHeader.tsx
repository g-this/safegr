'use client';
import Link from 'next/link';
import { useLang } from './LangProvider';

export default function SiteHeader() {
  const { lang, setLang, t } = useLang();
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link href="/" className="logo-link" aria-label="asfales.gr">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="asfales.gr" height={40} />
        </Link>
        <div className="lang-switch" role="group" aria-label="Language / Γλώσσα">
          <button type="button" aria-pressed={lang === 'el'} onClick={() => setLang('el')}>EL</button>
          <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
        </div>
      </div>
      <p className="wrap tagline">{t('tagline')}</p>
    </header>
  );
}
