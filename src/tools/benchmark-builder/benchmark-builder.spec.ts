import { describe, expect, it } from 'vitest';
import { arrayToMarkdownTable, rankSuites } from './benchmark-builder.models';

describe('benchmark ranking', () => {
  const suites = [
    { title: 'Empty', data: [null, Number.NaN, Number.POSITIVE_INFINITY] },
    { title: 'Latency', data: [4, 0, null, 2, 2] },
    { title: 'Throughput', data: [5, 99, 1] },
  ];

  it('ignores empty suites, but not zero measurements', () => {
    const ranking = rankSuites(suites, false);
    expect(ranking).toHaveLength(2);
    expect(ranking[0]).toEqual({ title: 'Latency', size: 4, median: 2, mean: 2, variance: 2 });
    expect(rankSuites([{ title: 'A', data: [0] }], false)[0].mean).toBe(0);
  });

  it('ranks higher means first for throughput without reordering input', () => {
    expect(rankSuites(suites, true)[0]).toMatchObject({ title: 'Throughput', median: 5 });
    expect(suites[2].data).toEqual([5, 99, 1]);
  });

  it('keeps Markdown cells intact for pipes and line breaks', () => {
    expect(arrayToMarkdownTable({ data: [{ title: 'a|b\nc' }] })).toContain('| a\\|b c |');
  });
});
