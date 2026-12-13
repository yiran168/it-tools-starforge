import { describe, expect, it } from 'vitest';
import { availableZones, worldTime, zoneFormatter } from './world-time';

describe('world time for an instant', () => {
  it('correctly represents the skipped hour and identifies repeated hours by their offsets', () => {
    const ny = zoneFormatter('America/New_York');
    expect(worldTime(new Date('2025-03-09T06:59:59.999Z'), ny)).toBe('2025-03-09 01:59:59.999 UTC-05:00');
    expect(worldTime(new Date('2025-03-09T07:00:00Z'), ny)).toBe('2025-03-09 03:00:00.000 UTC-04:00');
    expect(worldTime(new Date('2025-11-02T05:30:00Z'), ny)).toBe('2025-11-02 01:30:00.000 UTC-04:00');
    expect(worldTime(new Date('2025-11-02T06:30:00Z'), ny)).toBe('2025-11-02 01:30:00.000 UTC-05:00');
  });

  it('supports fractional offsets, ISO year zero and midnight crossing', () => {
    const instant = new Date('2026-12-31T18:15:00.100Z');
    expect(worldTime(instant, zoneFormatter('Asia/Kathmandu'))).toBe('2027-01-01 00:00:00.100 UTC+05:45');
    expect(worldTime(new Date('0000-01-04T00:00:00Z'), zoneFormatter('UTC'))).toBe('0000-01-04 00:00:00.000 UTC+00:00');
  });

  it('rejects invalid dates and zones rather than silently using local time', () => {
    expect(worldTime(new Date(Number.NaN), zoneFormatter('UTC'))).toBe('');
    expect(worldTime(new Date(), zoneFormatter('Not/Here'))).toBe('');
    const zones = availableZones();
    expect(zones).toContain('Asia/Shanghai');
    expect(new Set(zones).size).toBe(zones.length);
  });
});
