export class CsvIssue extends Error {
  readonly record: number;

  constructor(message: 'quote' | 'header' | 'columns', record: number) {
    super(message);
    this.record = record;
  }
}

// Preserve all field values as strings: quoted numbers, IDs and leading zeros matter.
export function csvToJson(input: string, separator = ',', useHeader = true) {
  const text = input.replace(/^\uFEFF/, '');
  if (text.length > 1_000_000) {
    throw new Error('size');
  }

  const records: Record<string, string>[] = [];
  let headers: string[] | undefined;
  let headerCost = 0;
  let cells = 0;
  let record = 0;
  let i = 0;
  while (i < text.length) {
    if (text[i] === '\n' || text[i] === '\r') {
      i++; // Empty physical lines are not data records.
      continue;
    }
    record++;
    const row: string[] = [];
    do {
      if (++cells > 100_000) {
        throw new Error('size');
      }
      if (row.length) {
        i++; // Skip the separator, including one before a trailing empty field.
      }
      if (text[i] === '"') {
        const start = ++i;
        while (true) {
          i = text.indexOf('"', i);
          if (i === -1) {
            throw new CsvIssue('quote', record);
          }
          if (text[i + 1] !== '"') {
            break;
          }
          i += 2;
        }
        // Decode contiguous runs together instead of allocating per escaped quote.
        row.push(text.slice(start, i).replace(/(?:"")+/g, run => '"'.repeat(run.length / 2)));
        i++;
        if (i < text.length && text[i] !== separator && text[i] !== '\r' && text[i] !== '\n') {
          throw new CsvIssue('quote', record);
        }
      }
      else {
        const start = i;
        while (i < text.length && text[i] !== separator && text[i] !== '\r' && text[i] !== '\n') {
          if (text[i] === '"') {
            throw new CsvIssue('quote', record);
          }
          i++;
        }
        row.push(text.slice(start, i));
      }
    } while (text[i] === separator);

    if (!headers) {
      headers = useHeader ? row : row.map((_, index) => `column_${index + 1}`);
      if (headers.some(key => !key.trim()) || new Set(headers).size !== headers.length) {
        throw new CsvIssue('header', 1);
      }
      headerCost = JSON.stringify(headers).length;
      if (useHeader) {
        continue;
      }
    }
    if (row.length !== headers.length) {
      throw new CsvIssue('columns', record);
    }
    if (headerCost * (records.length + 1) > 4_000_000) {
      throw new Error('size');
    }
    // Null prototypes make even __proto__ and constructor ordinary data fields.
    const entry: Record<string, string> = Object.create(null);
    for (let index = 0; index < row.length; index++) {
      entry[headers[index]] = row[index];
    }
    records.push(entry);
  }
  return records;
}

// A deliberate action, not silent conversion: if two delimiters fit equally
// well, leave the user's existing choice intact and ask them to choose.
export function detectDelimiter(input: string) {
  const options = [',', ';', '\t', '|'];
  let quoted = false;
  const records: number[][] = [];
  let counts = [0, 0, 0, 0];
  let nonempty = false;
  const sample = input.slice(0, 1_000_000);
  for (let i = 0; i <= sample.length && records.length < 10; i++) {
    const c = sample[i];
    if (c === '"') {
      if (quoted && sample[i + 1] === '"') {
        i++;
      }
      else {
        quoted = !quoted;
      }
    }
    if (!quoted && (c === '\r' || c === '\n' || c === undefined)) {
      if (nonempty) {
        records.push(counts);
        counts = [0, 0, 0, 0];
        nonempty = false;
      }
      continue;
    }
    nonempty = true;
    const index = options.indexOf(c);
    if (!quoted && index !== -1) {
      counts[index]++;
    }
  }
  if (!records.length || quoted) {
    return undefined;
  }
  const candidates = options.filter((_option, i) => records[0][i] > 0 && records.every(row => row[i] === records[0][i]));
  return candidates.length === 1 ? candidates[0] : undefined;
}

export function cellValue(value: string, infer: boolean, emptyAsNull: boolean): string | number | boolean | null {
  if (emptyAsNull && !value) {
    return null;
  }
  if (!infer) {
    return value;
  }
  if (value === 'true' || value === 'false') {
    return value === 'true';
  }
  if (value === 'null') {
    return null;
  }
  // Never coerce identifiers with leading zeros, unsafe integers, negative zero
  // or decimal spellings that a number/string conversion would change.
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value)) {
    const numeric = Number(value);
    if (String(numeric) === value && Math.abs(numeric) <= Number.MAX_SAFE_INTEGER) {
      return numeric;
    }
  }
  return value;
}
