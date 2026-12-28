import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AdSlot from '@/components/AdSlot';
import AlertCard from '@/components/AlertCard';
import T from '@/components/T';
import { pickAd } from '@/lib/ads';
import { getAlertById, isReviewed } from '@/lib/db';
import { SITE_URL } from '@/lib/i18n';
import { CYBER_CATEGORY, HEALTH_CATEGORY } from '@/lib/nomoi';
import { safeUrl } from '@/lib/safe';
import PixelIcon from '@/components/PixelIcon';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const a = await getAlertById(id);
  if (!a) return { title: 'Η ειδοποίηση δεν βρέθηκε' };

  const url = `${SITE_URL}/alert/${a.id}`;
  // Facebook does not render SVG: /public/og-default.png (1200x630) is the fallback for alerts without an official image.
  const image = safeUrl(a.image_url) ?? `${SITE_URL}/og-default.png`;

  return {
    title: a.title_el,
    description: a.abstract_el,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      siteName: 'asfales.gr',
      locale: 'el_GR',
      alternateLocale: ['en_US'],
      title: a.title_el,
      description: a.abstract_el,
      publishedTime: a.published_at,
      images: [{ url: image, alt: a.title_el }],
    },
    twitter: { card: 'summary_large_image', title: a.title_el, description: a.abstract_el, images: [image] },
  };
}

export default async function AlertPage({ params }: Params) {
  const { id } = await params;
  const a = await getAlertById(id);
  if (!a) notFound();
  const reviewed = await isReviewed(a.id);

  const tab = a.domain_type === 'hazard' ? 'hazard' : a.domain_type === 'water' ? 'water' : a.category_el === HEALTH_CATEGORY ? 'health' : a.category_el === CYBER_CATEGORY ? 'cyber' : a.is_import_watchlist ? 'import' : 'product';

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: a.title_el.slice(0, 110),
    description: a.abstract_el,
    datePublished: a.published_at,
    inLanguage: 'el',
    mainEntityOfPage: `${SITE_URL}/alert/${a.id}`,
    publisher: { '@type': 'Organization', name: 'asfales.gr', url: SITE_URL },
    ...(safeUrl(a.image_url) ? { image: [safeUrl(a.image_url)] } : {}),
  }).replace(/</g, '\\u003c');

  return (
    <main className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <p><Link href="/" className="back"><T k="back" /></Link></p>
      <AlertCard alert={a} full />
      {reviewed && <p className="extra-note"><PixelIcon emoji="✔" size="1em" /> Ελέγχθηκε από άνθρωπο έναντι της επίσημης πηγής / Checked by a person against the official source</p>}
      <AdSlot ad={pickAd('bottom', tab, a.nomos_el)} />
    </main>
  );
}
