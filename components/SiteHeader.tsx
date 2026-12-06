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
const Scan = () => (<svg {...svg}><path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2M8 8v8M12 8v8M16 8v8" /></svg>);
const Info = () => (<svg {...svg}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>);

const NAV: { id: string; href: string; icon: string; label: Key }[] = [
  { id: 'high', href: '/high', icon: '🚨', label: 'tabHigh' },
  { id: 'product', href: '/', icon: '🛒', label: 'tabProducts' },
  { id: 'import', href: '/?tab=import', icon: '🌍', label: 'tabImports' },
  { id: 'health', href: '/?tab=health', icon: '💊', label: 'tabHealth' },
  { id: 'water', href: '/?tab=water', icon: '💧', label: 'tabWater' },
];

function NavTabs() {
  const { t } = useLang();
  const path = usePathname();
  const tab = useSearchParams()?.get('tab') ?? 'product';
  const active = path === '/high' ? 'high' : path === '/' ? tab : '';
  return (
    <nav className="nav-bar" aria-label="Main">
      <div className="wrap nav">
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

export default function SiteHeader() {
  const { lang, setLang } = useLang();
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

  return (
    <>
      <header className="site-header">
        <div className="wrap header-row">
          <Link href="/" className="logo-link" aria-label="asfales.gr">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="asfales.gr" height={40} />
          </Link>
          <div className="header-tools">
            <Link href="/check" className="icon-btn" aria-label={en ? 'Check a barcode' : 'Έλεγχος γραμμωτού κώδικα'} title={en ? 'Check a barcode' : 'Έλεγχος γραμμωτού κώδικα'}><Scan /></Link>
            <Link href="/sources" className="icon-btn" aria-label={en ? 'Sources and severity levels' : 'Πηγές και βαθμοί σοβαρότητας'} title={en ? 'Sources and severity levels' : 'Πηγές και βαθμοί σοβαρότητας'}><Info /></Link>
            <button type="button" className="icon-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? (en ? 'Light theme' : 'Φωτεινό θέμα') : (en ? 'Dark theme' : 'Σκοτεινό θέμα')} title={theme === 'dark' ? (en ? 'Light theme' : 'Φωτεινό θέμα') : (en ? 'Dark theme' : 'Σκοτεινό θέμα')}>
              {theme === 'dark' ? <Sun /> : <Moon />}
            </button>
            <button type="button" className="icon-btn" onClick={() => setLang(en ? 'el' : 'en')} aria-label={en ? 'Αλλαγή σε Ελληνικά' : 'Switch to English'} title={en ? 'Ελληνικά' : 'English'}>
              <Globe /><span className="icon-lbl">{en ? 'EN' : 'EL'}</span>
            </button>
          </div>
        </div>
      </header>
      <Suspense fallback={null}>
        <NavTabs />
      </Suspense>
    </>
  );
}
