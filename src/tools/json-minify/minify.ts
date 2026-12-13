import { parseJsonData, stringifyJson } from '../json-viewer/json-data';

// Removing whitespace from validated JSON avoids rounding large IDs and decimal
// spellings, or discarding duplicate keys, during a parse/stringify round trip.
export function minifyJson(input: string, strict = false): string {
  if (!input.trim()) {
    return '';
  }
  try {
    JSON.parse(input);
  }
  catch (error) {
    if (strict) {
      throw error;
    }
    return stringifyJson(parseJsonData(input));
  }

  let quoted = false;
  let start = 0;
  const parts: string[] = [];
  for (let i = 0; i < input.length; i++) {
    if (quoted && input[i] === '\\') {
      i++;
    }
    else if (input[i] === '"') {
      quoted = !quoted;
    }
    else if (!quoted && /\s/.test(input[i])) {
      if (start !== i) {
        parts.push(input.slice(start, i));
      }
      start = i + 1;
    }
  }
  return parts.join('') + input.slice(start);
}
