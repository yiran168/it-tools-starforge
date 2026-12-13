import { describe, expect, it } from 'vitest';
import { ref } from 'vue';
import { hasUnchangedText, obfuscateString, useObfuscateString } from './string-obfuscator.model';

describe('string-obfuscator model', () => {
  describe('obfuscateString', () => {
    it('the characters in the middle of the string are replaced by the replacement character', () => {
      expect(obfuscateString('1234567890')).toBe('1234******');
      expect(obfuscateString('1234567890', { replacementChar: 'x' })).toBe('1234xxxxxx');
      expect(obfuscateString('1234567890', { keepFirst: 5 })).toBe('12345*****');
      expect(obfuscateString('1234567890', { keepFirst: 0, keepLast: 5 })).toBe('*****67890');
      expect(obfuscateString('1234567890', { keepFirst: 5, keepLast: 5 })).toBe('1234567890');
      expect(obfuscateString('1234567890', { keepFirst: 2, keepLast: 2, replacementChar: 'x' })).toBe('12xxxxxx90');
    });

    it('by default, the spaces are kept, they can be removed with the keepSpace option', () => {
      expect(obfuscateString('12345 67890')).toBe('1234* *****');
      expect(obfuscateString('12345 67890', { keepSpace: false })).toBe('1234*******');
    });
  });
});

it('counts displayed characters rather than splitting emoji or accents', () => {
  expect(obfuscateString('👩🏽‍💻😀abce\u0301', { keepFirst: 1, keepLast: 1 })).toBe('👩🏽‍💻****e\u0301');
});

it('resets masking per line while keeping mixed line endings and blank lines', () => {
  expect(obfuscateString('1234\r\n\n5678\r90', { keepFirst: 1, keepLast: 1, perLine: true })).toBe('1**4\r\n\n5**8\r90');
});

it('treats empty, non-finite or negative counts as zero', () => {
  expect(obfuscateString('1234', { keepFirst: null, keepLast: -1 })).toBe('****');
  expect(obfuscateString('1234', { keepFirst: Number.NaN, keepLast: 1.9 })).toBe('***4');
});

it('flags short unmasked lines even when the rest of the output is masked', () => {
  const input = ref('abc\n123456789');
  const perLine = ref(true);
  const output = useObfuscateString(input, { keepFirst: 2, keepLast: 2, perLine });
  expect(hasUnchangedText(input.value, output.value, true)).toBe(true);
  perLine.value = false;
  expect(output.value).toBe('ab*********89');
  expect(hasUnchangedText(input.value, output.value, false)).toBe(false);
  expect(hasUnchangedText('abcdef\n\n', 'ab**ef\n\n', true)).toBe(false);
});
