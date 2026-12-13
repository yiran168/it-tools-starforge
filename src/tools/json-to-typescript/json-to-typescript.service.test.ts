import { describe, expect, it } from 'vitest';
import { jsonToTypescript } from './json-to-typescript.service';

describe('jsonToTypescript', () => {
  it('infers unions, optional fields, and nested arrays', () => {
    const output = jsonToTypescript('[{"id":1,"ok":true,"list":[null]},{"id":"two","list":[1,2]}]');
    expect(output).toContain('id: number | string;');
    expect(output).toContain('ok?: boolean;');
    expect(output).toContain('list: Array<null | number>;');
  });
  it('escapes arbitrary JSON keys and handles empty samples', () => {
    expect(jsonToTypescript('{"x-y":[]}')).toContain('"x-y": Array<unknown>;');
    expect(jsonToTypescript('{"__proto__":null}')).toContain('__proto__: null;');
    expect(jsonToTypescript('{}')).toContain('Record<string, unknown>');
    expect(jsonToTypescript('false')).toBe('export type Root = boolean;');
  });
  it('escapes separators and quote characters while keeping nested arrays aligned', () => {
    const key = 'a" b\u2028c';
    const value = [{ rows: [{ [key]: 42 }, {}] }, { rows: [null] }];
    const result = jsonToTypescript(JSON.stringify(value));
    expect(result).toContain('\n  rows: Array<null | {\n    "a\\" b\\u2028c"?: number;\n  }>;\n}>;');
  });
  it('fails on malformed, excessively deep or oversized JSON', () => {
    expect(() => jsonToTypescript('{')).toThrow(SyntaxError);
    expect(() => jsonToTypescript('['.repeat(40) + ']'.repeat(40))).toThrow('depth');
    expect(() => jsonToTypescript(' '.repeat(200_001))).toThrow('size');
  });
});

it('accepts a Unicode BOM and escapes invisible direction controls in generated code', () => {
  const output = jsonToTypescript('\uFEFF{"a\u202Eb\u2066": 1, "旅行": true}');
  expect(output).toContain('"a\\u202eb\\u2066": number;');
  expect(output).toContain('"旅行": boolean;');
});

it('allows inherited Object members when only some samples override them', () => {
  const mixed = jsonToTypescript('[{"constructor":1},{"toString":false}]');
  expect(mixed).toContain('constructor?: number | Object["constructor"];');
  expect(mixed).toContain('toString?: boolean | Object["toString"];');
  expect(jsonToTypescript('{"constructor":null}')).toContain('constructor: null;');
});

it('infers a reusable readonly item type with optional and quoted fields', () => {
  const output = jsonToTypescript('[{"state":"ok","a-b":["one"]},{"state":"busy","empty":{}}]', {
    name: 'Job', readonly: true, literals: true, itemType: true,
  });
  expect(output).toContain('export type Job = {');
  expect(output).toContain('readonly state: "ok" | "busy";');
  expect(output).toContain('readonly "a-b"?: ReadonlyArray<"one">;');
  expect(output).toContain('readonly empty?: Readonly<Record<string, unknown>>;');
});

it('rejects invalid or shadowing names and never inserts unescaped literal content', () => {
  for (const name of ['interface', 'A B', 'Object', 'Array', 'Record', 'X;', 'A'.repeat(81)]) {
    expect(() => jsonToTypescript('[]', { name })).toThrow('name');
  }
  for (const input of ['null', '{}', '[]']) {
    expect(() => jsonToTypescript(input, { itemType: true })).toThrow('items');
  }
  expect(jsonToTypescript(JSON.stringify('n"\u202E\n'), { literals: true })).toBe('export type Root = "n\\"\\u202e\\n";');
  expect(jsonToTypescript(JSON.stringify(Array.from({ length: 13 }, (_, i) => `n${i}`)), { literals: true })).toBe('export type Root = Array<string>;');
  expect(jsonToTypescript(JSON.stringify('a'.repeat(81)), { literals: true })).toBe('export type Root = string;');
});
