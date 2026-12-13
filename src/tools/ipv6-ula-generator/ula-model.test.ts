import { describe, expect, it } from 'vitest';
import { derivedUla, modifiedEui64, randomUla } from './ula-model';

describe('private IPv6 prefixes', () => {
  it('normalizes MACs and inserts and flips the EUI-64 bits', () => {
    expect(modifiedEui64('20:37:06:12:34:56')).toBe('223706fffe123456');
    expect(modifiedEui64('2037.0612.3456')).toBe('223706fffe123456');
    expect(modifiedEui64('not a mac')).toBeUndefined();
  });

  it('hashes 64-bit NTP time plus EUI-64 and formats a /48 prefix', () => {
    expect(derivedUla('20:37:06:12:34:56', 0)).toBe('fd19:eafc:50e3');
    expect(derivedUla('20:37:06:12:34:56', 1)).not.toBe('fd19:eafc:50e3');
    expect(randomUla(Uint8Array.of(1, 2, 3, 4, 5))).toBe('fd01:0203:0405');
  });
});
