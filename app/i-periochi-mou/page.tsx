import type { Metadata } from 'next';
import Link from 'next/link';
import MyArea from '@/components/MyArea';

export const metadata: Metadata = {
  title: 'Η περιοχή μου',
  description: 'Διάλεξε περιοχή και θέματα και δες μια προσωπική σύνοψη ειδοποιήσεων. Οι επιλογές μένουν στη συσκευή σου.',
  alternates: { canonical: '/i-periochi-mou' },
};

export default function MyAreaPage() {
  return (
    <main className="wrap">
      <p><Link href="/" className="back">←</Link></p>
      <h1>📍 Η περιοχή μου</h1>
      <MyArea />
    </main>
  );
}
