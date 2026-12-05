'use client';
import { useLang } from './LangProvider';
import type { Key } from '@/lib/i18n';

/** Translated text for use inside server components. */
export default function T({ k }: { k: Key }) {
  return <>{useLang().t(k)}</>;
}
