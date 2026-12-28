import type { Metadata } from 'next';
import Link from 'next/link';
import PasswordCheck from '@/components/PasswordCheck';
import PixelIcon, { PixText } from '@/components/PixelIcon';

export const metadata: Metadata = {
  title: 'Έλεγχος ισχύος κωδικού',
  description: 'Δες πόσο ισχυρός είναι ένας κωδικός. Ο έλεγχος γίνεται μόνο στη συσκευή σου και ο κωδικός δεν αποστέλλεται πουθενά.',
  alternates: { canonical: '/odigoi/kodikoi' },
};

export default function PasswordPage() {
  return (
    <main className="wrap">
      <p><Link href="/odigoi" className="back">← Οδηγοί</Link></p>
      <h1><PixText>🔑 Έλεγχος ισχύος κωδικού</PixText></h1>
      <p>Ο έλεγχος γίνεται μόνο στη συσκευή σου: ο κωδικός δεν αποστέλλεται και δεν αποθηκεύεται πουθενά. Παρ’ όλα αυτά, μην γράφεις εδώ τον κωδικό που χρησιμοποιείς πραγματικά, δοκίμασε ένα παρόμοιο.</p>
      <PasswordCheck />
      <h2>Συμβουλές</h2>
      <ul className="plain-list">
        <li>Προτίμησε μακριές φράσεις (4 τυχαίες λέξεις) από σύντομους «περίπλοκους» κωδικούς.</li>
        <li>Μην ξαναχρησιμοποιείς τον ίδιο κωδικό σε πολλές υπηρεσίες και χρησιμοποίησε διαχειριστή κωδικών.</li>
        <li>Ενεργοποίησε επαλήθευση δύο βημάτων, ιδίως σε email και τράπεζα.</li>
        <li>Έλεγξε αν το email σου έχει εμφανιστεί σε διαρροή στην <Link href="/">αρχική σελίδα</Link>.</li>
      </ul>
    </main>
  );
}
