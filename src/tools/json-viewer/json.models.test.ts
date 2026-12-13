import { describe, expect, it } from 'vitest';
import { formatJson, sortObjectKeys } from './json.models';

describe('json models', () => {
  describe('sortObjectKeys', () => {
    it('the object keys are recursively sorted alphabetically', () => {
      expect(JSON.stringify(sortObjectKeys({ b: 2, a: 1 }))).to.deep.equal(JSON.stringify({ a: 1, b: 2 }));

      expect(JSON.stringify(sortObjectKeys({ b: 2, a: 1, d: { j: 7, a: [{ z: 9, y: 8 }] }, c: 3 }))).to.deep.equal(
        JSON.stringify({ a: 1, b: 2, c: 3, d: { a: [{ y: 8, z: 9 }], j: 7 } }),
      );
    });
  });
  it.each(['false', 'null', '0', '""'])('formats the JSON scalar %s without losing its value', (rawJson) => {
    expect(formatJson({ rawJson })).toBe(rawJson);
  });

  it('preserves an own __proto__ data key when sorting nested objects', () => {
    const rawJson = '{"z":0,"a":{"b":1,"__proto__":{"x":2}}}';
    expect(formatJson({ rawJson, indentSize: 0 })).toBe('{"a":{"__proto__":{"x":2},"b":1},"z":0}');
  });
});

describe('JSON Pointer subtree formatting', () => {
  const rawJson = '{"items":[{"z":0,"a":false}],"a/b":{"~":null},"":"empty","~1":"escaped"}';
  it('selects nested items before sorting and formatting them', () => {
    expect(formatJson({ rawJson, pointer: '/items/0', indentSize: 0 })).toBe('{"a":false,"z":0}');
    expect(formatJson({ rawJson, pointer: '/items/0/a' })).toBe('false');
    expect(formatJson({ rawJson, pointer: '/a~1b/~0' })).toBe('null');
    expect(formatJson({ rawJson, pointer: '/' })).toBe('"empty"');
    expect(formatJson({ rawJson, pointer: '/~01' })).toBe('"escaped"');
    expect(formatJson({ rawJson, pointer: '', sortKeys: false, indentSize: 0 })).toBe(rawJson);
  });
  it.each(['items', '/~2'])('reports invalid syntax for %s', (pointer) => {
    expect(() => formatJson({ rawJson, pointer })).toThrow('syntax');
  });
  it.each(['/items/length', '/items/01', '/items/1', '/items/-', '/items/0/a/0', '/unknown'])('reports missing values for %s', (pointer) => {
    expect(() => formatJson({ rawJson, pointer })).toThrow('missing');
  });
});
