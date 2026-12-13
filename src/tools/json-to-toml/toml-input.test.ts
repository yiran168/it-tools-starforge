import { expect, it } from 'vitest';
import { prepareToml } from './toml-input';

it('sorts nested tables recursively without altering arrays or input', () => {
  const value = { z: [{ b: false, a: 0 }, 'two'], a: 'first' };
  expect(JSON.stringify(prepareToml(value, true))).toBe('{"a":"first","z":[{"a":0,"b":false},"two"]}');
  expect(Object.keys(value)).toEqual(['z', 'a']);
  expect(prepareToml(value, false)).toEqual(value);
});
it('requires a table and catches values that would silently disappear', () => {
  expect(() => prepareToml([], false)).toThrow('root');
  expect(() => prepareToml({ a: [{ b: null }] }, false)).toThrow('null');
});
