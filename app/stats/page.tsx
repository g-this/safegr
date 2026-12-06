import type { Metadata } from 'next';
import Link from 'next/link';
import { getStats } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Στατιστικά ανακλήσεων',
  description: 'Πόσες ανακλήσεις και ειδοποιήσεις έχουν καταγραφεί ανά μήνα, κατηγορία και πηγή.',
};

export default async function StatsPage() {
  const s = await getStats();
  const max = Math.max(1, ...s.byMonth.map((m) => m.n));
  return (
    <main className="wrap">
      <p><Link href="/" className="back">←</Link></p>
      <h1>Στατιστικά / Statistics</h1>
      <p>Σύνολο καταγραφών: <strong>{s.total}</strong> · τελευταίες 30 ημέρες: <strong>{s.last30}</strong></p>

      <h2>Ανά μήνα (12 μήνες)</h2>
      <ul className="list">
        {s.byMonth.map((m) => (
          <li key={m.month}>
            <span>{m.month}: <strong>{m.n}</strong></span>
            <div style={{ background: '#0F2942', height: 8, borderRadius: 4, width: `${Math.round((m.n / max) * 100)}%` }} aria-hidden="true" />
          </li>
        ))}
      </ul>

      <h2>Ανά κατηγορία</h2>
      <ul>
        {s.byCategory.map((c) => <li key={c.el}>{c.el} / {c.en}: <strong>{c.n}</strong></li>)}
      </ul>

      <h2>Ανά πηγή</h2>
      <ul>
        {s.bySource.map((c) => <li key={c.source}>{c.source}: <strong>{c.n}</strong></li>)}
      </ul>
      <p>Οι αριθμοί αφορούν μόνο ό,τι έχει συλλεχθεί από το asfales.gr και όχι το σύνολο των ανακλήσεων στην Ελλάδα.</p>
    </main>
  );
}
