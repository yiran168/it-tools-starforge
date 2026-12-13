import { isValidCron } from 'cron-validator';

export const macros = new Map([
  ['@yearly', '0 0 1 1 *'],
  ['@annually', '0 0 1 1 *'],
  ['@monthly', '0 0 1 * *'],
  ['@weekly', '0 0 * * 0'],
  ['@daily', '0 0 * * *'],
  ['@midnight', '0 0 * * *'],
  ['@hourly', '0 * * * *'],
  ['@reboot', '@reboot'],
]);

export function expandSchedule(input: string) {
  const text = input.trim().replace(/\s+/g, ' ');
  if (text.startsWith('@')) {
    return macros.get(text) ?? '';
  }

  return isValidCron(text, { allowBlankDay: true, alias: true, seconds: true }) ? text : '';
}

function fieldValues(field: string, min: number, max: number) {
  const values = new Set<number>();
  for (const part of field.split(',')) {
    const [range, step = '1'] = part.split('/');
    const [left, right] = range.split('-');
    const first = left === '*' ? min : Number(left);
    const last = left === '*' ? max : Number(right ?? left);
    for (let n = first; n <= last; n += Number(step)) {
      values.add(n);
    }
  }
  return [...values].sort((a, b) => a - b);
}

// Only preview unambiguous numeric five-field schedules. Use UTC calendar
// boundaries to avoid applying the browser's daylight-saving rules.
export function upcomingUtc(schedule: string, after: Date): Date[] | null {
  const fields = schedule.split(' ');
  if (fields.length !== 5 || !expandSchedule(schedule)
    || fields.some(field => !/^[\d,*/-]+$/.test(field) || field.split(',').some(item => /^\d+\//.test(item)))) {
    return null;
  }

  const [minute, hour, day, month, weekday] = fields;
  const minutes = fieldValues(minute, 0, 59);
  const hours = fieldValues(hour, 0, 23);
  const days = fieldValues(day, 1, 31);
  const months = fieldValues(month, 1, 12);
  const weekdays = fieldValues(weekday, 0, 6);
  const runs: Date[] = [];
  const start = new Date(after);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(after);
  end.setUTCFullYear(end.getUTCFullYear() + 16);

  for (let time = start.getTime(); time < end.getTime(); time += 86400000) {
    const date = new Date(time);
    if (!months.includes(date.getUTCMonth() + 1)) {
      continue;
    }
    const dom = days.includes(date.getUTCDate());
    const dow = weekdays.includes(date.getUTCDay());
    const match = day.startsWith('*') || weekday.startsWith('*') ? dom && dow : dom || dow;
    if (!match) {
      continue;
    }
    for (const h of hours) {
      for (const m of minutes) {
        const run = new Date(date.getTime() + (h * 60 + m) * 60000);
        if (run > after && run < end) {
          runs.push(run);
          if (runs.length === 3) {
            return runs;
          }
        }
      }
    }
  }
  return runs;
}
