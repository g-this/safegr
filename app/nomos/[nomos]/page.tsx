import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AlertCard from '@/components/AlertCard';
import { getAlerts } from '@/lib/db';
import { NOMOI } from '@/lib/nomoi';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ nomos: string }> };

const resolve = async (p: Params['params']) => {
  const { nomos } = await p;
  let name = nomos;
  try { name = decodeURIComponent(nomos); } catch {}
  return NOMOI.find((n) => n.el === name);
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const n = await resolve(params);
  if (!n) return { title: 'Η σελίδα δεν βρέθηκε' };
  return {
    title: `Ανακλήσεις και ποιότητα νερού: ${n.el}`,
    description: `Ανακλήσεις προϊόντων και ειδοποιήσεις για το νερό που αφορούν ${n.el}, από επίσημες πηγές.`,
    alternates: { canonical: `/nomos/${encodeURIComponent(n.el)}` },
  };
}

export default async function NomosPage({ params }: Params) {
  const n = await resolve(params);
  if (!n) notFound();
  const [products, water] = await Promise.all([
    getAlerts({ tab: 'product', nomos: n.el, limit: 10 }),
    getAlerts({ tab: 'water', nomos: n.el, limit: 10 }),
  ]);
  return (
    <main className="wrap">
      <p><Link href="/" className="back">←</Link></p>
      <h1>{n.el}: ανακλήσεις και νερό</h1>
      <p>Πρόσφατες ανακλήσεις που αφορούν την περιοχή (και πανελλαδικές) και ειδοποιήσεις ποιότητας νερού των τελευταίων 30 ημερών.</p>

      <h2>Ποιότητα νερού</h2>
      {water.alerts.length === 0 ? (
        <p className="empty">Δεν έχουμε καταγράψει πρόσφατη ειδοποίηση για το νερό. Αυτό δεν σημαίνει ότι το νερό είναι σίγουρα ασφαλές: ελέγξτε την ιστοσελίδα της ΔΕΥΑ της περιοχής σας.</p>
      ) : (
        <ul className="list">{water.alerts.map((a) => <li key={a.id}><AlertCard alert={a} /></li>)}</ul>
      )}

      <h2>Ανακλήσεις προϊόντων</h2>
      {products.alerts.length === 0 ? (
        <p className="empty">Καμία πρόσφατη ανάκληση.</p>
      ) : (
        <ul className="list">{products.alerts.map((a) => <li key={a.id}><AlertCard alert={a} /></li>)}</ul>
      )}
      <p><Link className="btn" href={`/?nomos=${encodeURIComponent(n.el)}`}>Δες όλα με φίλτρα</Link></p>
    </main>
  );
}
