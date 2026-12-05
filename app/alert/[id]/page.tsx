import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AlertCard from '@/components/AlertCard';
import T from '@/components/T';
import { getAlertById } from '@/lib/db';
import { SITE_URL } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const a = await getAlertById(id);
  if (!a) return { title: 'Η ειδοποίηση δεν βρέθηκε' };

  const url = `${SITE_URL}/alert/${a.id}`;
  // Facebook does not render SVG: /public/og-default.png (1200x630) is required for alerts without an official image.
  const image = new URL(a.image_url || '/og-default.png', SITE_URL).toString();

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

  return (
    <main className="wrap">
      <p><Link href="/" className="back"><T k="back" /></Link></p>
      <AlertCard alert={a} full />
    </main>
  );
}
