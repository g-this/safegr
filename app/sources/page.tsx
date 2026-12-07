import type { Metadata } from 'next';
import Link from 'next/link';
import { severityMeta } from '@/lib/i18n';

export const metadata: Metadata = {
  title: 'Πληροφορίες: πηγές, βαθμοί σοβαρότητας, όροι',
  description: 'Από πού παίρνουμε τα στοιχεία, πώς φτιάχνονται οι ειδοποιήσεις και τι σημαίνει κάθε βαθμός σοβαρότητας.',
  alternates: { canonical: '/sources' },
};

const SOURCES: { name: string; what: string; url: string }[] = [
  { name: 'ΕΦΕΤ – Ενιαίος Φορέας Ελέγχου Τροφίμων', what: 'Ανακλήσεις τροφίμων και προϊόντων στην Ελλάδα.', url: 'https://www.efet.gr' },
  { name: 'EU RASFF – Ευρωπαϊκό σύστημα ταχείας ειδοποίησης για τρόφιμα', what: 'Ειδοποιήσεις για τρόφιμα και ζωοτροφές σε όλη την Ευρώπη (εισαγόμενα).', url: 'https://webgate.ec.europa.eu/rasff-window/screen/search' },
  { name: 'ΕΟΦ – Εθνικός Οργανισμός Φαρμάκων', what: 'Ανακλήσεις φαρμάκων, κτηνιατρικών φαρμάκων και ιατροτεχνολογικών προϊόντων.', url: 'https://www.eof.gr' },
  { name: 'Have I Been Pwned', what: 'Επαληθευμένες διαρροές δεδομένων από μεγάλες υπηρεσίες σε όλο τον κόσμο.', url: 'https://haveibeenpwned.com' },
  { name: 'CISA – Known Exploited Vulnerabilities', what: 'Ευπάθειες γνωστών προϊόντων (Windows, Android, Apple κ.ά.) που ήδη εκμεταλλεύονται επιτιθέμενοι.', url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog' },
  { name: 'Εθνική Αρχή Κυβερνοασφάλειας, Υπουργείο Ψηφιακής Διακυβέρνησης, Δίωξη Ηλεκτρονικού Εγκλήματος', what: 'Επίσημες ανακοινώσεις για επιθέσεις και απάτες (π.χ. ψεύτικες σελίδες που μιμούνται το gov.gr).', url: 'https://cyber.gov.gr' },
  { name: 'secnews.gr και Google News', what: 'Ελληνικά και διεθνή δημοσιεύματα για επιθέσεις και διακοπές γνωστών εφαρμογών: παίρνουμε τον τίτλο και την περίληψη και δείχνουμε τον σύνδεσμο προς την πηγή.', url: 'https://www.secnews.gr' },
  { name: 'Σελίδες κατάστασης (Cloudflare, Discord, Zoom, Reddit)', what: 'Επίσημες ανακοινώσεις των ίδιων των υπηρεσιών για μεγάλες διακοπές.', url: 'https://www.cloudflarestatus.com' },
  { name: 'EU Safety Gate', what: 'Επικίνδυνα μη διατροφικά προϊόντα στην Ευρώπη: παιχνίδια, συσκευές, καλλυντικά, οχήματα.', url: 'https://ec.europa.eu/safety-gate-alerts/screen/search' },
];

const WATER: { name: string; url: string }[] = [
  { name: 'ΕΥΔΑΠ (Αττική)', url: 'https://www.eydap.gr/' },
  { name: 'ΕΥΑΘ (Θεσσαλονίκη)', url: 'https://www.eyath.gr/' },
  { name: 'ΔΕΥΑ Ηρακλείου', url: 'https://www.deyah.gr/' },
  { name: 'ΔΕΥΑ Πάτρας', url: 'https://www.deyap.gr/' },
  { name: 'ΔΕΥΑ Χανίων', url: 'https://www.deyach.gr/' },
  { name: 'ΔΕΥΑ Ιωαννίνων', url: 'https://www.deyai.gr/' },
  { name: 'ΔΕΥΑ Ναυπλίου', url: 'https://deyan.gr/' },
  { name: 'Παραλίες: Εθνική πύλη bathingwaterprofiles.gr (υπουργείο)', url: 'https://bathingwaterprofiles.gr/' },
  { name: 'ΔΕΥΑ Ορεστιάδας', url: 'https://www.deyao.gr/' },
];

const LEVELS: { n: number; text: string }[] = [
  { n: 5, text: 'Σοβαρός κίνδυνος, π.χ. επικίνδυνο βακτήριο ή τοξίνη.' },
  { n: 4, text: 'Κίνδυνος για την υγεία που αναφέρει η αρχή (ξένο σώμα, αλλεργιογόνο, χημική ουσία).' },
  { n: 3, text: 'Ελάττωμα ποιότητας ή προσοχή, χωρίς δηλωμένο κίνδυνο για την υγεία.' },
  { n: 2, text: 'Λόγος επισήμανσης, συσκευασίας ή διοικητικός.' },
  { n: 1, text: 'Προληπτική ενέργεια.' },
];

export default function SourcesPage() {
  return (
    <main className="wrap prose">
      <p><Link href="/" className="back">←</Link></p>
      <h1>Πληροφορίες / Info</h1>

      <h2 id="levels">Τι σημαίνουν οι βαθμοί</h2>
      <ul className="level-list">
        {LEVELS.map((l) => {
          const m = severityMeta(l.n);
          return (
            <li key={l.n}>
              <span className="sev" style={{ background: m.bg, color: m.fg }}><b>{l.n}/5</b></span>
              <span>{l.text}</span>
            </li>
          );
        })}
      </ul>
      <p>Στις κάρτες εμφανίζεται και μια λέξη: «Άμεσος Κίνδυνος Υγείας» για τους βαθμούς 4 και 5, «Προσοχή» για το 3 και «Προληπτική Ανάκληση» για το 1 και το 2. Ο βαθμός είναι εκτίμηση που προκύπτει από το κείμενο της επίσημης ανακοίνωσης και δεν τον ορίζει ο φορέας. Σε περίπτωση αμφιβολίας ισχύει πάντα η επίσημη ανακοίνωση.</p>

      <h2>Από πού παίρνουμε τα στοιχεία</h2>
      <ul>
        {SOURCES.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a>: {s.what}
          </li>
        ))}
      </ul>

      <h3>Ποιότητα νερού</h3>
      <p>Δεν υπάρχει ενιαία εθνική πηγή. Διαβάζουμε τις ανακοινώσεις των παρακάτω φορέων ύδρευσης. Αν ο φορέας σας δεν υπάρχει στη λίστα, δεν σημαίνει ότι το νερό σας είναι ασφαλές: δείτε την ανακοίνωση του δήμου ή της ΔΕΥΑ σας.</p>
      <ul>
        {WATER.map((w) => (
          <li key={w.url}><a href={w.url} target="_blank" rel="noopener noreferrer">{w.name}</a></li>
        ))}
      </ul>

      <h2>Πώς φτιάχνεται μια ειδοποίηση</h2>
      <ul>
        <li>Ένα πρόγραμμα ελέγχει τις πηγές περίπου κάθε 4 ώρες. Μπορεί να υπάρχει καθυστέρηση.</li>
        <li>Η τεχνητή νοημοσύνη απλοποιεί το κείμενο της επίσημης ανακοίνωσης. Κάθε ειδοποίηση έχει σύνδεσμο προς το πρωτότυπο.</li>
        <li>Μια ειδοποίηση για το νερό εμφανίζεται για 30 ημέρες από τη δημοσίευσή της.</li>
        <li>Το asfales.gr δεν καλύπτει όλες τις ανακλήσεις. Είναι ενημερωτικό και δεν αντικαθιστά τον φορέα που τις εκδίδει.</li>
      </ul>
      <p>Βρήκες λάθος; Γράψε μας στο <a href="mailto:contact@asfales.gr">contact@asfales.gr</a>.</p>

      <h2>Περισσότερα</h2>
      <ul>
        <li><Link href="/high">Σοβαρές ειδοποιήσεις</Link>: οι πιο σοβαρές των τελευταίων ημερών, πρώτα οι ελληνικές.</li>
        <li><Link href="/stats">Στατιστικά</Link>: πόσες ειδοποιήσεις έχουμε καταγράψει ανά μήνα, κατηγορία και πηγή.</li>
        <li><Link href="/status">Κατάσταση συλλογής</Link>: πότε έτρεξε τελευταία φορά ο έλεγχος κάθε πηγής.</li>
        <li><Link href="/privacy-terms">Απόρρητο &amp; Όροι</Link>.</li>
        <li><a href="/feed.xml">RSS</a> και <a href="/api/alerts">δωρεάν API (JSON)</a> για ιστοσελίδες που θέλουν να εμφανίζουν τις ειδοποιήσεις.</li>
      </ul>
    </main>
  );
}
