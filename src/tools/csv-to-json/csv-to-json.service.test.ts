import { describe, expect, it } from 'vitest';
import { cellValue, csvToJson, detectDelimiter } from './csv-to-json.service';

describe('csvToJson', () => {
  it('preserves BOM-prefixed CSV, multiline values, quotes, leading zeros and empty fields', () => {
    const rows = csvToJson('\uFEFFid,name,note,tail\r\n001,"Kyoto, JP","say ""hi""\nagain",\r\n');
    expect(rows).toEqual([{ id: '001', name: 'Kyoto, JP', note: 'say "hi"\nagain', tail: '' }]);
  });
  it('accepts tabs, semicolons and headerless input', () => {
    expect(csvToJson('0\t', '\t', false)).toEqual([{ column_1: '0', column_2: '' }]);
    expect(csvToJson('\nid;ok\n3;true', ';')).toEqual([{ id: '3', ok: 'true' }]);
    expect(csvToJson('one\n""')).toEqual([{ one: '' }]);
    expect(csvToJson('')).toEqual([]);
  });
  it('rejects incomplete or ambiguous data', () => {
    expect(() => csvToJson('x,x\n1,2')).toThrow('header');
    expect(() => csvToJson('a,b\n1')).toThrow('columns');
    expect(() => csvToJson('a\n"x')).toThrow('quote');
    expect(() => csvToJson('a\n"x"y')).toThrow('quote');
    expect(() => csvToJson('a'.repeat(1_000_001))).toThrow('size');
  });
  it('identifies malformed logical records, including multiline quoted cells', () => {
    expect(() => csvToJson('x,y\n1,"Hello\nworld"\n2')).toThrow(expect.objectContaining({ record: 3 }));
    expect(() => csvToJson('key\n"broken')).toThrow(expect.objectContaining({ record: 2 }));
  });
  it('handles special property names as plain data', () => {
    expect(JSON.stringify(csvToJson('__proto__\nsafe'))).toBe('[{"__proto__":"safe"}]');
  });
});

it('preserves empty trailing fields, quote runs and values resembling property names', () => {
  expect(csvToJson('constructor,__proto__,toString,tail\r"""""""",x,"y\r\nz",\r')).toEqual([
    { constructor: '"""', ['__proto__']: 'x', toString: 'y\r\nz', tail: '' },
  ]);
  expect(csvToJson(',\r\n,', ',', false)).toEqual([
    { column_1: '', column_2: '' }, { column_1: '', column_2: '' },
  ]);
});

it('limits expanded header cost and counts empty cells in the cell limit', () => {
  expect(() => csvToJson(`${'a'.repeat(1000)}\n${'1\n'.repeat(4000)}`)).toThrow('size');
  expect(() => csvToJson(','.repeat(100000), ',', false)).toThrow('size');
});

it('detects separators outside quoted fields and leaves ambiguous tables alone', () => {
  expect(detectDelimiter('id;notes\r\n001;"hi,\nworld"')).toBe(';');
  expect(detectDelimiter('"hello, there"\tname\n\tone')).toBe('\t');
  expect(detectDelimiter('a|b|c\n1|2|3')).toBe('|');
  expect(detectDelimiter('a;b,c\n1;2,3')).toBeUndefined();
  expect(detectDelimiter('not a table')).toBeUndefined();
});

it('infers only explicitly enabled, safe scalar values', () => {
  const cells = ['001', '1.0', '-0', '1234567890123456789', 'false', 'true', 'null', '-12.5', '', '42'];
  expect(cells.map(v => cellValue(v, true, true))).toEqual(['001', '1.0', '-0', '1234567890123456789', false, true, null, -12.5, null, 42]);
  expect(cells.map(v => cellValue(v, false, false))).toEqual(cells);
});
