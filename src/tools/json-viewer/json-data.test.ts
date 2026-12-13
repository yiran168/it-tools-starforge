import { describe, expect, it } from 'vitest';
import { ExactNumber, parseJsonData, stringifyJson } from './json-data';
import { childPointer, displayKey, navigationKeys, parentPointer } from './json-navigation';
import { formatJson, resolvePointer } from './json.models';

describe('JSON data, without precision loss or marker collisions', () => {
  it('preserves number spelling while sorting, selecting and indenting', () => {
    const rawJson = '{"z":1.00,"a":[-0,9007199254740993,1.234567890123456789,1.23e+3000]}';
    expect(formatJson({ rawJson, indentSize: 0 })).toBe('{"a":[-0,9007199254740993,1.234567890123456789,1.23e+3000],"z":1.00}');
    expect(formatJson({ rawJson, pointer: '/a/1' })).toBe('9007199254740993');
    expect(formatJson({ rawJson, pointer: '/a/3' })).toBe('1.23e+3000');
    expect(() => formatJson({ rawJson, pointer: '/a/3/source' })).toThrow('missing');
  });

  it('does not confuse real strings, escaped keys or objects with protected numbers', () => {
    const text = '{"n2":"n3", "s4":"s5", "list":["n85", "1.0", {"source":"1.0"}], "q\\\"":"\\u006e7", "__proto__":-0}';
    const value = parseJsonData(text);
    expect(stringifyJson(value)).toBe('{"n2":"n3","s4":"s5","list":["n85","1.0",{"source":"1.0"}],"q\\\"":"n7","__proto__":-0}');
    expect(stringifyJson(parseJsonData('"n1.0"'))).toBe('"n1.0"');
    expect(stringifyJson(parseJsonData('"s1.0"'))).toBe('"s1.0"');
  });

  it('retains JSON5 compatibility and rejects dangerous silent coercions', () => {
    expect(stringifyJson(parseJsonData('{ok:true,}'))).toBe('{"ok":true}');
    expect(() => parseJsonData('{ok:true,}', { strict: true })).toThrow();
    expect(() => parseJsonData('{n: Infinity}')).toThrow('number');
    expect(() => parseJsonData('{n: 9007199254740993}')).toThrow('number');
    expect(() => parseJsonData('{"x":1.0,,"y":1}')).toThrow();
  });

  it('uses decimal equivalence for comparisons but never conflates adjacent large IDs', () => {
    const data = (text: string) => parseJsonData(text, { preserveSpelling: false });
    expect(data('1.000')).toBe(1);
    expect(data('1e-1')).toBe(0.1);
    expect(data('9007199254740993')).not.toEqual(data('9007199254740992'));
    expect(data('0.123456789012345678912345')).toBeInstanceOf(ExactNumber);
    expect(data('1e-99999')).toBeInstanceOf(ExactNumber);
  });

  it('keeps escaped pointer keys, special object names and array indexes navigable', () => {
    const data = parseJsonData('{"a/b~":{"":0, "x":true},"__proto__":[1,2]}');
    const path = childPointer(childPointer('', 'a/b~'), '');
    expect(path).toBe('/a~1b~0/');
    expect(parentPointer(path)).toBe('/a~1b~0');
    expect(resolvePointer(data, path)).toBe(0);
    expect(navigationKeys(resolvePointer(data, '/__proto__'))).toEqual(['0', '1']);
    expect(navigationKeys(parseJsonData('1e-700'))).toEqual([]);
    expect(displayKey('\u202E')).toBe('"\\u202e"');
  });
});
