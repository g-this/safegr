import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isAdmin } from '@/lib/admin';
import { db, ensureTables } from '@/lib/analytics';

export const dynamic = 'force-dynamic';

type Row = Record<string, string | number | null>;
const q = async (sql: string, ...b: (string | number)[]) => ((await db().prepare(sql).bind(...b).all<Row>()).results ?? []);
const since = (days: number) => new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10);

function Top({ title, rows, k = 'k' }: { title: string; rows: Row[]; k?: string }) {
  const max = Math.max(1, ...rows.map((r) => Number(r.n)));
  return (
    <section>
      <h2>{title}</h2>
      {rows.length === 0 ? <p>Δεν υπάρχουν δεδομένα ακόμα.</p> : (
        <ul className="list">
          {rows.map((r) => (
            <li key={String(r[k])}>
              <span>{String(r[k] || '(άμεση)')}: <strong>{r.n}</strong></span>
              <div className="cp-bar" style={{ width: `${Math.round((Number(r.n) / max) * 100)}%` }} aria-hidden="true" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function Cp({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  if (!(await isAdmin())) notFound();
  await ensureTables();
  const days = [1, 7, 30, 90].includes(Number((await searchParams).d)) ? Number((await searchParams).d) : 30;
  const from = since(days);
  const kind = (k: string) => `day >= ? AND kind = '${k}'`;
  const [tot, daily, pages, outs, navs, refs, countries, devices, langs, biz] = await Promise.all([
    q(`SELECT (SELECT COUNT(*) FROM events WHERE ${kind('view')}) AS views, (SELECT COUNT(DISTINCT visitor) FROM events WHERE ${kind('view')}) AS visitors,
       (SELECT COUNT(*) FROM events WHERE ${kind('out')}) AS outs, (SELECT COUNT(*) FROM events WHERE ${kind('nav')}) AS navs, (SELECT COUNT(*) FROM events WHERE ${kind('biz')}) AS biz`, from, from, from, from, from),
    q(`SELECT day, SUM(kind='view') AS views, COUNT(DISTINCT CASE WHEN kind='view' THEN visitor END) AS visitors, SUM(kind IN ('out','biz')) AS clicks FROM events WHERE day >= ? GROUP BY day ORDER BY day`, from),
    q(`SELECT path AS k, COUNT(*) AS n FROM events WHERE ${kind('view')} GROUP BY path ORDER BY n DESC LIMIT 15`, from),
    q(`SELECT target AS k, COUNT(*) AS n FROM events WHERE ${kind('out')} GROUP BY target ORDER BY n DESC LIMIT 15`, from),
    q(`SELECT target AS k, COUNT(*) AS n FROM events WHERE ${kind('nav')} GROUP BY target ORDER BY n DESC LIMIT 10`, from),
    q(`SELECT ref AS k, COUNT(*) AS n FROM events WHERE ${kind('view')} GROUP BY ref ORDER BY n DESC LIMIT 10`, from),
    q(`SELECT country AS k, COUNT(DISTINCT visitor) AS n FROM events WHERE ${kind('view')} GROUP BY country ORDER BY n DESC LIMIT 10`, from),
    q(`SELECT device AS k, COUNT(DISTINCT visitor) AS n FROM events WHERE ${kind('view')} GROUP BY device ORDER BY n DESC`, from),
    q(`SELECT lang AS k, COUNT(DISTINCT visitor) AS n FROM events WHERE ${kind('view')} GROUP BY lang ORDER BY n DESC`, from),
    q(`SELECT b.id, b.name, b.active, SUM(e.target='web') AS web, SUM(e.target='tel') AS tel, SUM(e.target='map') AS map, COUNT(e.id) AS n
       FROM businesses b LEFT JOIN events e ON e.biz = b.id AND e.day >= ? AND e.kind = 'biz' GROUP BY b.id ORDER BY n DESC`, from),
  ]);
  const t = tot[0] ?? {};
  const maxV = Math.max(1, ...daily.map((d) => Number(d.views)));
  return (
    <>
      <div><Link href="/cp/businesses">Επιχειρήσεις</Link> · <form method="post" action="/api/cp/logout" style={{ display: 'inline' }}><button type="submit" className="cp-link">Αποσύνδεση</button></form></div>
      <h1>Στατιστικά επισκεψιμότητας</h1>
      <p>
        {[1, 7, 30, 90].map((d) => (d === days ? <strong key={d}>{d === 1 ? 'Σήμερα' : `${d} ημέρες`} </strong> : <Link key={d} href={`/cp?d=${d}`}>{d === 1 ? 'Σήμερα' : `${d} ημέρες`} </Link>))}
      </p>
      <ul className="cp-cards">
        <li><b>{t.views}</b><span>προβολές σελίδων</span></li>
        <li><b>{t.visitors}</b><span>μοναδικοί επισκέπτες (ανά ημέρα)</span></li>
        <li><b>{t.outs}</b><span>κλικ σε εξωτερικούς συνδέσμους</span></li>
        <li><b>{t.biz}</b><span>κλικ σε επιχειρήσεις</span></li>
        <li><b>{t.navs}</b><span>κλικ σε εσωτερικούς συνδέσμους</span></li>
      </ul>
      <p><small>Οι μοναδικοί επισκέπτες μετρούν ανά ημέρα (ανώνυμο αναγνωριστικό που αλλάζει καθημερινά), άρα το άθροισμα πολλών ημερών μπορεί να μετρά τον ίδιο άνθρωπο πολλές φορές. Επισκέπτες με Do-Not-Track και bots δεν μετρούνται.</small></p>

      <h2>Ανά ημέρα</h2>
      <ul className="list">
        {daily.map((d) => (
          <li key={String(d.day)}>
            <span>{d.day}: <strong>{d.views}</strong> προβολές, {d.visitors} επισκέπτες, {d.clicks} κλικ εξόδου</span>
            <div className="cp-bar" style={{ width: `${Math.round((Number(d.views) / maxV) * 100)}%` }} aria-hidden="true" />
          </li>
        ))}
      </ul>

      <h2>Επιχειρήσεις</h2>
      {biz.length === 0 ? <p>Δεν έχουν προστεθεί επιχειρήσεις.</p> : (
        <table className="cp-table">
          <thead><tr><th>Επιχείρηση</th><th>Ιστότοπος</th><th>Τηλέφωνο</th><th>Χάρτης</th><th>Σύνολο</th></tr></thead>
          <tbody>{biz.map((b) => <tr key={String(b.id)}><td>{b.name}{b.active ? '' : ' (ανενεργή)'}</td><td>{b.web ?? 0}</td><td>{b.tel ?? 0}</td><td>{b.map ?? 0}</td><td><strong>{b.n}</strong></td></tr>)}</tbody>
        </table>
      )}

      <Top title="Δημοφιλέστερες σελίδες" rows={pages} />
      <Top title="Κλικ σε εξωτερικούς συνδέσμους" rows={outs} />
      <Top title="Κλικ σε εσωτερικούς συνδέσμους" rows={navs} />
      <Top title="Από πού ήρθαν" rows={refs} />
      <Top title="Χώρες" rows={countries} />
      <Top title="Συσκευές" rows={devices} />
      <Top title="Γλώσσα" rows={langs} />
    </>
  );
}
