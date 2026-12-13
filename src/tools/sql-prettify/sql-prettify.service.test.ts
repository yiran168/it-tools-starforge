import { expect, it } from 'vitest';
import { formatQuery } from './sql-prettify.service';

it('returns a bounded error with a position, never stale SQL or raw query fragments', () => {
  expect(formatQuery("select 'unfinished")).toEqual({
    error: true, output: '', location: { line: 1, column: 8 },
  });
  expect(formatQuery('select x from (').error).toBe(true);
  expect(formatQuery(' \n ')).toEqual({ error: false, output: '', location: null });
});

it('recovers when a query is completed and preserves literal spaces and precision', () => {
  const result = formatQuery("select 'A  B' AS x, 12.000 AS y;", { keywordCase: 'upper' });
  expect(result.error).toBe(false);
  expect(result.output).toContain("SELECT\n  'A  B' AS x");
  expect(result.output).toContain('12.000 AS y');
});

it('can recover by switching to the matching dialect', () => {
  const query = 'select [foo] from t';
  expect(formatQuery(query, { language: 'sql' }).error).toBe(true);
  expect(formatQuery(query, { language: 'tsql' }).output).toContain('[foo]');
});
