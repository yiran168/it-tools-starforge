export function supportsFlag(flag: string) {
  try {
    return Boolean(new RegExp('', flag));
  }
  catch {
    return false;
  }
}

const hasIndices = supportsFlag('d');

type CaptureSpan = [number, number];
type MatchIndices = (CaptureSpan | undefined)[] & { groups?: Record<string, CaptureSpan | undefined> };

function capture(name: string, value?: string, span?: [number, number]) {
  return { name, value: value ?? null, start: span?.[0] ?? null, end: span?.[1] ?? null };
}

export function matchRegex(regex: string, text: string, flags: string, limit = Infinity) {
  const results = [];
  if (regex === '' || text === '' || limit <= 0) {
    return [];
  }

  // matchAll advances past empty matches by code point in Unicode mode.
  const global = flags.includes('g');
  const withIndices = hasIndices && !flags.includes('d') ? `${flags}d` : flags;
  const re = new RegExp(regex, global ? withIndices : `${withIndices}g`);
  for (const match of text.matchAll(re)) {
    const indices = (match as RegExpMatchArray & { indices?: MatchIndices }).indices;
    const captures = match.slice(1).map((value, index) =>
      capture(String(index + 1), value, indices?.[index + 1]));
    const groups = Object.entries(match.groups ?? {}).map(([name, value]) =>
      capture(name, value, indices?.groups?.[name]));

    results.push({ index: match.index!, value: match[0], captures, groups });
    if (!global || results.length >= limit) {
      break;
    }
  }
  return results;
}
