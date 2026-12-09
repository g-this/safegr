import type { Metadata } from 'next';
import Link from 'next/link';
import { NOMOI } from '@/lib/nomoi';

export const metadata: Metadata = {
  title: 'Widget για δήμους, σχολεία και sites',
  description: 'Ενσωμάτωσε δωρεάν τις ειδοποιήσεις ασφάλειας του asfales.gr στο site του δήμου, του σχολείου ή του blog σου, με δύο γραμμές κώδικα.',
  alternates: { canonical: '/widget' },
};

const code = (nomos: string) =>
  `<div data-asfales-widget data-tab="water" data-nomos="${nomos}" data-limit="5"></div>\n<script src="https://asfales.gr/widget.js" async></script>`;

export default function WidgetPage() {
  return (
    <main className="wrap">
      <p><Link href="/" className="back">←</Link></p>
      <h1>Widget για δήμους, σχολεία και sites</h1>
      <article className="prose">
        <p>Δείξε στους επισκέπτες σου τις πιο πρόσφατες επίσημες ειδοποιήσεις ασφάλειας. Είναι δωρεάν, δεν χρησιμοποιεί cookies και ανανεώνεται αυτόματα. Κάθε γραμμή οδηγεί στην ειδοποίηση του asfales.gr και από εκεί στην επίσημη πηγή.</p>
        <h2>Πώς το βάζεις</h2>
        <p>Κάνε επικόλληση αυτών των δύο γραμμών στη σελίδα σου:</p>
        <pre style={{ userSelect: 'all', whiteSpace: 'pre-wrap', background: '#fff', border: '1px solid #D5DEE8', borderRadius: 12, padding: 12 }}>{code('Αργολίδας')}</pre>
        <h2>Επιλογές</h2>
        <ul>
          <li><code>data-tab</code>: <code>product</code> (προϊόντα), <code>health</code> (φάρμακα), <code>water</code> (νερό), <code>cyber</code> (διαδίκτυο).</li>
          <li><code>data-nomos</code>: προαιρετικό. Γράψε την Περιφερειακή Ενότητα όπως στη λίστα παρακάτω, π.χ. <code>Θεσσαλονίκης</code>.</li>
          <li><code>data-limit</code>: από 1 έως 10 ειδοποιήσεις.</li>
          <li><code>data-theme</code>: <code>light</code> ή <code>dark</code>.</li>
        </ul>
        <h2>Ζωντανό παράδειγμα</h2>
        <div data-asfales-widget="" data-tab="product" data-limit="3" />
        <script src="/widget.js" async />
        <h2>Όροι</h2>
        <p>Η χρήση είναι ελεύθερη και χωρίς αντάλλαγμα. Το widget δείχνει πάντα τη σύνδεση προς το asfales.gr και δεν πρέπει να αφαιρείται. Οι ειδοποιήσεις είναι ενημερωτικές και δεν αντικαθιστούν την επίσημη ανακοίνωση.</p>
        <h2>Έγκυρες τιμές για data-nomos</h2>
        <p style={{ fontSize: 13 }}>{NOMOI.map((n) => n.el).join(' · ')}</p>
      </article>
    </main>
  );
}
