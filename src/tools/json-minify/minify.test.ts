import { expect, it } from 'vitest';
import { minifyJson } from './minify';

it('preserves strict JSON number tokens, duplicate keys, quotes and whitespace inside strings', () => {
  expect(minifyJson(' { "n": 9007199254740993, "n": 2.300e-03, "v": "a \\" b" } '))
    .toBe('{"n":9007199254740993,"n":2.300e-03,"v":"a \\" b"}');
  expect(minifyJson(' false ')).toBe('false');
  expect(minifyJson(' null ')).toBe('null');
});
it('accepts JSON5 optionally and never silently turns Infinity into null', () => {
  expect(minifyJson('{foo: 1,}')).toBe('{"foo":1}');
  expect(() => minifyJson('{foo: 1,}', true)).toThrow();
  expect(() => minifyJson('{foo: Infinity}')).toThrow();
});

it('rejects an unsafe unquoted JSON5 ID instead of rounding it', () => {
  expect(() => minifyJson('{id:9007199254740993}')).toThrow('number');
});
