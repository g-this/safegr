import type { Metadata } from 'next';
import Link from 'next/link';
import { getWeekly } from '@/lib/db';
import { iconFor } from '@/lib/nomoi';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Εβδομαδιαία σύνοψη ανακλήσεων',
  description: 'Οι ανακλήσεις και οι ειδοποιήσεις των τελευταίων 7 ημερών, με πρώτες τις πιο σοβαρές.',
  alternates: { canonical: '/weekly' },
};

export default async function WeeklyPage() {
  const all = await getWeekly(150);
  const serious = all.filter((a) => a.severity >= 4);
  const rest = all.filter((a) => a.severity < 4);
  const day = (t: string) => t.slice(0, 10).split('-').reverse().join('/');
  const Row = ({ a }: { a: (typeof all)[number] }) => (
    <li>
      <span aria-hidden="true">{iconFor(a.category_el, a.domain_type)} </span>
      <Link href={`/alert/${a.id}`}>{a.title_el}</Link>
      <span className="extra-note"> · {day(a.published_at)} · {a.severity}/5 · {a.source_agency}</span>
    </li>
  );
  return (
    <main className="wrap">
      <p className="no-print"><Link href="/" className="back">←</Link></p>
      <h1>Εβδομαδιαία σύνοψη / Weekly summary</h1>
      <p>Τελευταίες 7 ημέρες: <strong>{all.length}</strong> ειδοποιήσεις, από τις οποίες <strong>{serious.length}</strong> σοβαρές (βαθμός 4–5). Μπορείς να την εκτυπώσεις ή να την κοινοποιήσεις.</p>
      <p className="no-print"><button type="button" className="btn btn-ghost" data-print>Εκτύπωση / Print</button></p>

      <h2>Σοβαρές</h2>
      {serious.length === 0 ? <p className="empty">Καμία σοβαρή ειδοποίηση αυτή την εβδομάδα.</p> : <ul className="plain-list">{serious.map((a) => <Row key={a.id} a={a} />)}</ul>}

      <h2>Λοιπές</h2>
      {rest.length === 0 ? <p className="empty">Καμία άλλη ειδοποίηση.</p> : <ul className="plain-list">{rest.map((a) => <Row key={a.id} a={a} />)}</ul>}
      <script dangerouslySetInnerHTML={{ __html: "document.querySelector('[data-print]')?.addEventListener('click',function(){window.print()})" }} />
    </main>
  );
}
