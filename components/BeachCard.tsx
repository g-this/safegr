'use client';
import { useLang } from './LangProvider';
import { NATIONWIDE } from '@/lib/i18n';
import { findNomos } from '@/lib/nomoi';
import type { Beach } from '@/lib/db';

const BASE = 'https://bathingwaterprofiles.gr';
const CLASS_EN: Record<string, string> = { 'Εξαιρετική': 'Excellent', 'Καλή': 'Good', 'Επαρκής': 'Sufficient', 'Ανεπαρκής': 'Poor' };

interface Samples { headers: string[]; rows: string[][] }

function parse<T>(s: string | null, fallback: T): T {
  try { return s ? (JSON.parse(s) as T) : fallback; } catch { return fallback; }
}

/** One beach with the official figures as published. We show the official class and the raw numbers, never our own verdict. */
export default function BeachCard({ beach: b }: { beach: Beach }) {
  const { lang } = useLang();
  const en = lang === 'en';
  const annual = parse<Record<string, string>>(b.annual_json, {});
  const years = Object.keys(annual).sort().reverse();
  const samples = parse<Samples>(b.samples_json, { headers: [], rows: [] });
  const nomos = b.nomos_el && b.nomos_el !== NATIONWIDE ? (en ? findNomos(b.nomos_el)?.en ?? b.nomos_el : b.nomos_el) : '';
  const cls = (v: string) => (en ? CLASS_EN[v] ?? v : v);
  const rows = samples.rows.slice(0, 3);
  // header row only if its length matches the cells
  const heads = samples.headers.length === (rows[0]?.length ?? -1) ? samples.headers : [];

  return (
    <article className="card beach">
      <h2 className="card-title">{b.name}</h2>
      <p className="crumb">
        {[b.municipality, nomos].filter(Boolean).join(' · ')}
      </p>

      {years.length > 0 ? (
        <p className="beach-class">
          <b>{en ? 'Official classification' : 'Επίσημη ταξινόμηση'} {years[0]}:</b> {cls(annual[years[0]])}
          {years.length > 1 && (
            <span className="beach-years"> · {years.slice(1, 5).map((y) => `${y}: ${cls(annual[y])}`).join(' · ')}</span>
          )}
        </p>
      ) : (
        <p className="hint">{en ? 'Classification not loaded yet.' : 'Η ταξινόμηση δεν έχει φορτωθεί ακόμη.'}</p>
      )}

      {rows.length > 0 ? (
        <div className="beach-table" role="region" aria-label={en ? 'Latest samples' : 'Τελευταίες δειγματοληψίες'} tabIndex={0}>
          <table>
            {heads.length > 0 && <thead><tr>{heads.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>}
            <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : (
        <p className="hint">{en ? 'Samples not loaded yet.' : 'Οι δειγματοληψίες δεν έχουν φορτωθεί ακόμη.'}</p>
      )}

      <div className="actions">
        <a className="btn btn-ghost" href={`${BASE}/el/monresrv/${b.code}`} target="_blank" rel="noopener noreferrer">{en ? 'Official results' : 'Επίσημα αποτελέσματα'}</a>
        {b.eval_id && <a className="btn btn-ghost" href={`${BASE}/el/monitor/eval/${b.eval_id}`} target="_blank" rel="noopener noreferrer">{en ? 'Official classification' : 'Επίσημη ταξινόμηση'}</a>}
        {b.lat != null && b.lng != null && <a className="btn btn-ghost" href={`https://www.google.com/maps?q=${b.lat},${b.lng}`} target="_blank" rel="noopener noreferrer">{en ? 'Map' : 'Χάρτης'}</a>}
      </div>
    </article>
  );
}
