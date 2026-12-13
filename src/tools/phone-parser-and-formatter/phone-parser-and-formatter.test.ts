import { expect, it } from 'vitest';
import { inspectPhone, phoneHint } from './phone-parser-and-formatter.service';

it('accepts dotted numbers and round-trips an extension in a tel URI', () => {
  const result = inspectPhone('202.555.0145 ext. 42', 'US');
  expect(result.issue).toBeUndefined();
  expect(result.parsed?.number).toBe('+12025550145');
  const uri = result.parsed!.format('RFC3966');
  expect(uri).toBe('tel:+12025550145;ext=42');
  expect(inspectPhone(uri, 'FR').parsed?.ext).toBe('42');
  expect(inspectPhone('TEL:+1-202-555-0145;ext=42', 'US').parsed?.ext).toBe('42');
});

it('separates empty input, bad text, short numbers and unknown country codes', () => {
  expect(inspectPhone('', 'US').issue).toBeUndefined();
  expect(inspectPhone('call +1 202 555 0145', 'US').parsed).toBeUndefined();
  expect(inspectPhone('202', 'US').issue).toBe('TOO_SHORT');
  expect(inspectPhone('+999012345', 'US').issue).toBe('INVALID_COUNTRY');
  expect(phoneHint('TOO_SHORT', true)).toContain('过短');
});
