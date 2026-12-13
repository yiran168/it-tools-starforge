export function convertTextToUnicode(text: string): string {
  return Array.from(text, value => `&#${value.codePointAt(0)};`).join('');
}

export function convertUnicodeToText(text: string): string {
  // Earlier versions emitted two decimal UTF-16 references for an emoji.
  // Hold a high surrogate for one token; keep malformed references literal.
  let pending: { start: number; point: number } | undefined;
  let cursor = 0;
  const result: string[] = [];
  for (const match of text.matchAll(/&#(x[\da-f]+|\d+);/gi)) {
    const token = match[1];
    const point = Number(token[0].toLowerCase() === 'x' ? `0${token}` : token);
    const start = match.index!;
    if (pending && cursor === start && point >= 0xDC00 && point <= 0xDFFF) {
      result.push(String.fromCharCode(pending.point, point));
    }
    else {
      result.push(text.slice(pending?.start ?? cursor, start));
      if (point <= 0x10FFFF && (point < 0xD800 || point > 0xDFFF)) {
        result.push(String.fromCodePoint(point));
      }
      else if (point < 0xD800 || point > 0xDBFF) {
        result.push(match[0]);
      }
    }
    pending = point >= 0xD800 && point <= 0xDBFF ? { start, point } : undefined;
    cursor = start + match[0].length;
  }
  result.push(text.slice(pending?.start ?? cursor));
  return result.join('');
}
