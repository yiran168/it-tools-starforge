import { describe, expect, it } from 'vitest';
import { normalizeMacLookup } from './mac-lookup';

describe('MAC vendor address parsing', () => {
  it('accepts common formats with the same canonical prefix', () => {
    for (const value of ['20:37:06:12:34:56', '20-37-06-12-34-56', '2037.0612.3456', '203706123456']) {
      expect(normalizeMacLookup(value)).toEqual({ address: '20:37:06:12:34:56', prefix: '203706', local: false, multicast: false });
    }
    expect(normalizeMacLookup('20:37:06')?.prefix).toBe('203706');
  });

  it('distinguishes local and group addresses and rejects malformed input', () => {
    expect(normalizeMacLookup('02aabbccddee')?.local).toBe(true);
    expect(normalizeMacLookup('01:00:5e')?.multicast).toBe(true);
    expect(normalizeMacLookup('20:37-06')).toBeUndefined();
    expect(normalizeMacLookup('20370612foo')).toBeUndefined();
  });
});
