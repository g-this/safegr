'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLang } from './LangProvider';
import { loadAllergens } from '@/lib/allergens';
import PixelIcon from './PixelIcon';

const KEY = 'asfales.allergyOnly';

/** Products filter: set your allergens, and optionally show only the alerts that mention them. Everything stays on the device. */
export default function AllergyBar() {
  const { lang } = useLang();
  const en = lang === 'en';
  const [n, setN] = useState(0);
  const [only, setOnly] = useState(false);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    setN(loadAllergens().length);
    try { setOnly(localStorage.getItem(KEY) === '1'); } catch {}
    return () => { delete document.documentElement.dataset.allergyOnly; };
  }, []);

  useEffect(() => {
    const on = only && n > 0;
    if (on) document.documentElement.dataset.allergyOnly = '1';
    else delete document.documentElement.dataset.allergyOnly;
    // cards flag themselves once mounted: count them after the next paint
    const id = window.setTimeout(() => setShown(document.querySelectorAll('article.card[data-allergen]').length), 300);
    return () => window.clearTimeout(id);
  }, [only, n]);

  const toggle = (v: boolean) => {
    setOnly(v);
    try { localStorage.setItem(KEY, v ? '1' : '0'); } catch {}
  };

  return (
    <div className="allergy-bar">
      <Link className="btn btn-ghost" href="/allergens">
        <PixelIcon emoji="🥜" size="1.1em" /> {n > 0 ? (en ? `Allergies (${n})` : `Αλλεργίες (${n})`) : (en ? 'Set your allergies' : 'Ορισμός αλλεργιών')}
      </Link>
      {n > 0 && (
        <label className="allergy-only">
          <input type="checkbox" checked={only} onChange={(e) => toggle(e.target.checked)} />
          <span>{en ? 'Only alerts that mention my allergens' : 'Μόνο όσα αναφέρουν τα αλλεργιογόνα μου'}</span>
        </label>
      )}
      {n > 0 && only && (
        <p className="hint">
          {shown > 0
            ? (en ? `${shown} on this page. Use “Load more” for older ones.` : `${shown} σε αυτή τη σελίδα. Πάτα «Περισσότερα» για παλαιότερες.`)
            : (en ? 'None of the loaded alerts mention your allergens. Use “Load more” to look further back.' : 'Καμία από τις φορτωμένες ειδοποιήσεις δεν αναφέρει τα αλλεργιογόνα σου. Πάτα «Περισσότερα» για παλαιότερες.')}
        </p>
      )}
    </div>
  );
}
