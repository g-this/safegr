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
