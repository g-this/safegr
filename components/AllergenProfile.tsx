'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useLang } from './LangProvider';
import { ALLERGENS, STORAGE_KEY, loadAllergens, matchAllergens } from '@/lib/allergens';
import PixelIcon from './PixelIcon';

export interface Candidate { id: string; title: string; text: string; severity: number; date: string }

/** Allergen profile kept only in this browser; nothing is sent to the server. */
export default function AllergenProfile({ candidates }: { candidates: Candidate[] }) {
  const { lang } = useLang();
  const en = lang === 'en';
  const [sel, setSel] = useState<string[]>([]);

  useEffect(() => { setSel(loadAllergens()); }, []);

  const toggle = (id: string) => {
    const next = sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id];
    setSel(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
  };
  const clear = () => { setSel([]); try { localStorage.removeItem(STORAGE_KEY); } catch {} };

  const hits = useMemo(
    () => (sel.length ? candidates.map((c) => ({ c, m: matchAllergens(c.text, sel) })).filter((x) => x.m.length > 0) : []),
    [sel, candidates],
  );

  return (
    <>
      <fieldset className="allergen-grid">
        <legend>{en ? 'I am allergic or intolerant to:' : 'Είμαι αλλεργικός/ή ή δεν ανέχομαι:'}</legend>
        {ALLERGENS.map((a) => (
          <label key={a.id} className={sel.includes(a.id) ? 'on' : ''}>
            <input type="checkbox" checked={sel.includes(a.id)} onChange={() => toggle(a.id)} />
            <span aria-hidden="true"><PixelIcon emoji={a.icon} size="1.2em" /></span> {en ? a.en : a.el}
          </label>
        ))}
      </fieldset>
      {sel.length > 0 && <p><button type="button" className="btn btn-ghost" onClick={clear}>{en ? 'Clear my choices' : 'Εκκαθάριση επιλογών'}</button></p>}

      <h2>{en ? 'Recent alerts that mention your allergens' : 'Πρόσφατες ειδοποιήσεις που αναφέρουν τα αλλεργιογόνα σου'}</h2>
      {sel.length === 0 ? (
        <p className="empty">{en ? 'Choose at least one allergen above.' : 'Επίλεξε τουλάχιστον ένα αλλεργιογόνο παραπάνω.'}</p>
      ) : hits.length === 0 ? (
        <p className="empty">{en ? 'No recent alert mentions them. This does not prove any product is safe.' : 'Καμία πρόσφατη ειδοποίηση δεν τα αναφέρει. Αυτό δεν αποδεικνύει ότι κάποιο προϊόν είναι ασφαλές.'}</p>
      ) : (
        <ul className="list">
          {hits.map(({ c, m }) => (
            <li key={c.id} className="extra-box">
              <Link href={`/alert/${c.id}`}><strong>{c.title}</strong></Link>
              <span className="extra-note">{c.date} · {m.map((id) => ALLERGENS.find((a) => a.id === id)?.[en ? 'en' : 'el']).join(', ')}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="extra-note">
        {en
          ? 'Your choices stay on this device only. Matching is by words in the notice, so a missing match never means a product is free of an allergen. Always read the label.'
          : 'Οι επιλογές σου μένουν μόνο σε αυτή τη συσκευή. Η αντιστοίχιση γίνεται με λέξεις του κειμένου, άρα η απουσία αντιστοίχισης δεν σημαίνει ότι το προϊόν δεν περιέχει το αλλεργιογόνο. Διάβαζε πάντα την ετικέτα.'}
      </p>
    </>
  );
}
