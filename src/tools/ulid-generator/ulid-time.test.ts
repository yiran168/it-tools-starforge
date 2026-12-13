import { describe, expect, it } from 'vitest';
import { readUlidTime } from './ulid-time';

describe('ULID time inspection', () => {
  it('accepts a valid ULID regardless of letter case', () => {
    expect(readUlidTime('  0000000001abcdefghjkmnpqrs  ')).toEqual({
      milliseconds: 1,
      utc: '1970-01-01T00:00:00.001Z',
    });
  });

  it('rejects out of range timestamps and non-Crockford characters', () => {
    expect(readUlidTime('80000000010000000000000000')).toBeUndefined();
    expect(readUlidTime('0000000001000000000000000I')).toBeUndefined();
  });
});
