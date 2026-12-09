import type { Metadata } from 'next';
import Link from 'next/link';
import { NOMOI, nomosSlug } from '@/lib/nomoi';

export const metadata: Metadata = {
  title: 'Ειδοποιήσεις ασφάλειας ανά περιοχή',
  description: 'Ανακλήσεις προϊόντων και ειδοποιήσεις για την ποιότητα του νερού για κάθε Περιφερειακή Ενότητα της Ελλάδας, με παραπομπή στις επίσημες πηγές.',
  alternates: { canonical: '/perioxi' },
};

export default function RegionsPage() {
  return (
    <main className="wrap">
      <p><Link href="/" className="back">←</Link></p>
      <h1>Ειδοποιήσεις ασφάλειας ανά περιοχή</h1>
      <p>Διάλεξε Περιφερειακή Ενότητα για να δεις τις πρόσφατες ειδοποιήσεις νερού και τις τοπικές ανακλήσεις.</p>
      <ul className="region-list" style={{ listStyle: 'none', padding: 0, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {NOMOI.map((n) => (
          <li key={n.el}>
            <Link className="btn" href={`/perioxi/${nomosSlug(n)}`}>{n.el}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
