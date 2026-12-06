import type { Metadata } from 'next';
import Link from 'next/link';
import CheckClient from '@/components/CheckClient';

export const metadata: Metadata = {
  title: 'Έλεγχος προϊόντος με γραμμωτό κώδικα',
  description: 'Σάρωσε ή πληκτρολόγησε τον γραμμωτό κώδικα ενός προϊόντος για να δεις αν υπάρχει ειδοποίηση.',
  alternates: { canonical: '/check' },
};

export default function CheckPage() {
  return (
    <main className="wrap">
      <p><Link href="/" className="back">←</Link></p>
      <h1>Έλεγχος προϊόντος / Product check</h1>
      <p>Έλεγξε έναν γραμμωτό κώδικα (EAN) με τις ειδοποιήσεις που έχουμε καταγράψει. Κυρίως καλύπτονται προϊόντα του EU Safety Gate, γιατί οι περισσότερες ελληνικές ανακλήσεις τροφίμων δεν δημοσιεύουν κωδικό. Η λίστα σου μένει μόνο στη συσκευή σου και δεν αποστέλλεται πουθενά.</p>
      <CheckClient />
    </main>
  );
}
