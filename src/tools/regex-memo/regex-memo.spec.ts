import { describe, expect, it } from 'vitest';
import reference from './regex-memo.content.md?raw';
import { filterReference, indexReference } from './regex-memo.service';

const rows = indexReference(reference);

describe('offline expression guide', () => {
  it('indexes the entire guide including rows with multiple examples', () => {
    expect(rows.length).toBeGreaterThan(40);
    expect(filterReference(rows, 'normal DIGIT').some(row => row.patterns.includes('[0-9]'))).toBe(true);
    expect(filterReference(rows, 'named group')[0].patterns).toEqual(['(?<word>foo)']);
  });

  it('distinguishes upper and lower case escapes', () => {
    expect(filterReference(rows, '\\d')[0].patterns).toContain('\\d');
    expect(filterReference(rows, '\\D')[0].patterns).toContain('\\D');
    expect(filterReference(rows, '\\D')).toHaveLength(1);
  });

  it('copies literal pipes, alternation and whitespace without Markdown escaping', () => {
    expect(filterReference(rows, 'literal pipe')[0].patterns).toEqual(['\\|']);
    expect(filterReference(rows, 'foo|bar')[0].patterns).toEqual(['foo|bar']);
    expect(rows.some(row => row.patterns.includes(' '))).toBe(true);
  });
});
