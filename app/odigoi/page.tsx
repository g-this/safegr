import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES } from '@/lib/guides';
import PixelIcon, { PixText } from '@/components/PixelIcon';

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
          <li key={g.slug}><Link href={`/odigoi/${g.slug}`}><PixelIcon emoji={g.icon} size="1em" /> {g.title}</Link></li>
        ))}
        <li><Link href="/odigoi/kodikoi"><PixText>🔑 Έλεγχος ισχύος κωδικού (τοπικά)</PixText></Link></li>
        <li><Link href="/i-periochi-mou"><PixText>📍 Η περιοχή μου</PixText></Link></li>
        <li><Link href="/marka"><PixText>🏷️ Ανακλήσεις ανά μάρκα και χώρα</PixText></Link></li>
        <li><Link href="/omada/moro"><PixText>👶 Ανακλήσεις για μωρά και παιδιά</PixText></Link></li>
        <li><Link href="/omada/katoikidia"><PixText>🐾 Ανακλήσεις για κατοικίδια</PixText></Link></li>
        <li><Link href="/sygkrisi"><PixText>⚖️ Σύγκριση δύο περιοχών</PixText></Link></li>
        <li><Link href="/72-ores"><PixText>🎒 Τι να έχεις για 72 ώρες</PixText></Link></li>
      </ul>
    </main>
  );
}
