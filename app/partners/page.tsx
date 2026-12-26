import type { Metadata } from 'next';
import Link from 'next/link';
import { activeBusinesses } from '@/lib/analytics';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Συνεργάτες', description: 'Επιχειρήσεις που συνεργάζονται με το asfales.gr.', alternates: { canonical: '/partners' } };

export default async function Partners() {
  const list = await activeBusinesses().catch(() => []);
  return (
    <main className="wrap">
      <p><Link href="/" className="back">←</Link></p>
      <h1>Συνεργάτες</h1>
      <p>Επιχειρήσεις που συνεργάζονται με το asfales.gr. Οι προβεβλημένες θέσεις σημειώνονται ως «Χορηγούμενο». Το περιεχόμενο των ανακλήσεων δεν επηρεάζεται από αυτές.</p>
      {list.length === 0 ? <p>Δεν υπάρχουν ακόμα συνεργάτες.</p> : (
        <ul className="list">
          {list.map((b) => (
            <li key={b.id}>
              <strong>{b.name}</strong>{b.featured ? ' · Χορηγούμενο' : ''}
              <br /><small>{[b.category, b.area].filter(Boolean).join(' · ')}</small>
              {b.description ? <p>{b.description}</p> : null}
              <p>
                {b.url && <a href={`/go/${b.id}?k=web`} rel="sponsored nofollow noopener" target="_blank">Ιστότοπος</a>}
                {b.phone && <> · <a href={`/go/${b.id}?k=tel`} rel="nofollow">Κλήση</a></>}
                {b.map_url && <> · <a href={`/go/${b.id}?k=map`} rel="nofollow noopener" target="_blank">Χάρτης</a></>}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
