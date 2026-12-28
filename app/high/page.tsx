import type { Metadata } from 'next';
import Link from 'next/link';
import AlertCard from '@/components/AlertCard';
import { getHighAlerts, getHighCyber } from '@/lib/db';
import PixelIcon, { PixText } from '@/components/PixelIcon';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Σοβαρές ειδοποιήσεις',
  description: 'Ανακλήσεις και ειδοποιήσεις με κίνδυνο για την υγεία (βαθμός 4 και 5) των τελευταίων 30 ημερών, πρώτα όσες αφορούν την Ελλάδα.',
  alternates: { canonical: '/high' },
};

export default async function HighPage() {
  const [greek, europe, cyber] = await Promise.all([getHighAlerts(false, 40), getHighAlerts(true, 20), getHighCyber(15)]);
  return (
    <main className="wrap">
      <h1 className="page-title"><PixText>🚨 Σοβαρές ειδοποιήσεις / Serious alerts</PixText></h1>
      <p className="hint">Βαθμός 4 ή 5, τελευταίες 30 ημέρες. <Link href="/sources#levels">Τι σημαίνουν οι βαθμοί;</Link></p>

      <h2 className="section-title">🇬🇷 Στην Ελλάδα</h2>
      {greek.length === 0 ? (
        <p className="empty">Δεν υπάρχουν σοβαρές ειδοποιήσεις για την Ελλάδα τις τελευταίες 30 ημέρες στις πηγές που παρακολουθούμε.</p>
      ) : (
        <ul className="list">{greek.map((a) => <li key={a.id}><AlertCard alert={a} /></li>)}</ul>
      )}

      {cyber.length > 0 && (
        <>
          <h2 className="section-title"><PixText>🔐 Κυβερνοασφάλεια (τελευταίες 90 ημέρες)</PixText></h2>
          <ul className="list">{cyber.map((a) => <li key={a.id}><AlertCard alert={a} /></li>)}</ul>
        </>
      )}

      <details className="extra-box europe-box">
        <summary><PixText>🌍 Ευρωπαϊκές ειδοποιήσεις και εισαγόμενα</PixText> ({europe.length})</summary>
        <p className="extra-note">Δεν σημαίνει ότι το προϊόν πωλείται στην Ελλάδα. Έλεγξε αν το έχεις στο σπίτι.</p>
        {europe.length > 0 && <ul className="list">{europe.map((a) => <li key={a.id}><AlertCard alert={a} /></li>)}</ul>}
      </details>
    </main>
  );
}
