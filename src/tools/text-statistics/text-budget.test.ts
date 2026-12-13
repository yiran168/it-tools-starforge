import { describe, expect, it } from 'vitest';
import { fittingPrefix, parseBudget, writingDetails } from './text-budget';
import { getStringSizeInBytes } from './text-statistics.service';

describe('Unicode writing budgets', () => {
  it('never splits accented letters, emoji or CRLF to fill the last byte', () => {
    expect(fittingPrefix('A👩‍💻B', 'bytes', 11)).toEqual({ prefix: 'A', used: 1 });
    expect(fittingPrefix('A👩‍💻B', 'bytes', 12)).toEqual({ prefix: 'A👩‍💻', used: 12 });
    expect(fittingPrefix('e\u0301a', 'bytes', 2)).toEqual({ prefix: '', used: 0 });
    expect(fittingPrefix('x\r\ny', 'characters', 2)).toEqual({ prefix: 'x\r\n', used: 2 });
    expect(fittingPrefix('🇨🇳𠮷a', 'characters', 2)).toEqual({ prefix: '🇨🇳𠮷', used: 2 });
  });

  it('agrees with the platform UTF-8 encoder at every cutoff', () => {
    const sample = 'a\0é漢😀e\u0301\uD800末';
    for (let n = 1; n <= 32; n++) {
      const { prefix, used } = fittingPrefix(sample, 'bytes', n);
      expect(sample.startsWith(prefix)).toBe(true);
      expect(used).toBe(getStringSizeInBytes(prefix));
      expect(used).toBeLessThanOrEqual(n);
    }
  });

  it('reports honest code points, Han characters and blank-line paragraphs', () => {
    expect(writingDetails('')).toEqual({ codePoints: 0, han: 0, paragraphs: 0 });
    expect(writingDetails('星𠮷\nabc\n \n🌕')).toEqual({ codePoints: 10, han: 2, paragraphs: 2 });
    expect(writingDetails('👩‍💻e\u0301')).toEqual({ codePoints: 5, han: 0, paragraphs: 1 });
  });

  it('rejects fractional, negative or unsafe budgets', () => {
    expect(parseBudget(' 280 ')).toBe(280);
    for (const input of ['', '1.2', '1e6', '0', '-2', '9007199254740992']) {
      expect(parseBudget(input)).toBeUndefined();
    }
  });
});
