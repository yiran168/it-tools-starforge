import { expect, it } from 'vitest';
import { decodeJwt, numericDate, timeStatus } from './jwt-parser.service';

it('checks expiration and not-before boundaries without asserting authenticity', () => {
  const dates = { nbf: 100, exp: 200 };
  expect(timeStatus(dates, 99999)).toBe('early');
  expect(timeStatus(dates, 100000)).toBe('beforeExpiry');
  expect(timeStatus(dates, 200000)).toBe('expired');
  expect(timeStatus({}, 0)).toBe('missing');
  expect(timeStatus({ exp: 0 }, 0)).toBe('expired');
  expect(timeStatus({ exp: 2, nbf: 2 }, 0)).toBe('conflict');
});

it('displays UTC dates, rejects non-numeric timestamps and malformed inputs', () => {
  expect(numericDate(0)?.toISOString()).toBe('1970-01-01T00:00:00.000Z');
  for (const exp of [null, '0', 1e40]) {
    expect(timeStatus({ exp }, 0)).toBe('invalid');
  }
  expect(() => decodeJwt({ jwt: 'not a token' })).toThrow();
});
