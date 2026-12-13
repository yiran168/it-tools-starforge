/// <reference lib="es2021.intl" />
/// <reference lib="es2022.intl" />

const commonZones = [
  'UTC', 'Asia/Shanghai', 'America/New_York', 'America/Los_Angeles', 'Asia/Tokyo',
  'Asia/Singapore', 'Europe/Paris', 'Europe/London', 'Europe/Berlin', 'Asia/Kolkata',
  'Asia/Kathmandu', 'Australia/Sydney', 'Pacific/Auckland',
];

export function availableZones() {
  const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const allZones = new Set(typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : []);
  const zones = [...new Set([...commonZones, local, ...allZones])];
  return zones.filter(zone => zone && (allZones.has(zone) || zoneFormatter(zone)));
}

export function zoneFormatter(timeZone: string) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      // ICU omits the era for the ISO calendar in some runtimes, which
      // would otherwise turn year 0000 into 0001.
      calendar: 'gregory',
      numberingSystem: 'latn',
      hourCycle: 'h23',
      era: 'short',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3,
      timeZoneName: 'longOffset',
    });
  }
  catch {
    return undefined;
  }
}

// Always derive local time and offset from the same instant. In a repeated
// DST hour, the offset is the only way to tell two identical clock times apart.
export function worldTime(date: Date | undefined, formatter: Intl.DateTimeFormat | undefined) {
  if (!date || !formatter || !Number.isFinite(date.getTime())) {
    return '';
  }
  const parts = Object.fromEntries(formatter.formatToParts(date).map(({ type, value }) => [type, value]));
  const astronomical = parts.era === 'BC' ? 1 - Number(parts.year) : Number(parts.year);
  const year = astronomical < 0 || astronomical > 9999
    ? `${astronomical < 0 ? '-' : '+'}${String(Math.abs(astronomical)).padStart(6, '0')}`
    : String(astronomical).padStart(4, '0');
  const offset = parts.timeZoneName === 'GMT' ? '+00:00' : parts.timeZoneName.replace(/^GMT/, '');
  return `${year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second}.${parts.fractionalSecond} UTC${offset}`;
}
