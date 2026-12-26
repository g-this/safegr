'use client';
import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLang } from './LangProvider';

function send(body: Record<string, string>) {
  try {
    if (navigator.doNotTrack === '1') return;
    const data = JSON.stringify(body);
    if (!navigator.sendBeacon?.('/api/t', new Blob([data], { type: 'application/json' }))) fetch('/api/t', { method: 'POST', body: data, keepalive: true });
  } catch { /* analytics must never break the page */ }
}

const here = () => location.pathname + (new URLSearchParams(location.search).get('tab') ? `?tab=${new URLSearchParams(location.search).get('tab')}` : '');

/** Cookieless first-party analytics: page views plus clicks on external (out) and internal (nav) links. Nothing personal is sent. */
export default function Track() {
  const path = usePathname();
  const tab = useSearchParams().get('tab');
  const { lang } = useLang();

  useEffect(() => {
    if (path.startsWith('/cp')) return;
    let r = '';
    try { const u = new URL(document.referrer); if (u.host !== location.host) r = u.hostname; } catch { /* no referrer */ }
    send({ k: 'view', p: path + (tab ? `?tab=${tab}` : ''), l: lang, r });
  }, [path, tab]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || location.pathname.startsWith('/cp')) return;
      const proto = a.protocol;
      if (proto === 'tel:' || proto === 'mailto:') return send({ k: 'out', p: here(), t: proto.slice(0, -1), l: lang });
      if (proto !== 'http:' && proto !== 'https:') return;
      if (a.host === location.host) {
        if (a.pathname.startsWith('/go/')) return; // counted server-side
        const t = a.pathname + (new URLSearchParams(a.search).get('tab') ? `?tab=${new URLSearchParams(a.search).get('tab')}` : '');
        return send({ k: 'nav', p: here(), t, l: lang });
      }
      send({ k: 'out', p: here(), t: a.hostname + a.pathname, l: lang });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, [lang]);

  return null;
}
