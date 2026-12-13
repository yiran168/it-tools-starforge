import { graphemes } from './graphemes';

export function getStringSizeInBytes(text: string) {
  return new TextEncoder().encode(text).buffer.byteLength;
}

export function textStatistics(text: string) {
  let characters = 0;
  for (const _character of graphemes(text)) {
    characters++;
  }
  return {
    characters,
    codeUnits: text.length,
    words: text.match(/\S+/g)?.length ?? 0,
    lines: text ? 1 + (text.match(/\r\n|[\r\n\u2028\u2029]/g)?.length ?? 0) : 0,
    bytes: getStringSizeInBytes(text),
  };
}
