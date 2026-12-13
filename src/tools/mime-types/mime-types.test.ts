import { expect, it } from 'vitest';
import { lookupMime } from './mime-types.service';

it('looks up local filenames, dotted extensions, and Content-Type values', () => {
  for (const input of ['.PDF', 'pdf', 'docs/paper.v2.PDF?version=3', 'C:\\docs\\paper.PDF']) {
    expect(lookupMime(input).preferred).toBe('application/pdf');
  }
  expect(lookupMime('Content-Type: TEXT/HTML; charset=UTF-8').entries.map(item => item.mimeType)).toEqual(['text/html']);
  expect(lookupMime('application/vnd.ms-excel').entries[0].extensions).toContain('xls');
  expect(lookupMime('file.missingextension').entries).toEqual([]);
  expect(lookupMime('constructor').preferred).toBe('');
});
