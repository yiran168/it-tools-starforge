export function emojiCodePoints(emoji: string) {
  return Array.from(emoji, char => `0x${char.codePointAt(0)?.toString(16)}`).join(' ');
}

export function normalizeEmojiQuery(input: string) {
  const query = input.trim();
  if (!/^(?:(?:U\+|0x)[\da-f]{1,6}\s*)+$/i.test(query)) {
    return query;
  }
  return Array.from(query.matchAll(/(?:U\+|0x)([\da-f]{1,6})/gi), match => `0x${Number.parseInt(match[1], 16).toString(16)}`).join(' ');
}
