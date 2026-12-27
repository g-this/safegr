import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AlertCard from '@/components/AlertCard';
import { getAlertsByNomos, getRegionSummary } from '@/lib/db';
import { findNomosBySlug } from '@/lib/nomoi';

export const dynamic = 'force-dynamic';
type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const n = findNomosBySlug(slug);
  if (!n) return { title: 'Η περιοχή δεν βρέθηκε' };
  const alerts = await getAlertsByNomos(n.el, 1);
  return {
    title: `Ειδοποιήσεις ασφάλειας και νερού, Π.Ε. ${n.el}`,
    description: `Πρόσφατες ειδοποιήσεις για την ποιότητα του νερού και τοπικές ανακλήσεις στην Π.Ε. ${n.el}, με παραπομπή στις επίσημες πηγές.`,
    alternates: { canonical: `/perioxi/${slug}` },
    robots: { index: alerts.length > 0, follow: true }, // empty pages stay out of Google
  };
}

export default async function RegionPage({ params }: Params) {
  const { slug } = await params;
  const n = findNomosBySlug(slug);
  if (!n) notFound();
  const [alerts, sum] = await Promise.all([getAlertsByNomos(n.el, 30), getRegionSummary(n.el)]);

  return (
    <main className="wrap">
      <p><Link href="/perioxi" className="back">←</Link></p>
      <h1>Ειδοποιήσεις ασφάλειας · Π.Ε. {n.el}</h1>
      <p>Πρόσφατες ειδοποιήσεις για την ποιότητα του νερού και τοπικές ανακλήσεις. Κάθε ειδοποίηση παραπέμπει στην επίσημη ανακοίνωση. Για πανελλαδικές ανακλήσεις δες την <Link href="/">αρχική σελίδα</Link>.</p>
      {sum.total > 0 && (
        <p className="extra-box">
          <b>Σύνοψη:</b> {sum.last30} ειδοποιήσεις τις τελευταίες 30 ημέρες, {sum.total} συνολικά
          {sum.byCategory.length > 0 && <> ({sum.byCategory.slice(0, 4).map((c) => `${c.el}: ${c.n}`).join(' · ')})</>}.{' '}
          <Link href="/sygkrisi">Σύγκριση με άλλη περιοχή</Link>
        </p>
      )}
      {alerts.length === 0 ? (
        <p className="empty">Δεν υπάρχουν καταγεγραμμένες ειδοποιήσεις για αυτή την περιοχή αυτή τη στιγμή.</p>
      ) : (
        <ul className="list">
          {alerts.map((a) => <li key={a.id}><AlertCard alert={a} /></li>)}
        </ul>
      )}
    </main>
  );
}
