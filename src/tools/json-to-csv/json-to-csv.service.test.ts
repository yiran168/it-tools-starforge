import { describe, expect, it } from 'vitest';
import { csvToJson } from '../csv-to-json/csv-to-json.service';
import { convertArrayToCsv, getHeaders, readRecords } from './json-to-csv.service';

describe('json-to-csv service', () => {
  describe('getHeaders', () => {
    it('extracts all the keys from the array of objects', () => {
      expect(getHeaders({ array: [{ a: 1, b: 2 }, { a: 3, c: 4 }] })).toEqual(['a', 'b', 'c']);
    });

    it('returns an empty array if the array is empty', () => {
      expect(getHeaders({ array: [] })).toEqual([]);
    });
  });

  describe('convertArrayToCsv', () => {
    it('converts an array of objects to a CSV string', () => {
      const array = [
        { a: 1, b: 2 },
        { a: 3, b: 4 },

      ];

      expect(convertArrayToCsv({ array })).toMatchInlineSnapshot(`
        "a,b
        1,2
        3,4"
      `);
    });

    it('converts an array of objects with different keys to a CSV string', () => {
      const array = [
        { a: 1, b: 2 },
        { a: 3, c: 4 },
      ];

      expect(convertArrayToCsv({ array })).toMatchInlineSnapshot(`
        "a,b,c
        1,2,
        3,,4"
      `);
    });

    it('when a value is null, it is converted to the string "null"', () => {
      const array = [
        { a: null, b: 2 },
      ];

      expect(convertArrayToCsv({ array })).toMatchInlineSnapshot(`
        "a,b
        null,2"
      `);
    });

    it('when a value is undefined, it is converted to an empty string', () => {
      const array = [
        { a: undefined, b: 2 },
        { b: 3 },
      ];

      expect(convertArrayToCsv({ array })).toMatchInlineSnapshot(`
        "a,b
        ,2
        ,3"
      `);
    });

    it('when a value contains a comma, it is wrapped in double quotes', () => {
      const array = [
        { a: 'hello, world', b: 2 },
      ];

      expect(convertArrayToCsv({ array })).toMatchInlineSnapshot(`
        "a,b
        \\"hello, world\\",2"
      `);
    });

    it('when a value contains a double quote, it is escaped with another double quote', () => {
      const array = [
        { a: 'hello "world"', b: 2 },
      ];

      expect(convertArrayToCsv({ array })).toBe('a,b\n"hello ""world""",2');
    });
    it('round-trips headers, nested fields and multiline values without backslash escapes', () => {
      const array = [{ 'a,b': 'x\r\ny', 'a"b': 'a"b', 'nested': { label: '森', tags: [1, 2] } }];
      expect(csvToJson(convertArrayToCsv({ array }))).toEqual([{ ...array[0], nested: JSON.stringify(array[0].nested) }]);
    });
    it('preserves empty single-column records, including missing inherited names', () => {
      const array: Record<string, unknown>[] = [{ constructor: '' }, {}, { constructor: 'x' }];
      expect(convertArrayToCsv({ array })).toBe('constructor\n""\n""\nx');
    });
    it('rejects invalid row shapes, blank column names and too many expanded cells', () => {
      expect(() => convertArrayToCsv({ array: [{}] })).toThrow('headers');
      expect(() => convertArrayToCsv({ array: [{ ' ': 1 }] })).toThrow('headers');
      expect(() => convertArrayToCsv({ array: JSON.parse('[null]') })).toThrow('rows');
      expect(() => convertArrayToCsv({ array: JSON.parse('{}') })).toThrow('rows');
      expect(() => convertArrayToCsv({ array: Array.from({ length: 320 }, (_, i) => ({ [i]: i })) })).toThrow('size');
    });
  });
});

it.each([';', '\t', '|'])('round-trips %s delimiters, quoted keys, line breaks, and empty fields', (separator) => {
  const array = [{ [`a${separator}b`]: `x${separator}y`, other: 'a\nb' }, { [`a${separator}b`]: '"', other: '' }];
  const csv = convertArrayToCsv({ array, separator, crlf: true });
  expect(csv).toContain('\r\n');
  expect(csvToJson(csv, separator)).toEqual(array);
  expect(convertArrayToCsv({ array, separator, header: false, crlf: true })).toBe(csv.slice(csv.indexOf('\r\n') + 2));
});

describe('record selection and controlled CSV export', () => {
  it('reads JSONL and nested object arrays without rounding IDs or decimals', () => {
    const text = '{"items":[{"id":9007199254740993,"exact":1.00,"extra":{"e":1e-900}}]}';
    const data = readRecords(text, { pointer: '/items' });
    expect(convertArrayToCsv({ array: data.array, columns: ['exact', 'id', 'extra'] }))
      .toBe('exact,id,extra\n1.00,9007199254740993,"{""e"":1e-900}"');
    const jsonl = readRecords('{"a":1}\n\n{"a":2}', { lines: true });
    expect(convertArrayToCsv({ array: jsonl.array })).toBe('a\n1\n2');
    expect(() => readRecords('{"a":1}\n\n{x}', { lines: true })).toThrow(expect.objectContaining({ line: 3 }));
    expect(() => readRecords('[1.02e500]')).toThrow('rows');
  });

  it('supports explicit columns, guards text and headers but leaves numeric negatives intact', () => {
    const array = [{ '=header': '+note', 'n': -42, 'id': '001', 'private': 'omitted' }];
    expect(convertArrayToCsv({ array, columns: ['id', '=header', 'n'], guard: true }))
      .toBe('id,\'=header,n\n001,\'+note,-42');
    expect(convertArrayToCsv({ array, columns: ['=header'] })).toBe('=header\n+note');
    expect(() => convertArrayToCsv({ array, columns: ['missing'] })).toThrow('headers');
    expect(() => convertArrayToCsv({ array, columns: ['id', 'id'] })).toThrow('headers');
  });
});
