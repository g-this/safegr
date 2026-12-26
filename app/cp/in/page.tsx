import { notFound } from 'next/navigation';
import { adminEnabled } from '@/lib/admin';

export const dynamic = 'force-dynamic';

export default async function CpLogin({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  if (!adminEnabled()) notFound();
  const { e } = await searchParams;
  return (
    <>
      <h1>Σύνδεση</h1>
      <form method="post" action="/api/cp/login" className="cp-form">
        <input type="password" name="password" autoComplete="current-password" required autoFocus aria-label="Κωδικός" />
        <button type="submit">Είσοδος</button>
      </form>
      {e === '1' && <p role="alert">Λάθος κωδικός.</p>}
      {e === '2' && <p role="alert">Πολλές αποτυχημένες προσπάθειες. Δοκίμασε ξανά σε 15 λεπτά.</p>}
    </>
  );
}
