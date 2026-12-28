'use client';
import { useEffect, useState } from 'react';
import { useLang } from './LangProvider';
import { VAPID_PUBLIC_KEY } from '@/lib/config';
import { NOMOI } from '@/lib/nomoi';
import PixelIcon from './PixelIcon';

const toKey = (b64: string) => {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

/** Opt-in notifications for serious alerts and emergencies. Nothing is asked until the person presses the button. */
export default function PushButton() {
  const { lang } = useLang();
  const en = lang === 'en';
  const [state, setState] = useState<'unsupported' | 'off' | 'on' | 'denied' | 'busy'>('unsupported');
  const [nomos, setNomos] = useState('');

  useEffect(() => {
    if (!VAPID_PUBLIC_KEY || !('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return;
    if (Notification.permission === 'denied') { setState('denied'); return; }
    navigator.serviceWorker.ready
      .then((r) => r.pushManager.getSubscription())
      .then((s) => setState(s ? 'on' : 'off'))
      .catch(() => {});
  }, []);

  if (!VAPID_PUBLIC_KEY || state === 'unsupported') return null;

  const on = async () => {
    setState('busy');
    try {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { setState(perm === 'denied' ? 'denied' : 'off'); return; }
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(VAPID_PUBLIC_KEY) }));
      const j = sub.toJSON();
      const res = await fetch('/api/push', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: j.endpoint, keys: j.keys, nomos }) });
      if (!res.ok) throw new Error('save');
      setState('on');
    } catch { setState('off'); }
  };

  const off = async () => {
    setState('busy');
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await fetch('/api/push', { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) });
        await sub.unsubscribe();
      }
    } catch {}
    setState('off');
  };

  const sorted = [...NOMOI].sort((a, b) => a[lang].localeCompare(b[lang], lang));
  return (
    <aside className="beach-card push-cta" aria-label={en ? 'Notifications' : 'Ειδοποιήσεις'}>
      <h2><PixelIcon emoji="🔔" size="1em" /> {en ? 'Get notified' : 'Ειδοποιήσεις στο κινητό'}</h2>
      {state === 'on' ? (
        <>
          <p>{en ? 'Notifications are on for serious alerts and emergencies.' : 'Οι ειδοποιήσεις είναι ενεργές για σοβαρά περιστατικά και έκτακτα φαινόμενα.'}</p>
          <button type="button" className="btn btn-ghost" onClick={off}>{en ? 'Turn off' : 'Απενεργοποίηση'}</button>
        </>
      ) : state === 'denied' ? (
        <p>{en ? 'Notifications are blocked in your browser settings.' : 'Οι ειδοποιήσεις είναι μπλοκαρισμένες στις ρυθμίσεις του προγράμματος περιήγησης.'}</p>
      ) : (
        <>
          <p>{en ? 'Only serious alerts, earthquakes and weather warnings. No account needed.' : 'Μόνο σοβαρά περιστατικά, σεισμοί και προειδοποιήσεις καιρού. Χωρίς λογαριασμό.'}</p>
          <label className="field">
            <span>{en ? 'Region (optional)' : 'Περιοχή (προαιρετικά)'}</span>
            <select value={nomos} onChange={(e) => setNomos(e.target.value)}>
              <option value="">{en ? 'All Greece' : 'Όλη η Ελλάδα'}</option>
              {sorted.map((n) => <option key={n.el} value={n.el}>{n[lang]}</option>)}
            </select>
          </label>
          <button type="button" className="btn" disabled={state === 'busy'} onClick={on}>{en ? 'Turn on notifications' : 'Ενεργοποίηση ειδοποιήσεων'}</button>
        </>
      )}
    </aside>
  );
}
