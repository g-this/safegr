'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLang } from './LangProvider';
import type { Key } from '@/lib/i18n';

const svg = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

const Globe = () => (<svg {...svg}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" /></svg>);
const Moon = () => (<svg {...svg}><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z" /></svg>);
const Sun = () => (<svg {...svg}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" /></svg>);

const NAV: { id: string; href: string; icon: string; label: Key }[] = [
  { id: 'high', href: '/high', icon: '🚨', label: 'tabHigh' },
  { id: 'product', href: '/', icon: '🛒', label: 'tabProducts' },
  { id: 'health', href: '/?tab=health', icon: '💊', label: 'tabHealth' },
  { id: 'water', href: '/?tab=water', icon: '💧', label: 'tabWater' },
  { id: 'cyber', href: '/?tab=cyber', icon: '🔐', label: 'tabCyber' },
];

const BOTTOM: { href: string; icon: string; el: string; en: string }[] = [
  { href: '/allergens', icon: '🥜', el: 'Αλλεργίες', en: 'Allergies' },
  { href: '/weekly', icon: '📅', el: 'Εβδομάδα', en: 'Weekly' },
  { href: '/guide', icon: '📖', el: 'Οδηγός', en: 'Guide' },
  { href: '/sources', icon: 'ℹ️', el: 'Πληροφορίες', en: 'Info' },
];

function OfflineBar() {
  const { lang } = useLang();
  const [off, setOff] = useState(false);
  useEffect(() => {
    const u = () => setOff(!navigator.onLine);
    u();
    window.addEventListener('online', u);
    window.addEventListener('offline', u);
    return () => { window.removeEventListener('online', u); window.removeEventListener('offline', u); };
  }, []);
  if (!off) return null;
  return (
    <p className="offline-bar" role="status">
      {lang === 'en' ? 'You are offline. Showing saved pages, which may not be the latest.' : 'Είσαι εκτός σύνδεσης. Βλέπεις αποθηκευμένες σελίδες που μπορεί να μην είναι οι πιο πρόσφατες.'}
    </p>
  );
}

function TopNav() {
  const { t } = useLang();
  const path = usePathname();
  const tab = useSearchParams()?.get('tab') ?? 'product';
  const active = path === '/high' ? 'high' : path === '/' ? (tab === 'import' ? 'product' : tab) : '';
  return (
    <nav className="nav-bar" aria-label="Main">
      <div className="nav">
        {NAV.map((n) => (
          <Link key={n.id} href={n.href} aria-current={active === n.id ? 'page' : undefined}>
            <span aria-hidden="true">{n.icon}</span>
            <span>{t(n.label)}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

function BottomNav() {
  const { lang } = useLang();
  const en = lang === 'en';
  const path = usePathname();
  return (
    <nav className="bottom-nav" aria-label={en ? 'More' : 'Περισσότερα'}>
      <div className="bottom-row">
        {BOTTOM.map((b) => (
          <Link key={b.href} href={b.href} aria-current={path === b.href ? 'page' : undefined}>
            <span aria-hidden="true">{b.icon}</span>
            <span>{en ? b.en : b.el}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

export default function SiteHeader() {
  const { lang, setLang, t } = useLang();
  const en = lang === 'en';
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
  };
  const themeLabel = theme === 'dark' ? (en ? 'Light theme' : 'Φωτεινό θέμα') : (en ? 'Dark theme' : 'Σκοτεινό θέμα');

  return (
    <>
      <header className="site-header">
        <div className="wrap header-row">
          <Link href="/" className="brand-link" aria-label="asfales.gr">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="" width={48} height={48} />
            <span className="brand-text">
              <span className="brand-name">asfales<span>.gr</span></span>
              <span className="brand-tag">{t('tagline')}</span>
            </span>
          </Link>
          <div className="header-tools">
            <button type="button" className="icon-btn" onClick={toggleTheme} aria-label={themeLabel} title={themeLabel}>
              {theme === 'dark' ? <Sun /> : <Moon />}
            </button>
            <button type="button" className="icon-btn" onClick={() => setLang(en ? 'el' : 'en')} aria-label={en ? 'Αλλαγή σε Ελληνικά' : 'Switch to English'} title={en ? 'Ελληνικά' : 'English'}>
              <Globe /><span className="icon-lbl">{en ? 'EN' : 'EL'}</span>
            </button>
          </div>
        </div>
      </header>
      <Suspense fallback={null}>
        <TopNav />
      </Suspense>
      <OfflineBar />
      <BottomNav />
    </>
  );
}
