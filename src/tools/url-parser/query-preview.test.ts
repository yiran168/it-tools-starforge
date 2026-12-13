import { describe, expect, it } from 'vitest';
import { extraQueryRow, previewUrl, queryRows } from './query-preview';

describe('URL query preview', () => {
  it('preserves duplicate order, empty values, bare keys, raw escaping and the fragment', () => {
    const input = new URL('https://example.test/?a=a%20b&a=two+words&empty=&flag&=value&b=%2f#q?x=1');
    const rows = queryRows(input);
    expect(rows.map(({ name, value }) => [name, value])).toEqual([
      ['a', 'a b'], ['a', 'two words'], ['empty', ''], ['flag', ''], ['', 'value'], ['b', '/'],
    ]);
    rows[1].keep = false;
    expect(previewUrl(input, rows)).toBe('https://example.test/?a=a%20b&empty=&flag&=value&b=%2f#q?x=1');
    expect(input.searchParams.getAll('a')).toEqual(['a b', 'two words']);
  });

  it('only recognizes explicit tracker keys and can keep credentials by choice', () => {
    const url = new URL('https://me:demo@example.test:3000/path?utm_Medium=a&GCLID=x&%75tm_source=b&ref=1&id=2#section');
    const rows = queryRows(url);
    expect(rows.map(row => row.tracking)).toEqual([true, true, true, false, false]);
    rows.forEach(row => row.keep = !row.tracking);
    expect(previewUrl(url, rows)).toBe('https://example.test:3000/path?ref=1&id=2#section');
    expect(previewUrl(url, rows, { credentials: true, fragment: false })).toBe('https://me:demo@example.test:3000/path?ref=1&id=2');
    expect(previewUrl(url, queryRows(url), { credentials: true })).toBe(url.href);
  });

  it('appends Unicode safely without letting ampersands, # or + escape the new field', () => {
    const url = new URL('https://example.test/a??k=1&flag&&#tail');
    const rows = queryRows(url);
    expect(rows[0].name).toBe('?k');
    expect(previewUrl(url, rows)).toBe(url.href);
    rows.push(extraQueryRow('星 月', 'x+&y=#'));
    expect(previewUrl(url, rows)).toBe('https://example.test/a??k=1&flag&%E6%98%9F+%E6%9C%88=x%2B%26y%3D%23#tail');
    rows.forEach(row => row.keep = false);
    expect(previewUrl(url, rows)).toBe('https://example.test/a#tail');
  });
});
