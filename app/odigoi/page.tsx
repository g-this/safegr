import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES } from '@/lib/guides';

export const metadata: Metadata = {
  title: 'Οδηγοί: τι κάνω σε ανάκληση, απάτη ή έκτακτη ανάγκη',
  description: 'Σύντομοι οδηγοί για ανακλήσεις προϊόντων, επιστροφή χρημάτων, απάτες, έκτακτη ανάγκη και οικογενειακό σχέδιο.',
  alternates: { canonical: '/odigoi' },
};

export default function GuidesIndex() {
  return (
    <main className="wrap">
      <p><Link href="/" className="back">←</Link></p>
      <h1>Οδηγοί</h1>
      <p>Σύντομες οδηγίες για τις πιο συχνές καταστάσεις.</p>
      <ul className="plain-list">
        {GUIDES.map((g) => (
          <li key={g.slug}><Link href={`/odigoi/${g.slug}`}>{g.icon} {g.title}</Link></li>
        ))}
        <li><Link href="/odigoi/kodikoi">🔑 Έλεγχος ισχύος κωδικού (τοπικά)</Link></li>
        <li><Link href="/i-periochi-mou">📍 Η περιοχή μου</Link></li>
        <li><Link href="/marka">🏷️ Ανακλήσεις ανά μάρκα και χώρα</Link></li>
        <li><Link href="/omada/moro">👶 Ανακλήσεις για μωρά και παιδιά</Link></li>
        <li><Link href="/omada/katoikidia">🐾 Ανακλήσεις για κατοικίδια</Link></li>
        <li><Link href="/sygkrisi">⚖️ Σύγκριση δύο περιοχών</Link></li>
        <li><Link href="/72-ores">🎒 Τι να έχεις για 72 ώρες</Link></li>
      </ul>
    </main>
  );
}
