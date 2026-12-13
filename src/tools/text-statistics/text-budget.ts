import { graphemes } from './graphemes';

export type BudgetUnit = 'characters' | 'bytes';

export function parseBudget(raw: string) {
  const value = Number(raw.trim());
  return /^\d+$/.test(raw.trim()) && Number.isSafeInteger(value) && value >= 1 ? value : undefined;
}

export function writingDetails(text: string) {
  let codePoints = 0;
  let han = 0;
  for (const char of text) {
    codePoints++;
    if (/\p{Script=Han}/u.test(char)) {
      han++;
    }
  }

  let paragraphs = 0;
  let blank = true;
  for (const line of text.split(/\r\n|[\r\n\u2028\u2029]/u)) {
    if (line.trim()) {
      if (blank) {
        paragraphs++;
      }
      blank = false;
    }
    else {
      blank = true;
    }
  }
  return { codePoints, han, paragraphs };
}

function utf8Width(cluster: string) {
  let size = 0;
  for (const char of cluster) {
    const point = char.codePointAt(0)!;
    size += point <= 0x7F ? 1 : point <= 0x7FF ? 2 : point <= 0xFFFF ? 3 : 4;
  }
  return size;
}

// Return a prefix, not a filtered list. Never skip a character that does not fit
// and append a later one, and never cut a combining sequence or a ZWJ emoji.
export function fittingPrefix(input: string, unit: BudgetUnit, limit: number) {
  let end = 0;
  let used = 0;
  for (const cluster of graphemes(input)) {
    const cost = unit === 'bytes' ? utf8Width(cluster) : 1;
    if (used + cost > limit) {
      break;
    }
    used += cost;
    end += cluster.length;
  }
  return { prefix: input.slice(0, end), used };
}
