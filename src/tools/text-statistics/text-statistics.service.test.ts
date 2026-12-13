import { describe, expect, it } from 'vitest';
import { getStringSizeInBytes, textStatistics } from './text-statistics.service';

describe('text-statistics', () => {
  describe('getStringSizeInBytes', () => {
    it('should return the size of a string in bytes', () => {
      expect(getStringSizeInBytes('')).toEqual(0);
      expect(getStringSizeInBytes('a')).toEqual(1);
      expect(getStringSizeInBytes('aa')).toEqual(2);
      expect(getStringSizeInBytes('😀')).toEqual(4);
      expect(getStringSizeInBytes('aaaaaaaaaa')).toEqual(10);
    });
  });
});

it('counts visible characters separately from UTF-16 units and UTF-8 bytes', () => {
  expect(textStatistics('👩‍💻e\u0301')).toEqual({ characters: 2, codeUnits: 7, bytes: 14, words: 1, lines: 1 });
});

it('counts only non-whitespace runs and handles mixed line breaks', () => {
  expect(textStatistics(' \t \n').words).toBe(0);
  expect(textStatistics('  abc  \r\ndef\r\n \r\u2028')).toMatchObject({ words: 2, lines: 5 });
  expect(textStatistics('')).toMatchObject({ words: 0, lines: 0, characters: 0 });
});
