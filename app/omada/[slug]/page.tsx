import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AlertCard from '@/components/AlertCard';
import { getAlerts, type Alert } from '@/lib/db';

export const dynamic = 'force-dynamic';
type Params = { params: Promise<{ slug: string }> };

type Group = { title: string; lead: string; subs: string[]; words: string[] };
const GROUPS: Record<string, Group> = {
  moro: {
    title: 'Ανακλήσεις για μωρά και παιδιά',
    lead: 'Βρεφικές τροφές, παιδικά και παιχνίδια. Έλεγξε και παρτίδα και ημερομηνία λήξης.',
    subs: ['Βρεφικές Τροφές', 'Παιδικά & Παιχνίδια'],
    words: ['βρεφικ', 'μωρ', 'παιδικ'],
  },
  katoikidia: {
    title: 'Ανακλήσεις για κατοικίδια',
    lead: 'Κτηνιατρικά φάρμακα και τροφές ή αξεσουάρ για σκύλους και γάτες.',
    subs: ['Κτηνιατρικά Φάρμακα'],
    words: ['σκύλ', 'γάτ', 'κατοικίδι', 'pet food'],
  },
};

export function generateStaticParams() { return Object.keys(GROUPS).map((slug) => ({ slug })); }
export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const g = GROUPS[slug];
  return g ? { title: g.title, description: g.lead, alternates: { canonical: `/omada/${slug}` } } : { title: 'Δεν βρέθηκε' };
}

export default async function GroupPage({ params }: Params) {
  const { slug } = await params;
  const g = GROUPS[slug];
  if (!g) notFound();

  const lists = await Promise.all([
    ...g.subs.flatMap((s) => [getAlerts({ tab: 'product', subcategory: s, limit: 30 }), getAlerts({ tab: 'import', subcategory: s, limit: 30 })]),
    ...g.words.map((w) => getAlerts({ tab: 'product', q: w, limit: 20 })),
    ...g.words.map((w) => getAlerts({ tab: 'import', q: w, limit: 20 })),
  ]);
  const seen = new Set<string>();
  const alerts: Alert[] = lists
    .flatMap((l) => l.alerts)
    .filter((a) => !seen.has(a.id) && seen.add(a.id))
    .sort((a, b) => b.published_at.localeCompare(a.published_at))
    .slice(0, 40);

  return (
    <main className="wrap">
      <p><Link href="/odigoi" className="back">←</Link></p>
      <h1>{g.title}</h1>
      <p>{g.lead}</p>
      {alerts.length === 0 ? (
        <p className="empty">Δεν υπάρχουν καταγεγραμμένες ανακλήσεις αυτή τη στιγμή.</p>
      ) : (
        <ul className="list">{alerts.map((a) => <li key={a.id}><AlertCard alert={a} /></li>)}</ul>
      )}
    </main>
  );
}
