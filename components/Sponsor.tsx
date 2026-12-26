import { sponsor } from '@/lib/analytics';

/** One clearly labelled featured business (from the admin portal); renders nothing when none is featured today. */
export default async function Sponsor() {
  let b;
  try { b = await sponsor(); } catch { return null; }
  if (!b) return null;
  return (
    <aside className="sponsor" aria-label="Χορηγούμενο">
      <small>Χορηγούμενο</small>
      <p>
        <strong>{b.name}</strong>{b.category ? ` · ${b.category}` : ''}{b.area ? ` · ${b.area}` : ''}
        {b.description ? <><br />{b.description}</> : null}
      </p>
      <p>
        {b.url && <a href={`/go/${b.id}?k=web`} rel="sponsored nofollow noopener" target="_blank">Ιστότοπος</a>}
        {b.phone && <> · <a href={`/go/${b.id}?k=tel`} rel="nofollow">Κλήση</a></>}
        {b.map_url && <> · <a href={`/go/${b.id}?k=map`} rel="nofollow noopener" target="_blank">Χάρτης</a></>}
      </p>
    </aside>
  );
}
