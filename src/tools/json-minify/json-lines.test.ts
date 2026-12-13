import { describe, expect, it } from 'vitest';
import { arrayToLines, linesToArray } from './json-lines';

describe('lossless JSON Lines', () => {
  it('converts nested arrays and keeps numeric spelling, quoted punctuation and repeated keys', () => {
    const lines = ['{"a":1,"a":2,"id":9007199254740993}', '[-0,[1.0000,1e+3000],null]', '"a,]b\\\\\\"[,]c"', 'false'];
    const text = `[${lines.join(',')}]`;
    expect(arrayToLines(text)).toBe(lines.join('\n'));
    expect(linesToArray(`\uFEFF\n${lines.join('\r\n  ')}\n \n`)).toBe(text);
  });
  it('reports the physical row, ignoring blank lines, and enforces strict JSON', () => {
    expect(() => linesToArray('\n \r\n{"n":1}\r\n{n:2}')).toThrow(expect.objectContaining({ line: 4 }));
    expect(() => arrayToLines('true')).toThrow('array');
    expect(linesToArray('')).toBe('[]');
    expect(arrayToLines('[]')).toBe('');
  });
});
