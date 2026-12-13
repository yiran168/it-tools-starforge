import { describe, expect, it } from 'vitest';
import { uuidV7 } from './uuid-v7';

describe('UUID v7', () => {
  it('encodes the timestamp, version and variant without mutating input randomness', () => {
    const random = new Uint8Array(16).fill(255);
    expect(uuidV7(0x010203040506, random)).toBe('01020304-0506-7fff-bfff-ffffffffffff');
    expect(random.every(byte => byte === 255)).toBe(true);
    expect(uuidV7(0, new Uint8Array(16))).toBe('00000000-0000-7000-8000-000000000000');
  });

  it('rejects out-of-range time values and invalid entropy lengths', () => {
    for (const time of [-1, 1.1, 2 ** 48]) {
      expect(() => uuidV7(time, new Uint8Array(16))).toThrow(RangeError);
    }
    expect(() => uuidV7(0, new Uint8Array(15))).toThrow(RangeError);
  });
});
