import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Διαχείριση', robots: { index: false, follow: false } };

export default function CpLayout({ children }: { children: React.ReactNode }) {
  return <main className="wrap cp">{children}</main>;
}
