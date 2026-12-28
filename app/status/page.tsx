import type { Metadata } from 'next';
import Link from 'next/link';
import { getSourceRuns } from '@/lib/db';
import PixelIcon, { PixText } from '@/components/PixelIcon';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Κατάσταση πηγών', robots: { index: false, follow: false } };

const LABELS: Record<string, string> = {
  efet: 'ΕΦΕΤ (ανακλήσεις)',
  rasff: 'EU RASFF (εισαγόμενα τρόφιμα)',
  quakes: 'Σεισμοί (USGS)',
  civil: 'Πολιτική Προστασία (καιρός)',
  meteoalarm: 'Προειδοποιήσεις καιρού (ΕΜΥ / MeteoAlarm)',
  water: 'Νερό (ΔΕΥΑ / ΕΥΔΑΠ / ΕΥΑΘ)',
  beaches: 'Παραλίες (bathingwaterprofiles.gr)',
  press: 'Δημοσιεύματα για ανακλήσεις (Google News)',
  eof: 'ΕΟΦ (φάρμακα & ιατροτεχνολογικά)',
  safetygate: 'EU Safety Gate (μη τρόφιμα)',
  cyber: 'Κυβερνοασφάλεια (HIBP, CISA, ελληνικές πηγές)',
};

const toDate = (t: string | null) => (t ? new Date(t.includes('T') ? t : t.replace(' ', 'T') + 'Z') : null);
const fmt = (t: string | null) => {
  const d = toDate(t);
  return d ? d.toLocaleString('el-GR', { timeZone: 'Europe/Athens', dateStyle: 'medium', timeStyle: 'short' }) : '—';
};

export default async function StatusPage() {
  const runs = await getSourceRuns();
  return (
    <main className="wrap">
      <p><Link href="/" className="back">←</Link></p>
      <h1>Κατάσταση πηγών / Source status</h1>
      <p>Πότε έτρεξε τελευταία φορά κάθε συλλέκτης. Μια πηγή χωρίς νέα στοιχεία δεν σημαίνει ότι δεν υπάρχει πρόβλημα, μόνο ότι δεν βρέθηκε κάτι νέο.</p>
      {runs.length === 0 ? (
        <p className="empty">Δεν υπάρχουν ακόμη δεδομένα. Εμφανίζονται μετά την επόμενη εκτέλεση.</p>
      ) : (
        <ul className="list">
          {runs.map((r) => {
            const ok = r.status === 'ok';
            const old = !toDate(r.last_ok_at) || Date.now() - (toDate(r.last_ok_at)?.getTime() ?? 0) > 48 * 3600 * 1000;
            return (
              <li key={r.source} className="card">
                <strong><PixText>{r.status === 'blocked' ? '⛔' : ok && !old ? '✅' : '⚠️'}</PixText> {LABELS[r.source] ?? r.source}</strong>
                <span>Τελευταία εκτέλεση: {fmt(r.ran_at)} · {ok ? 'επιτυχής' : r.status === 'blocked' ? 'δεν επιτρέπεται (robots.txt)' : 'με σφάλμα'}</span>
                <span>Νέες καταχωρήσεις: {r.saved} · Αποτυχίες: {r.failed}</span>
                <span>Τελευταία επιτυχία: {fmt(r.last_ok_at)}{old ? ' (πάνω από 48 ώρες)' : ''}</span>
                {r.note && <span>{r.note}</span>}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
