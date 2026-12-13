import { describe, expect, it } from 'vitest';
import { abbreviateWords, generateNumeronym } from './numeronym-generator.service';

describe('numeronym-generator service', () => {
  describe('generateNumeronym', () => {
    it('a numeronym of a word is the first letter, the number of letters between the first and the last letter, and the last letter', () => {
      expect(generateNumeronym('internationalization')).toBe('i18n');
      expect(generateNumeronym('accessibility')).toBe('a11y');
      expect(generateNumeronym('localization')).toBe('l10n');
    });
    it('a numeronym of a word with 3 letters is the word itself', () => {
      expect(generateNumeronym('abc')).toBe('abc');
    });
  });
});

it('keeps grapheme clusters intact at both ends', () => {
  expect(generateNumeronym('👩🏽‍💻abc🏁')).toBe('👩🏽‍💻3🏁');
  expect(generateNumeronym('e\u0301ab')).toBe('e\u0301ab');
});

it('can abbreviate words independently without changing separators', () => {
  expect(abbreviateWords('accessibility,  localization!')).toBe('a11y,  l10n!');
});
