import { formatDuration } from 'date-fns';

export function formatMsDuration(duration: number) {
  if (duration === 0) {
    return '0 ms';
  }
  const ms = Math.floor(duration % 1000);
  const secs = Math.floor(((duration - ms) / 1000) % 60);
  const mins = Math.floor((((duration - ms) / 1000 - secs) / 60) % 60);
  const hrs = Math.floor((((duration - ms) / 1000 - secs) / 60 - mins) / 60);

  return (
    formatDuration({
      hours: hrs,
      minutes: mins,
      seconds: secs,
    }) + (ms > 0 ? ` ${ms} ms` : '')
  ).trim();
}

interface EstimateInput {
  total: number | null
  completed: number | null
  rate: number | null
  interval: number | null
  multiplier: number
  start: number | null
}

export function estimate({ total, completed, rate, interval, multiplier, start }: EstimateInput) {
  if (total == null || completed == null || rate == null || interval == null || start == null
    || ![total, completed, rate, interval, multiplier, start].every(Number.isFinite)
    || total <= 0 || completed < 0 || completed > total || rate <= 0 || interval <= 0 || multiplier <= 0) {
    return null;
  }

  const remaining = total - completed;
  const duration = Math.ceil(remaining / rate * interval * multiplier);
  const end = new Date(start + duration);

  if (!Number.isSafeInteger(duration) || !Number.isFinite(end.getTime()) || !Number.isFinite(new Date(start).getTime())) {
    return null;
  }

  return { remaining, duration, end };
}
