import { describe, expect, it } from 'vitest';
import { formatChmodMode, parseChmodMode } from './chmod-mode';

describe('chmod import and special modes', () => {
  it('reads modes copied from ls and preserves uppercase special bits', () => {
    expect(formatChmodMode(parseChmodMode('drwxr-sr-T+')!)).toEqual({ octal: '3754', symbolic: 'rwxr-sr-T' });
    expect(formatChmodMode(parseChmodMode('0755')!)).toEqual({ octal: '755', symbolic: 'rwxr-xr-x' });
  });

  it('round-trips all 4,096 octal modes through the symbolic form', () => {
    for (let mask = 0; mask < 4096; mask++) {
      const octal = mask.toString(8).padStart(3, '0');
      const mode = parseChmodMode(octal)!;
      const result = formatChmodMode(mode);
      expect(result.octal).toBe(octal);
      expect(parseChmodMode(result.symbolic)).toEqual(mode);
    }
  });

  it('rejects invalid octal, broken mode strings, and a full ls listing', () => {
    for (const invalid of ['888', '11111', 'rwxrxt---', '-rwxr-xr-x 1 test sample']) {
      expect(parseChmodMode(invalid)).toBeUndefined();
    }
  });
});
