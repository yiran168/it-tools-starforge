export interface QueryRow {
  name: string
  value: string
  raw: string
  tracking: boolean
  keep: boolean
}

// Intentionally narrow: "ref", "source", and "id" can change site behavior.
const trackingKey = /^(?:utm_[a-z0-9_]+|fbclid|gclid|dclid|msclkid|gbraid|wbraid)$/i;

export function queryRows(url: URL): QueryRow[] {
  // Use the browser's name/value decoding, including '+' and duplicate keys.
  // Keep the original query fragments for copying without a lossy re-encode.
  const entries = url.searchParams.entries();
  const rows: QueryRow[] = [];
  for (const raw of url.search.slice(1).split('&')) {
    if (!raw) {
      continue;
    }
    const entry = entries.next();
    if (entry.done) {
      throw new Error('Missing query entry.');
    }
    const [name, value] = entry.value;
    rows.push({ name, value, raw, tracking: trackingKey.test(name), keep: true });
  }
  return rows;
}

export function extraQueryRow(name: string, value: string): QueryRow {
  const raw = new URLSearchParams([[name, value]]).toString();
  return { name, value, raw, tracking: trackingKey.test(name), keep: true };
}

export function previewUrl(source: URL, rows: QueryRow[], { credentials = false, fragment = true } = {}) {
  const url = new URL(source.href);
  if (!credentials) {
    url.username = '';
    url.password = '';
  }
  if (!fragment) {
    url.hash = '';
  }
  // Leave even original empty separators and an empty '?' alone on no-op.
  if (rows.some(row => !row.keep) || rows.length !== url.search.slice(1).split('&').filter(Boolean).length) {
    const kept = rows.filter(row => row.keep).map(row => row.raw);
    // Prepending '?' also preserves a literal leading '?' in the first key.
    url.search = kept.length ? `?${kept.join('&')}` : '';
  }
  return url.href;
}
