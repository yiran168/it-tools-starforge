import { ExactNumber, parseJsonData, stringifyJson } from '../json-viewer/json-data';
import { resolvePointer } from '../json-viewer/json.models';
import { linesToArray } from '../json-minify/json-lines';

type Row = Record<string, unknown>;

export function readRecords(input: string, { lines = false, pointer = '' } = {}) {
  if (input.length > 1_000_000) {
    throw new RangeError('size');
  }
  const data = lines ? parseJsonData(linesToArray(input), { strict: true }) : resolvePointer(parseJsonData(input), pointer);
  if (!Array.isArray(data)) {
    throw new TypeError('rows');
  }
  const headers = getHeaders({ array: data });
  return { array: data as Row[], headers };
}

export function getHeaders({ array }: { array: Row[] }): string[] {
  const headers = new Set<string>();
  for (const row of array) {
    if (!row || row instanceof ExactNumber || Array.isArray(row) || typeof row !== 'object') {
      throw new TypeError('rows');
    }
    for (const key of Object.keys(row)) {
      headers.add(key);
    }
  }
  return Array.from(headers);
}

function serializeValue(value: unknown, singleColumn: boolean, separator: string, guard: boolean): string {
  let text = value === undefined ? '' : typeof value === 'object' ? stringifyJson(value) : String(value);
  if (guard && typeof value === 'string' && /^(?:[\t\r\n]|[\s\uFEFF]*[=+@\-＝＋＠－])/.test(text)) {
    text = `'${text}`;
  }
  // A bare empty line would be skipped by most CSV readers.
  if ((!text && singleColumn) || text.startsWith('\uFEFF') || text.includes(separator) || /["\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function convertArrayToCsv({ array, separator = ',', header = true, crlf = false, columns, guard = false }: {
  array: Row[]
  separator?: string
  header?: boolean
  crlf?: boolean
  columns?: string[]
  guard?: boolean
}): string {
  if (!Array.isArray(array)) {
    throw new TypeError('rows');
  }
  if (!array.length) {
    return '';
  }
  const available = getHeaders({ array });
  const headers = columns ?? available;
  if (columns) {
    const keys = new Set(available);
    if (columns.some(key => !keys.has(key)) || new Set(columns).size !== columns.length) {
      throw new TypeError('headers');
    }
  }
  if (!headers.length || headers.some(key => !key.trim())) {
    throw new TypeError('headers');
  }
  // Sparse records with different keys can expand quadratically.
  if (headers.length * (array.length + 1) > 100_000) {
    throw new RangeError('size');
  }
  const single = headers.length === 1;
  const rows = header ? [headers.map(key => serializeValue(key, single, separator, guard)).join(separator)] : [];
  for (const item of array) {
    rows.push(headers.map((key) => {
      const value = Object.prototype.hasOwnProperty.call(item, key) ? item[key] : undefined;
      return serializeValue(value, single, separator, guard);
    }).join(separator));
  }
  return rows.join(crlf ? '\r\n' : '\n');
}
