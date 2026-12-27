import type { Metadata } from 'next';
import Link from 'next/link';
import AlertCard from '@/components/AlertCard';
import { getAlertsByBrand, getAlertsByOrigin, getBrandStats, getOriginStats } from '@/lib/db';

export const dynamic = 'force-dynamic';
type SP = Record<string, string | string[] | undefined>;
const one = (sp: SP, k: string) => { const v = sp[k]; return (Array.isArray(v) ? v[0] : v) ?? ''; };

export const metadata: Metadata = {
  title: 'Ανακλήσεις ανά μάρκα, εταιρεία και χώρα προέλευσης',
  description: 'Ποιες μάρκες και εταιρείες έχουν τις περισσότερες ανακλήσεις τους τελευταίους 12 μήνες και τι έχει ανακληθεί ανά χώρα προέλευσης.',
  alternates: { canonical: '/marka' },
};

export default async function BrandsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const brand = one(sp, 'b').slice(0, 120);
  const country = one(sp, 'c').slice(0, 80);

  if (brand || country) {
    const alerts = brand ? await getAlertsByBrand(brand) : await getAlertsByOrigin(country);
    return (
      <main className="wrap">
        <p><Link href="/marka" className="back">← Μάρκες και χώρες</Link></p>
        <h1>{brand ? `Ανακλήσεις: ${brand}` : `Χώρα προέλευσης: ${country}`}</h1>
        {alerts.length === 0 ? (
          <p className="empty">Δεν βρέθηκαν ανακλήσεις.</p>
        ) : (
          <ul className="list">{alerts.map((a) => <li key={a.id}><AlertCard alert={a} /></li>)}</ul>
        )}
        <p><small>Μία ανάκληση αφορά συνήθως συγκεκριμένη παρτίδα. Δες την ανακοίνωση για το ποια προϊόντα επηρεάζονται.</small></p>
      </main>
    );
  }

  const [brands, origins] = await Promise.all([getBrandStats(), getOriginStats()]);
  return (
    <main className="wrap">
      <p><Link href="/" className="back">←</Link></p>
      <h1>Ανακλήσεις ανά μάρκα και χώρα</h1>
      <p>Τελευταίοι 12 μήνες, μόνο ό,τι έχει καταγραφεί στο asfales.gr. Ο αριθμός δεν δείχνει από μόνος του πόσο «καλή» ή «κακή» είναι μια εταιρεία: εξαρτάται και από το μέγεθός της.</p>

      <h2>Μάρκες / εταιρείες</h2>
      {brands.length === 0 ? <p className="empty">Δεν υπάρχουν δεδομένα.</p> : (
        <ul className="plain-list">
          {brands.map((b) => (
            <li key={b.name}><Link href={`/marka?b=${encodeURIComponent(b.name)}`}>{b.name}</Link> · {b.n}</li>
          ))}
        </ul>
      )}

      <h2>Χώρα προέλευσης</h2>
      {origins.length === 0 ? <p className="empty">Δεν υπάρχουν δεδομένα.</p> : (
        <ul className="plain-list">
          {origins.map((o) => (
            <li key={o.name}><Link href={`/marka?c=${encodeURIComponent(o.name)}`}>{o.name}</Link> · {o.n}</li>
          ))}
        </ul>
      )}
    </main>
  );
}
