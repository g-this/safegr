'use client';
import { useState } from 'react';
import { useLang } from './LangProvider';

/** Email breach lookup. The browser calls XposedOrNot directly: the address never reaches our servers. */
export default function BreachCheck() {
  const { lang } = useLang();
  const en = lang === 'en';
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'clean' | 'found' | 'error'>('idle');
  const [names, setNames] = useState<string[]>([]);
  const [shield, setShield] = useState<'idle' | 'sent' | 'error'>('idle');

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { setState('error'); return; }
    setState('busy');
    try {
      const r = await fetch(`https://api.xposedornot.com/v1/check-email/${encodeURIComponent(v)}`);
      if (r.status === 404) { setState('clean'); return; }
      if (!r.ok) throw new Error(String(r.status));
      const j = (await r.json()) as { breaches?: unknown[] };
      const list = ((j.breaches ?? []).flat() as unknown[]).filter((x): x is string => typeof x === 'string');
      setNames(list);
      setState(list.length ? 'found' : 'clean');
    } catch { setState('error'); }
  };

  /** XposedOrNot Privacy Shield: they email a confirmation link to the address; nothing is switched on until it is clicked. */
  const hide = async () => {
    try {
      const r = await fetch(`https://api.xposedornot.com/v1/shield-on/${encodeURIComponent(email.trim().toLowerCase())}`);
      setShield(r.ok ? 'sent' : 'error');
    } catch { setShield('error'); }
  };

  return (
    <form onSubmit={run} className="hint">
      <p>
        <label>
          {en ? 'Check your email against known leaks:' : 'Έλεγξε το email σου σε γνωστές διαρροές:'}{' '}
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" autoComplete="off" required />
        </label>{' '}
        <button type="submit" disabled={state === 'busy'}>{state === 'busy' ? '…' : en ? 'Check' : 'Έλεγχος'}</button>
      </p>
      <p><small>{en ? 'The address is sent from your browser directly to XposedOrNot. It does not pass through asfales.gr and we do not store it.' : 'Η διεύθυνση στέλνεται από το πρόγραμμα περιήγησής σου απευθείας στο XposedOrNot. Δεν περνά από το asfales.gr και δεν την αποθηκεύουμε.'}</small></p>
      {state === 'clean' && <p>{en ? 'Not found in known leaks.' : 'Δεν βρέθηκε σε γνωστές διαρροές.'}</p>}
      {state === 'found' && (
        <>
          <p>{en ? `Found in ${names.length} leaks:` : `Βρέθηκε σε ${names.length} διαρροές:`}</p>
          <ul>
            {names.map((n) => <li key={n}><b>{n}</b></li>)}
          </ul>
          <p>{en ? 'Change the password on those services and use a unique password for each.' : 'Άλλαξε τον κωδικό σε αυτές τις υπηρεσίες και χρησιμοποίησε μοναδικό κωδικό για την καθεμία.'}</p>
        </>
      )}
      {(state === 'found' || state === 'clean') && shield === 'idle' && (
        <p>
          <button type="button" onClick={hide}>{en ? 'Hide my email from public XposedOrNot searches' : 'Απόκρυψη του email μου από τις δημόσιες αναζητήσεις του XposedOrNot'}</button>
        </p>
      )}
      {shield === 'sent' && <p>{en ? 'A confirmation email was sent. Open it and click the link inside to switch the shield on. This hides your address from public searches only; it does not delete the leaked data.' : 'Στάλθηκε email επιβεβαίωσης. Άνοιξέ το και πάτησε το link μέσα για να ενεργοποιηθεί η απόκρυψη. Κρύβει τη διεύθυνσή σου μόνο από τις δημόσιες αναζητήσεις και δεν διαγράφει τα δεδομένα που διέρρευσαν.'}</p>}
      {shield === 'error' && <p>{en ? 'The request failed. Try again later or use the opt-out link below.' : 'Το αίτημα απέτυχε. Δοκίμασε αργότερα ή χρησιμοποίησε το link opt-out παρακάτω.'}</p>}
      {state === 'error' && <p>{en ? 'The check failed. Check the address or try again later, or use the links below.' : 'Ο έλεγχος απέτυχε. Έλεγξε τη διεύθυνση ή δοκίμασε αργότερα, ή χρησιμοποίησε τα links παρακάτω.'}</p>}
      <p><small>{en ? 'Source: ' : 'Πηγή: '}<a href="https://xposedornot.com" target="_blank" rel="noopener noreferrer">XposedOrNot</a></small></p>
    </form>
  );
}
