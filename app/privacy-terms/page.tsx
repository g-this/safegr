import type { Metadata } from 'next';
import PrivacyContent from '@/components/PrivacyContent';

export const metadata: Metadata = { title: 'Απόρρητο & Όροι / Privacy & Terms' };

export default function PrivacyTerms() {
  return (
    <main className="wrap">
      <PrivacyContent />
    </main>
  );
}
