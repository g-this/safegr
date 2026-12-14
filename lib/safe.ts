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

/** Earthquake «details» line in the reader's language: place from the localized title, coordinates from the stored ref («place · 37.80°N 21.36°E»). */
export function quakeRef(a: { title_el: string; title_en: string; product_ref: string }, en: boolean): string {
  const t = en ? a.title_en : a.title_el;
  const i = t.indexOf(': ');
  const place = i >= 0 ? t.slice(i + 2) : '';
  const j = a.product_ref.lastIndexOf(' · ');
  const pos = j >= 0 ? a.product_ref.slice(j + 3) : '';
  return [place, pos].filter(Boolean).join(' · ') || a.product_ref;
}
