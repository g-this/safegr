import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Manrope } from 'next/font/google';
import './globals.css';
import { LangProvider } from '@/components/LangProvider';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { SITE_URL } from '@/lib/i18n';
import Track from '@/components/Track';
import ScrollFx from '@/components/ScrollFx';
import { Suspense } from 'react';
import { CF_BEACON_TOKEN } from '@/lib/config';

const pix = JetBrains_Mono({ subsets: ['latin', 'greek'], weight: ['700', '800'], variable: '--font-pix', display: 'swap' });
const mono = Manrope({ subsets: ['latin', 'greek'], weight: ['500', '700', '800'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'asfales.gr | Ανακλήσεις προϊόντων & ποιότητα νερού', template: '%s | asfales.gr' },
  description: 'Επίσημες ανακλήσεις τροφίμων και προϊόντων και ειδοποιήσεις για την ποιότητα του νερού, στα ελληνικά, χωρίς διαφημιστική φασαρία.',
  applicationName: 'asfales.gr',
  alternates: { types: { 'application/rss+xml': '/feed.xml' } },
  // No og:url/canonical here: pages set their own (a root canonical would be inherited by every page).
  openGraph: { type: 'website', siteName: 'asfales.gr', locale: 'el_GR', images: [{ url: '/og-default.png' }] },
  twitter: { card: 'summary_large_image' },
  appleWebApp: { capable: true, title: 'asfales.gr', statusBarStyle: 'default' },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }, { url: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = { themeColor: '#4A2FFF', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="el" className={`${mono.variable} ${pix.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "try{var t=localStorage.getItem('theme');if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t;if(sessionStorage.getItem('splash'))document.documentElement.dataset.splash='seen';else sessionStorage.setItem('splash','1');}catch(e){}",
          }}
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                { '@type': 'WebSite', name: 'asfales.gr', url: SITE_URL, inLanguage: ['el', 'en'] },
                { '@type': 'Organization', name: 'asfales.gr', url: SITE_URL, logo: `${SITE_URL}/icon-192.png` },
              ],
            }).replace(/</g, '\\u003c'),
          }}
        />
        <div className="splash" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" width={128} height={128} />
          <p className="splash-name">asfales<span>.gr</span></p>
          <p className="splash-tag">Ανακλήσεις προϊόντων &amp; ποιότητα νερού</p>
        </div>
        <ScrollFx />
        <a className="skip-link" href="#main-content">Μετάβαση στο περιεχόμενο / Skip to content</a>
        <LangProvider>
          <Suspense fallback={null}><Track /></Suspense>
          <SiteHeader />
          <div id="main-content" tabIndex={-1}>{children}</div>
          <SiteFooter />
        </LangProvider>
        <script defer src="/festive.js?v=2" />
        {CF_BEACON_TOKEN && (
          <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token: CF_BEACON_TOKEN })} />
        )}
      </body>
    </html>
  );
}
