'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { NOMOI } from '@/lib/nomoi';

interface Item { id: string; url: string; published_at: string; title_el: string; severity: number; nomos_el: string }
const KEY = 'myarea';
const TABS: [string, string][] = [['product', 'Ανακλήσεις προϊόντων'], ['water', 'Νερό'], ['hazard', 'Έκτακτα (σεισμοί, καιρός)'], ['cyber', 'Κυβερνοασφάλεια']];

/** Region and topics are kept only in this browser; the server just returns public alerts. */
export default function MyArea() {
  const [nomos, setNomos] = useState('');
  const [tabs, setTabs] = useState<string[]>(['product', 'water', 'hazard']);
  const [items, setItems] = useState<Record<string, Item[]>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && typeof s.nomos === 'string' && NOMOI.some((n) => n.el === s.nomos)) setNomos(s.nomos);
      if (s && Array.isArray(s.tabs)) setTabs(s.tabs.filter((t: unknown) => TABS.some(([id]) => id === t)));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify({ nomos, tabs })); } catch {}
    let off = false;
    (async () => {
      const out: Record<string, Item[]> = {};
      await Promise.all(tabs.map(async (t) => {
        try {
          const q = new URLSearchParams({ tab: t, limit: '8' });
          if (nomos && (t === 'product' || t === 'water' || t === 'hazard')) q.set('nomos', nomos);
          const r = await fetch(`/api/alerts?${q}`);
          const j = (await r.json()) as { alerts?: Item[] };
          out[t] = Array.isArray(j.alerts) ? j.alerts : [];
        } catch { out[t] = []; }
      }));
      if (!off) setItems(out);
    })();
    return () => { off = true; };
  }, [nomos, tabs, ready]);

  const toggle = (id: string) => setTabs((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <div>
      <p>
        <label htmlFor="myarea-nomos">Περιοχή: </label>
        <select id="myarea-nomos" value={nomos} onChange={(e) => setNomos(e.target.value)}>
          <option value="">Όλη η Ελλάδα</option>
          {NOMOI.map((n) => <option key={n.el} value={n.el}>{n.el}</option>)}
        </select>
      </p>
      <fieldset>
        <legend>Θέματα</legend>
        {TABS.map(([id, label]) => (
          <label key={id} style={{ marginRight: 12 }}>
            <input type="checkbox" checked={tabs.includes(id)} onChange={() => toggle(id)} /> {label}
          </label>
        ))}
      </fieldset>
      {tabs.map((t) => (
        <section key={t}>
          <h2>{TABS.find(([id]) => id === t)?.[1]}</h2>
          {(items[t] ?? []).length === 0 ? <p className="empty">Δεν υπάρχουν πρόσφατες ειδοποιήσεις.</p> : (
            <ul className="plain-list">
              {(items[t] ?? []).map((a) => (
                <li key={a.id}><Link href={`/alert/${a.id}`}>{a.title_el}</Link> <small>({a.published_at.slice(0, 10)})</small></li>
              ))}
            </ul>
          )}
        </section>
      ))}
      <p><small>Οι επιλογές σου αποθηκεύονται μόνο σε αυτή τη συσκευή.</small></p>
    </div>
  );
}
