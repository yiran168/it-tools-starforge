import { describe, expect, it } from 'vitest';
import { estimate, formatMsDuration } from './eta-calculator.service';

describe('progress estimate', () => {
  const job = { total: 100, completed: 80, rate: 5, interval: 3, multiplier: 60000, start: 0 };

  it('projects only unfinished work, including at the Unix epoch', () => {
    expect(estimate(job)).toEqual({ remaining: 20, duration: 720000, end: new Date(720000) });
    expect(estimate({ ...job, completed: 100 })?.duration).toBe(0);
    expect(formatMsDuration(0)).toBe('0 ms');
  });

  it('rounds submillisecond work up', () => {
    expect(estimate({ ...job, multiplier: 1, interval: 0.01 })?.duration).toBe(1);
    expect(formatMsDuration(1)).toBe('1 ms');
  });

  it('rejects empty fields, invalid progress, impossible dates and zero rates', () => {
    for (const update of [{ start: null }, { interval: null }, { rate: 0 }, { total: Number.POSITIVE_INFINITY }, { completed: 101 }, { completed: -1 }, { start: 8.64e15 }]) {
      expect(estimate({ ...job, ...update })).toBeNull();
    }
  });
});
