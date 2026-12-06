'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

/** Remembers the chosen Νομός and the last visit on this device only (localStorage, no account, no cookies). */
export default function MyArea({ nomos, tab, items }: { nomos: string; tab: string; items: { created_at: string }[] }) {
  const [saved, setSaved] = useState('');
  const [fresh, setFresh] = useState(0);

  useEffect(() => {
    try {
      if (nomos) localStorage.setItem('asfales.nomos', nomos);
      else setSaved(localStorage.getItem('asfales.nomos') ?? '');
      const last = localStorage.getItem('asfales.last') ?? '';
      if (last) setFresh(items.filter((i) => i.created_at.replace(' ', 'T') > last).length);
      localStorage.setItem('asfales.last', new Date().toISOString().slice(0, 19) + 'Z');
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nomos]);

  const href = `/?${tab !== 'product' ? `tab=${tab}&` : ''}nomos=${encodeURIComponent(saved)}`;
  return (
    <>
      {fresh > 0 && <p className="extra-note" role="status">{fresh} νέες ειδοποιήσεις από την τελευταία σου επίσκεψη.</p>}
      {!nomos && saved && tab !== 'import' && tab !== 'health' && (
        <p className="extra-note"><Link href={href}>Εμφάνιση για την περιοχή σου: {saved}</Link></p>
      )}
    </>
  );
}
