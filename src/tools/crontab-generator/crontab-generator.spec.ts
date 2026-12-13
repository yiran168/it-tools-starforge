import { describe, expect, it } from 'vitest';
import { expandSchedule, upcomingUtc } from './crontab-generator.service';

describe('cron schedules', () => {
  const now = new Date('2026-12-11T23:45:00Z');

  it('expands documented shortcuts and preserves startup semantics', () => {
    expect(expandSchedule(' @weekly ')).toBe('0 0 * * 0');
    expect(expandSchedule('@midnight')).toBe('0 0 * * *');
    expect(expandSchedule('@reboot')).toBe('@reboot');
    expect(expandSchedule('@never')).toBe('');
    expect(expandSchedule(' */15  * * * * ')).toBe('*/15 * * * *');
  });

  it('excludes the current minute and rolls past midnight', () => {
    expect(upcomingUtc('*/15 * * * *', now)?.map(run => run.toISOString().slice(11, 16))).toEqual(['00:00', '00:15', '00:30']);
  });

  it('handles weekends, lists and day-of-week OR day-of-month', () => {
    expect(upcomingUtc('0,30 9 * * 1-5', now)?.[0].toISOString()).toBe('2026-12-14T09:00:00.000Z');
    expect(upcomingUtc('0 9 12 * 1', now)?.map(run => run.getUTCDate())).toEqual([12, 14, 21]);
  });

  it('skips impossible dates and handles leap years', () => {
    expect(upcomingUtc('0 0 31 2 *', now)).toEqual([]);
    expect(upcomingUtc('0 0 29 2 *', now)?.map(run => run.getUTCFullYear())).toEqual([2028, 2032, 2036]);
  });

  it('does not guess when the syntax is unsupported or invalid', () => {
    for (const schedule of ['@reboot', '1 * * * * *', '0 12 * * mon', '*/0 * * * *', '1/2 * * * *']) {
      expect(upcomingUtc(schedule, now)).toBeNull();
    }
  });
});
