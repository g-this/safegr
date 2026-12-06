import type { Metadata } from 'next';
import Link from 'next/link';
import AlertCard from '@/components/AlertCard';
import { getHighAlerts } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Σοβαρές ειδοποιήσεις',
  description: 'Ανακλήσεις και ειδοποιήσεις με κίνδυνο για την υγεία (βαθμός 4 και 5) των τελευταίων 30 ημερών.',
  alternates: { canonical: '/high' },
};

export default async function HighPage() {
  const alerts = await getHighAlerts(40);
  return (
    <main className="wrap">
      <h1 className="page-title">🚨 Σοβαρές ειδοποιήσεις / Serious alerts</h1>
      <p className="hint">Προϊόντα, εισαγόμενα, φάρμακα και νερό με βαθμό 4 ή 5, τελευταίες 30 ημέρες. <Link href="/sources#levels">Τι σημαίνουν οι βαθμοί;</Link></p>
      {alerts.length === 0 ? (
        <p className="empty">Δεν υπάρχουν σοβαρές ειδοποιήσεις τις τελευταίες 30 ημέρες στις πηγές που παρακολουθούμε.</p>
      ) : (
        <ul className="list">{alerts.map((a) => <li key={a.id}><AlertCard alert={a} /></li>)}</ul>
      )}
    </main>
  );
}
