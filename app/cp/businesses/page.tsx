import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isAdmin } from '@/lib/admin';
import { db, ensureTables, type Business } from '@/lib/analytics';

export const dynamic = 'force-dynamic';

function Fields({ b }: { b?: Business }) {
  return (
    <>
      <input name="name" placeholder="Όνομα *" defaultValue={b?.name} required maxLength={80} />
      <input name="category" placeholder="Κατηγορία (π.χ. Φαρμακείο)" defaultValue={b?.category} maxLength={40} />
      <input name="area" placeholder="Περιοχή / νομός" defaultValue={b?.area} maxLength={40} />
      <input name="description" placeholder="Σύντομη περιγραφή" defaultValue={b?.description} maxLength={240} />
      <input name="url" type="url" placeholder="Ιστότοπος (https://…)" defaultValue={b?.url} />
      <input name="phone" type="tel" placeholder="Τηλέφωνο" defaultValue={b?.phone} maxLength={30} />
      <input name="map_url" type="url" placeholder="Σύνδεσμος χάρτη" defaultValue={b?.map_url} />
      <input name="logo_url" type="url" placeholder="Λογότυπο (https://…)" defaultValue={b?.logo_url} />
      <label><input type="checkbox" name="featured" defaultChecked={!!b?.featured} /> Προβεβλημένη (χορηγούμενη θέση)</label>
      <label>Από <input type="date" name="featured_from" defaultValue={b?.featured_from} /></label>
      <label>Έως <input type="date" name="featured_to" defaultValue={b?.featured_to} /></label>
    </>
  );
}

export default async function CpBusinesses({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  if (!(await isAdmin())) notFound();
  await ensureTables();
  const list = (await db().prepare('SELECT * FROM businesses ORDER BY active DESC, name').all<Business>()).results ?? [];
  const { e } = await searchParams;
  return (
    <>
      <p><Link href="/cp">← Στατιστικά</Link></p>
      <h1>Επιχειρήσεις</h1>
      {e === 'name' && <p role="alert">Το όνομα είναι υποχρεωτικό.</p>}
      <h2>Νέα επιχείρηση</h2>
      <form method="post" action="/api/cp/business" className="cp-form cp-grid">
        <input type="hidden" name="op" value="add" />
        <Fields />
        <button type="submit">Προσθήκη</button>
      </form>
      <h2>Υπάρχουσες ({list.length})</h2>
      {list.map((b) => (
        <details key={b.id} className="cp-biz">
          <summary>{b.name}{b.active ? '' : ' (ανενεργή)'}{b.featured ? ' ★' : ''} · <small>/go/{b.id}</small></summary>
          <form method="post" action="/api/cp/business" className="cp-form cp-grid">
            <input type="hidden" name="op" value="save" />
            <input type="hidden" name="id" value={b.id} />
            <Fields b={b} />
            <button type="submit">Αποθήκευση</button>
          </form>
          <form method="post" action="/api/cp/business" className="cp-form">
            <input type="hidden" name="id" value={b.id} />
            <button type="submit" name="op" value="toggle">{b.active ? 'Απενεργοποίηση' : 'Ενεργοποίηση'}</button>
            <button type="submit" name="op" value="delete">Διαγραφή</button>
          </form>
        </details>
      ))}
    </>
  );
}
