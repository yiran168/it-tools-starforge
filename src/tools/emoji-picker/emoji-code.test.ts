import { expect, it } from 'vitest';
import { emojiCodePoints, normalizeEmojiQuery } from './emoji-code';

it('includes all components of flags, joined characters and keycaps', () => {
  expect(emojiCodePoints('🇨🇳')).toBe('0x1f1e8 0x1f1f3');
  expect(emojiCodePoints('👩🏽‍💻')).toBe('0x1f469 0x1f3fd 0x200d 0x1f4bb');
  expect(emojiCodePoints('1️⃣')).toBe('0x31 0xfe0f 0x20e3');
});

it('accepts Unicode notation or copied code points without altering text', () => {
  expect(normalizeEmojiQuery(' U+0031 U+FE0F U+20E3 ')).toBe(emojiCodePoints('1️⃣'));
  expect(normalizeEmojiQuery('0x1F1E8 0x1f1f3')).toBe(emojiCodePoints('🇨🇳'));
  expect(normalizeEmojiQuery('smile')).toBe('smile');
});
