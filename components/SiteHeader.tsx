'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLang } from './LangProvider';
import type { Key } from '@/lib/i18n';

const svg = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

const Globe = () => (<svg {...svg}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" /></svg>);
const Moon = () => (<svg {...svg}><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z" /></svg>);
const Book = () => (<svg {...svg}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M9 7h6M9 11h6" /></svg>);
const Sun = () => (<svg {...svg}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" /></svg>);

const PIX: Record<string, string[]> = {
  product: ['........', '.#......', '.#######', '.#.#.#.#', '.#######', '..#####.', '..#...#.', '.##..##.'],
  health: ['..####..', '.######.', '##....##', '#.####.#', '#.####.#', '##....##', '.######.', '..####..'],
  water: ['...##...', '...##...', '..####..', '.######.', '########', '########', '.######.', '..####..'],
  cyber: ['..####..', '.#....#.', '.#....#.', '########', '###..###', '###..###', '########', '########'],
  hazard: ['...##...', '..####..', '..#..#..', '.##..##.', '.##..##.', '########', '########', '........'],
  '72': ['..####..', '.######.', '.#....#.', '########', '##.##.##', '########', '########', '.######.'],
};
function Pix({ id }: { id: string }) {
  const rows = PIX[id] ?? [];
  return (
    <svg width="26" height="26" viewBox="0 0 8 8" shapeRendering="crispEdges" fill="currentColor" aria-hidden="true">
      {rows.flatMap((r, y) => [...r].map((c, x) => (c === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null)))}
    </svg>
  );
}

const NAV: { id: string; href: string; icon: string; label: Key }[] = [
  { id: 'product', href: '/', icon: '🛒', label: 'tabProducts' },
  { id: 'health', href: '/?tab=health', icon: '💊', label: 'tabHealth' },
  { id: 'water', href: '/?tab=water', icon: '💧', label: 'tabWater' },
  { id: 'cyber', href: '/?tab=cyber', icon: '🔐', label: 'tabCyber' },
  { id: 'hazard', href: '/?tab=hazard', icon: '🚨', label: 'tabHazard' },
  { id: '72', href: '/72-ores', icon: '🎒', label: 'tab72' },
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
  const active = path === '/' ? (tab === 'import' ? 'product' : tab) : path.startsWith('/72-ores') ? '72' : '';
  return (
    <nav className="nav-bar" aria-label="Main">
      <div className="nav">
        {NAV.map((n) => (
          <Link key={n.id} href={n.href} aria-current={active === n.id ? 'page' : undefined}>
            <span aria-hidden="true"><Pix id={n.id} /></span>
            <span>{t(n.label)}</span>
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
            <Link href="/guide" className="icon-btn" aria-label={en ? 'Guide and information' : 'Οδηγός και πληροφορίες'} title={en ? 'Guide and info' : 'Οδηγός και πληροφορίες'}>
              <Book /><span className="icon-lbl">{en ? 'Guide' : 'Οδηγός'}</span>
            </Link>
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
    </>
  );
}
