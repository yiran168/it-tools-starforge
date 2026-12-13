import { expect, it } from 'vitest';
import { normalizeList } from './email-normalizer.service';

const raw = 'A.B+news@gmail.com\r\ninvalid\r\nab@googlemail.com\nZ@example.com';
it('preserves input order, duplicates and parse errors by default', () => {
  expect(normalizeList(raw)).toEqual({
    output: 'ab@gmail.com\nUnable to parse email: invalid\nab@gmail.com\nz@example.com',
    errors: [2],
    duplicates: 1,
    distinct: 2,
  });
});
it('deduplicates after normalization and reports the original line numbers', () => {
  const result = normalizeList(raw, true, true);
  expect(result.output).toBe('ab@gmail.com\nz@example.com');
  expect(result.errors).toEqual([2]);
  expect(normalizeList('').errors).toEqual([]);
});
