import { describe, expect, it } from 'vitest';
import { bestText, contrastRatio, displayRatio, normalizeHex, suggestTextColor } from './contrast-checker.service';

describe('contrast checker', () => {
  it('recognizes 3- and 6-digit hex, rejecting transparency and bad input', () => {
    expect(normalizeHex(' #DeF ')).toBe('#ddeeff');
    expect(normalizeHex('ABCDEF')).toBe('#abcdef');
    expect(normalizeHex('#abcdef00')).toBe('');
    expect(normalizeHex('#abc;')).toBe('');
  });
  it('calculates relative luminance without rounding near a threshold', () => {
    expect(contrastRatio('#000', '#fff')).toBe(21);
    expect(contrastRatio('#fff', '#fff')).toBe(1);
    expect(contrastRatio('#777', '#fff')).toBeCloseTo(4.478, 3);
    expect(contrastRatio('#777', '#fff')).toBeLessThan(4.5);
    expect(contrastRatio('#fff', '#767676')).toBeGreaterThan(4.5);
  });
  it('does not round a failing ratio up to a passing label', () => {
    expect(displayRatio(contrastRatio('#747c32', '#fff'))).toBe('< 4.50');
    expect(displayRatio(2.9999)).toBe('< 3.00');
    expect(displayRatio(6.9999)).toBe('< 7.00');
    expect(displayRatio(4.5)).toBe('4.50');
  });
  it('keeps color where possible while achieving the target', () => {
    expect(suggestTextColor('#777', '#fff', 4.5)).toBe('#767676');
    expect(suggestTextColor('#333', '#000', 4.5)).toBe('#757575');
    expect(suggestTextColor('#f30', '#fff', 4.5)).toMatch(/^#[a-f\d]{6}$/);
    expect(contrastRatio(suggestTextColor('#f30', '#fff', 4.5)!, '#fff')).toBeGreaterThanOrEqual(4.5);
    expect(suggestTextColor('#777', '#777', 7)).toBeNull();
    expect(suggestTextColor('#ABC', '#000', 4.5)).toBe('#aabbcc');
    expect(suggestTextColor('#fff', '#000', Number.POSITIVE_INFINITY)).toBeNull();
  });
  it('picks a high-contrast text color', () => {
    expect(bestText('#000')).toBe('#ffffff');
    expect(bestText('#fff')).toBe('#000000');
  });
});
