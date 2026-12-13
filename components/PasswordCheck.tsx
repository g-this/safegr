'use client';
import { useState, type FormEvent } from 'react';
import { useLang } from './LangProvider';
import T from './T';

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();

/**
 * Password check against Have I Been Pwned using its k-anonymity API: the browser hashes the password (SHA-1) and sends
 * only the first 5 hex characters; the full hash and the password never leave the device. Nothing is stored by us.
 */
export default function PasswordCheck() {
  const { t } = useLang();
  const [pw, setPw] = useState('');
  const [result, setResult] = useState<'' | 'clean' | 'error' | number>('');
  const [busy, setBusy] = useState(false);

  const check = async (e: FormEvent) => {
    e.preventDefault();
    if (!pw || busy) return;
    setBusy(true);
    setResult('');
    try {
      const h = hex(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(pw)));
      const res = await fetch(`https://api.pwnedpasswords.com/range/${h.slice(0, 5)}`, { headers: { 'Add-Padding': 'true' }, referrerPolicy: 'no-referrer' });
      if (!res.ok) throw new Error('http');
      const line = (await res.text()).split('\n').map((l) => l.trim().split(':')).find(([s]) => s === h.slice(5));
      const n = line ? Number(line[1]) : 0;
      setResult(n > 0 ? n : 'clean');
    } catch {
      setResult('error');
    } finally {
      setPw('');
      setBusy(false);
    }
  };

  return (
    <aside className="beach-card">
      <h2>🔑 <T k="pwTitle" /></h2>
      <p><T k="pwText" /></p>
      <form className="search" onSubmit={check} autoComplete="off">
        <input type="password" aria-label={t('pwLabel')} placeholder={t('pwLabel')} value={pw} onChange={(e) => setPw(e.target.value)} maxLength={128} autoComplete="off" />
        <button type="submit" className="btn" disabled={busy}>{t('pwBtn')}</button>
      </form>
      {typeof result === 'number' && <p role="status">{t('pwFound').replace('{n}', result.toLocaleString('el-GR'))}</p>}
      {result === 'clean' && <p role="status">{t('pwClean')}</p>}
      {result === 'error' && <p role="status">{t('pwError')}</p>}
    </aside>
  );
}
