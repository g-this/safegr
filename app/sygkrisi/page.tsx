import type { Metadata } from 'next';
import Link from 'next/link';
import { getRegionSummary } from '@/lib/db';
import { NOMOI, findNomosBySlug, nomosSlug } from '@/lib/nomoi';

export const dynamic = 'force-dynamic';
type SP = Record<string, string | string[] | undefined>;
const one = (sp: SP, k: string) => { const v = sp[k]; return (Array.isArray(v) ? v[0] : v) ?? ''; };

export const metadata: Metadata = {
  title: 'Σύγκριση δύο περιοχών',
  description: 'Σύγκρινε πόσες ειδοποιήσεις ασφάλειας και νερού έχουν καταγραφεί για δύο Περιφερειακές Ενότητες.',
  alternates: { canonical: '/sygkrisi' },
};

export default async function ComparePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const a = findNomosBySlug(one(sp, 'a'));
  const b = findNomosBySlug(one(sp, 'b'));
  const [sa, sb] = a && b ? await Promise.all([getRegionSummary(a.el), getRegionSummary(b.el)]) : [null, null];

  return (
    <main className="wrap">
      <p><Link href="/perioxi" className="back">←</Link></p>
      <h1>Σύγκριση δύο περιοχών</h1>
      <form method="get" action="/sygkrisi">
        <p>
          <select name="a" defaultValue={a ? nomosSlug(a) : ''} aria-label="Πρώτη περιοχή">
            <option value="">Περιοχή 1</option>
            {NOMOI.map((n) => <option key={n.el} value={nomosSlug(n)}>{n.el}</option>)}
          </select>{' '}
          <select name="b" defaultValue={b ? nomosSlug(b) : ''} aria-label="Δεύτερη περιοχή">
            <option value="">Περιοχή 2</option>
            {NOMOI.map((n) => <option key={n.el} value={nomosSlug(n)}>{n.el}</option>)}
          </select>{' '}
          <button type="submit">Σύγκριση</button>
        </p>
      </form>
      {a && b && sa && sb ? (
        <>
          <table>
            <thead><tr><th></th><th>{a.el}</th><th>{b.el}</th></tr></thead>
            <tbody>
              <tr><td>Σύνολο ειδοποιήσεων</td><td>{sa.total}</td><td>{sb.total}</td></tr>
              <tr><td>Τελευταίες 30 ημέρες</td><td>{sa.last30}</td><td>{sb.last30}</td></tr>
              <tr><td>Τελευταία ειδοποίηση</td><td>{sa.last?.slice(0, 10) ?? '-'}</td><td>{sb.last?.slice(0, 10) ?? '-'}</td></tr>
              {[...new Set([...sa.byCategory, ...sb.byCategory].map((c) => c.el))].map((cat) => (
                <tr key={cat}>
                  <td>{cat}</td>
                  <td>{sa.byCategory.find((c) => c.el === cat)?.n ?? 0}</td>
                  <td>{sb.byCategory.find((c) => c.el === cat)?.n ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p><small>Οι αριθμοί δείχνουν μόνο όσα έχουν καταγραφεί στο asfales.gr και όχι το πραγματικό επίπεδο κινδύνου μιας περιοχής. Λιγότερες ειδοποιήσεις μπορεί να σημαίνει απλώς λιγότερες ανακοινώσεις από τους τοπικούς φορείς.</small></p>
          <p><Link href={`/perioxi/${nomosSlug(a)}`}>{a.el}</Link> · <Link href={`/perioxi/${nomosSlug(b)}`}>{b.el}</Link></p>
        </>
      ) : (
        <p>Διάλεξε δύο περιοχές.</p>
      )}
    </main>
  );
}
