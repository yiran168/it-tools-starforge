import { expect, it } from 'vitest';
import { decodeValue, encodeValue } from './url-encoder.service';

it('keeps component encoding as default and supports form fields', () => {
  const value = ' a+b=🌙&~!*()\' ';
  expect(encodeValue(value)).toBe(encodeURIComponent(value));
  expect(encodeValue(value, true)).toBe(new URLSearchParams({ a: value }).toString().slice(2));
  expect(decodeValue('a+b')).toBe('a+b');
  expect(decodeValue(encodeValue(value, true), true)).toBe(value);
  expect(() => decodeValue('%FF', true)).toThrow();
});
