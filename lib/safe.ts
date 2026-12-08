/** Only plain http(s) URLs are ever rendered as links or images (blocks javascript:, data:, etc.). */
export function safeUrl(u?: string | null): string | null {
  if (!u) return null;
  try {
    const p = new URL(u);
    return p.protocol === 'https:' || p.protocol === 'http:' ? p.toString() : null;
  } catch {
    return null;
  }
}

/** False for empty text or the placeholders we store when a notice names nothing («Δεν αναφέρεται»). */
export const hasValue = (v: string | null | undefined): v is string =>
  !!v && !/^\s*(δεν αναφέρεται|δεν διευκρινίζεται|not stated|not specified|n\/a|-+)\s*\.?\s*$/i.test(v);
