'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import PixelIcon from './PixelIcon';

type Match = { id: string; url: string; title_el: string; severity: number };
type Result = { code: string; matches: Match[] };

const KEY = 'asfales.mylist';
const load = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 50) : [];
  } catch {
    return [];
  }
};
const store = (list: string[]) => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} };

async function lookup(code: string): Promise<Result> {
  const r = await fetch(`/api/barcode?code=${encodeURIComponent(code)}`, { cache: 'no-store' });
  if (!r.ok) throw new Error('lookup failed');
  return r.json();
}

/** Barcode check + a personal list kept only on this device. A barcode with no match is NOT proof of safety. */
export default function CheckClient() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [list, setList] = useState<Result[]>([]);
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const [canScan, setCanScan] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setScanning(false);
  }, []);

  const check = useCallback(async (c: string) => {
    setError('');
    const digits = c.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 14) { setError('Ο γραμμωτός κωδικός έχει 8 έως 14 ψηφία.'); return; }
    try { setResult(await lookup(digits)); } catch { setError('Δεν ήταν δυνατός ο έλεγχος αυτή τη στιγμή. Δοκίμασε ξανά.'); }
  }, []);

  useEffect(() => {
    setCanScan(typeof window !== 'undefined' && 'BarcodeDetector' in window && !!navigator.mediaDevices?.getUserMedia);
    const saved = load();
    Promise.all(saved.map((c) => lookup(c).catch(() => ({ code: c, matches: [] } as Result)))).then(setList);
    return stop;
  }, [stop]);

  const scan = async () => {
    setError('');
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const Detector = (window as any).BarcodeDetector;
      const detector = new Detector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      stream.current = s;
      setScanning(true);
      await new Promise((r) => setTimeout(r, 50));
      if (video.current) { video.current.srcObject = s; await video.current.play(); }
      timer.current = setInterval(async () => {
        if (!video.current) return;
        try {
          const found = await detector.detect(video.current);
          if (found.length) {
            const v = found[0].rawValue as string;
            stop();
            setCode(v);
            check(v);
          }
        } catch {}
      }, 400);
    } catch {
      stop();
      setError('Δεν δόθηκε πρόσβαση στην κάμερα. Μπορείς να πληκτρολογήσεις τον κωδικό.');
    }
  };

  const save = () => {
    const digits = (result?.code ?? '').replace(/\D/g, '');
    if (!digits) return;
    const next = [...new Set([digits, ...load()])].slice(0, 50);
    store(next);
    setList((prev) => [result as Result, ...prev.filter((x) => x.code !== digits)]);
  };
  const remove = (c: string) => { store(load().filter((x) => x !== c)); setList((prev) => prev.filter((x) => x.code !== c)); };

  const Matches = ({ r }: { r: Result }) =>
    r.matches.length > 0 ? (
      <ul>
        {r.matches.map((m) => <li key={m.id}><PixelIcon emoji="⚠" size="1em" /> <Link href={`/alert/${m.id}`}>{m.title_el}</Link></li>)}
      </ul>
    ) : (
      <p>Δεν βρέθηκε ειδοποίηση με αυτόν τον κωδικό. Αυτό δεν σημαίνει ότι το προϊόν είναι ασφαλές: οι περισσότερες ανακλήσεις τροφίμων δεν αναφέρουν γραμμωτό κώδικα.{' '}
        <Link href={`/?q=${encodeURIComponent(r.code)}`}>Αναζήτηση στο κείμενο</Link></p>
    );

  return (
    <>
      <form onSubmit={(e) => { e.preventDefault(); check(code); }} className="check-form">
        <label htmlFor="barcode">Γραμμωτός κώδικας (EAN / UPC)</label>
        <input id="barcode" inputMode="numeric" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} placeholder="π.χ. 5201234567890" />
        <div className="actions">
          <button type="submit" className="btn">Έλεγχος</button>
          {canScan && !scanning && <button type="button" className="btn btn-ghost" onClick={scan}>Σάρωση με κάμερα</button>}
          {scanning && <button type="button" className="btn btn-ghost" onClick={stop}>Κλείσιμο κάμερας</button>}
        </div>
      </form>
      {scanning && <video ref={video} className="scan-video" playsInline muted />}
      {!canScan && <p className="extra-note">Η σάρωση με κάμερα δεν υποστηρίζεται σε αυτόν τον browser. Πληκτρολόγησε τον κωδικό.</p>}
      {error && <p role="alert" className="stale">{error}</p>}

      {result && (
        <section className="extra-box" aria-live="polite">
          <h2>Αποτέλεσμα για {result.code}</h2>
          <Matches r={result} />
          <button type="button" className="btn btn-ghost" onClick={save}>Αποθήκευση στη λίστα μου</button>
        </section>
      )}

      {list.length > 0 && (
        <section>
          <h2>Η λίστα μου (μόνο σε αυτή τη συσκευή)</h2>
          <ul className="list">
            {list.map((r) => (
              <li key={r.code} className="extra-box">
                <strong>{r.code}</strong>
                <Matches r={r} />
                <button type="button" className="btn btn-ghost" onClick={() => remove(r.code)}>Αφαίρεση</button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
