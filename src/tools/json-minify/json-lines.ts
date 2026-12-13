import { minifyJson } from './minify';

export class JsonLineError extends Error {
  constructor(readonly line: number) {
    super('line');
  }
}

// Validate each line before joining. Numeric spelling, duplicate keys and inner
// whitespace in strings must all survive a JSON/JSONL round trip.
export function linesToArray(text: string) {
  const rows: string[] = [];
  const lines = text.replace(/^\uFEFF/, '').split(/\r\n?|\n/);
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim()) {
      continue;
    }
    try {
      rows.push(minifyJson(lines[i], true));
    }
    catch {
      throw new JsonLineError(i + 1);
    }
  }
  return `[${rows.join(',')}]`;
}

export function arrayToLines(text: string) {
  const compact = minifyJson(text.replace(/^\uFEFF/, ''), true);
  if (!compact.startsWith('[')) {
    throw new TypeError('array');
  }
  const records: string[] = [];
  let start = 1;
  let quoted = false;
  let depth = 0;
  for (let i = 1; i < compact.length - 1; i++) {
    const c = compact[i];
    if (quoted && c === '\\') {
      i++;
    }
    else if (c === '"') {
      quoted = !quoted;
    }
    else if (!quoted) {
      if (c === '[' || c === '{') {
        depth++;
      }
      else if (c === ']' || c === '}') {
        depth--;
      }
      else if (!depth && c === ',') {
        records.push(compact.slice(start, i));
        start = i + 1;
      }
    }
  }
  if (start < compact.length - 1) {
    records.push(compact.slice(start, -1));
  }
  return records.join('\n');
}
