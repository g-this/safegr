import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PrintButton from '@/components/PrintButton';
import { GUIDES, GUIDE_NOTE, guideBySlug } from '@/lib/guides';
import PixelIcon, { PixText } from '@/components/PixelIcon';

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const g = guideBySlug(slug);
  if (!g) return { title: 'Ο οδηγός δεν βρέθηκε' };
  return { title: g.title, description: g.lead, alternates: { canonical: `/odigoi/${g.slug}` } };
}

export default async function GuidePage({ params }: Params) {
  const { slug } = await params;
  const g = guideBySlug(slug);
  if (!g) notFound();
  return (
    <main className="wrap">
      <p className="no-print"><Link href="/odigoi" className="back">← Οδηγοί</Link></p>
      <h1><PixelIcon emoji={g.icon} size="1em" /> {g.title}</h1>
      <p>{g.lead}</p>
      {g.sections.map((s) => (
        <section key={s.h}>
          <h2>{s.h}</h2>
          {s.ordered ? (
            <ol className="plain-list">{s.items.map((i) => <li key={i}>{i}</li>)}</ol>
          ) : (
            <ul className="plain-list">{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
          )}
          {s.links && (
            <ul className="plain-list">
              {s.links.map(([label, url]) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a></li>)}
            </ul>
          )}
        </section>
      ))}
      <p className="no-print"><PrintButton /></p>
      <p><small>{g.note ?? GUIDE_NOTE}</small></p>
    </main>
  );
}
