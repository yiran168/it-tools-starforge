import { decodeTime } from 'ulid';

export function readUlidTime(raw: string) {
  const value = raw.trim().toUpperCase();
  if (!/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/.test(value)) {
    return undefined;
  }
  const milliseconds = decodeTime(value);
  return { milliseconds, utc: new Date(milliseconds).toISOString() };
}
