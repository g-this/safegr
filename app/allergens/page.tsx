import type { Metadata } from 'next';
import Link from 'next/link';
import AllergenProfile, { type Candidate } from '@/components/AllergenProfile';
import { getAlerts } from '@/lib/db';
import { FOOD_CATEGORIES } from '@/lib/allergens';
import PixelIcon, { PixText } from '@/components/PixelIcon';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Προφίλ αλλεργιών',
  description: 'Διάλεξε τα αλλεργιογόνα σου και δες ποιες ανακλήσεις τροφίμων τα αναφέρουν. Οι επιλογές μένουν στη συσκευή σου.',
  alternates: { canonical: '/allergens' },
};

export default async function AllergensPage() {
  const [p, i] = await Promise.all([getAlerts({ tab: 'product', limit: 100 }), getAlerts({ tab: 'import', limit: 100 })]);
  const seen = new Set<string>();
  const candidates: Candidate[] = [...p.alerts, ...i.alerts]
    .filter((a) => FOOD_CATEGORIES.includes(a.category_el) && !seen.has(a.id) && seen.add(a.id))
    .map((a) => ({
      id: a.id,
      title: a.title_el,
      severity: a.severity,
      date: a.published_at.slice(0, 10),
      text: [a.title_el, a.title_en, a.abstract_el, a.abstract_en, a.product_ref, a.brand_name].join(' '),
    }));
  return (
    <main className="wrap">
      <p><Link href="/" className="back">←</Link></p>
      <h1><PixText>🥜 Προφίλ αλλεργιών / Allergy profile</PixText></h1>
      <p>Επίλεξε τα αλλεργιογόνα σου. Οι ειδοποιήσεις που τα αναφέρουν θα σημαίνονται με ⚠ σε όλη την εφαρμογή. Χωρίς λογαριασμό: τα στοιχεία δεν φεύγουν από τη συσκευή σου.</p>
      <AllergenProfile candidates={candidates} />
    </main>
  );
}
