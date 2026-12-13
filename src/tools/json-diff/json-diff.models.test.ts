import { describe, expect, it } from 'vitest';
import { parseJsonData, stringifyJson } from '../json-viewer/json-data';
import { diff, jsonPatch } from './json-diff.models';

describe('json-diff models', () => {
  describe('diff', () => {
    it('list object differences', () => {
      const obj = { a: 1, b: 2 };
      const newObj = { a: 1, b: 2, c: 3 };
      const result = diff(obj, newObj);

      expect(result).toEqual({
        key: '',
        type: 'object',
        children: [
          {
            key: 'a',
            type: 'value',
            value: 1,
            oldValue: 1,
            status: 'unchanged',
          },
          {
            key: 'b',
            type: 'value',
            value: 2,
            oldValue: 2,
            status: 'unchanged',
          },
          {
            key: 'c',
            type: 'value',
            value: 3,
            oldValue: undefined,
            status: 'added',
          },
        ],
        oldValue: { a: 1, b: 2 },
        value: { a: 1, b: 2, c: 3 },
        status: 'children-updated',
      });
    });

    it('list array differences', () => {
      const obj = [1, 2];
      const newObj = [1, 2, 3];
      const result = diff(obj, newObj);

      expect(result).toEqual({
        key: '',
        type: 'array',
        children: [
          {
            key: 0,
            type: 'value',
            value: 1,
            oldValue: 1,
            status: 'unchanged',
          },
          {
            key: 1,
            type: 'value',
            value: 2,
            oldValue: 2,
            status: 'unchanged',
          },
          {
            key: 2,
            type: 'value',
            value: 3,
            oldValue: undefined,
            status: 'added',
          },
        ],
        oldValue: [1, 2],
        value: [1, 2, 3],
        status: 'children-updated',
      });
    });
  });
});

it('exports escaped patch paths, removes array tails in reverse and handles type changes', () => {
  expect(jsonPatch(diff({ 'a/b~': [1, 2, 3], 'x': {} }, { 'a/b~': [4], 'x': null, 'y': [1] }))).toEqual([
    { op: 'replace', path: '/a~1b~0/0', value: 4 },
    { op: 'remove', path: '/a~1b~0/2' },
    { op: 'remove', path: '/a~1b~0/1' },
    { op: 'replace', path: '/x', value: null },
    { op: 'add', path: '/y', value: [1] },
  ]);
  expect(jsonPatch(diff([], {}))).toEqual([{ op: 'replace', path: '', value: {} }]);
  expect(jsonPatch(diff({}, { constructor: 'value' }))).toEqual([{ op: 'add', path: '/constructor', value: 'value' }]);
  expect(jsonPatch(diff(false, false))).toEqual([]);
});

it('can guard each destructive patch operation using the correct previous value', () => {
  const source = { 'a/b': [1, 2, 3], 'same': true };
  const destination = { 'a/b': [4], 'same': true, 'new': 'yes' };
  expect(jsonPatch(diff(source, destination, { onlyShowDifferences: true }), true)).toEqual([
    { op: 'test', path: '/a~1b/0', value: 1 },
    { op: 'replace', path: '/a~1b/0', value: 4 },
    { op: 'test', path: '/a~1b/2', value: 3 },
    { op: 'remove', path: '/a~1b/2' },
    { op: 'test', path: '/a~1b/1', value: 2 },
    { op: 'remove', path: '/a~1b/1' },
    { op: 'add', path: '/new', value: 'yes' },
  ]);
  expect(jsonPatch(diff(null, false), true)).toEqual([
    { op: 'test', path: '', value: null },
    { op: 'replace', path: '', value: false },
  ]);
});

it('treats unusual property names as data and derives exact numeric equivalence', () => {
  const left = parseJsonData('{"__wrapped__":true,"number":9007199254740993,"tiny":1e-500}', { preserveSpelling: false });
  const right = parseJsonData('{"__wrapped__":false,"number":9007199254740993.0,"tiny":10e-501}', { preserveSpelling: false });
  expect(jsonPatch(diff(left, right))).toEqual([{ op: 'replace', path: '/__wrapped__', value: false }]);
  const changed = parseJsonData('{"__wrapped__":true,"number":9007199254740994,"tiny":1e-500}', { preserveSpelling: false });
  expect(stringifyJson(jsonPatch(diff(left, changed), true))).toBe('[{"op":"test","path":"/number","value":9007199254740993},{"op":"replace","path":"/number","value":9007199254740994}]');
});
