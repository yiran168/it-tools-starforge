import { SHA1, enc } from 'crypto-js';

export function modifiedEui64(mac: string) {
  const input = mac.trim();
  if (!/^(?:[\da-f]{12}|[\da-f]{2}(?::[\da-f]{2}){5}|[\da-f]{2}(?:-[\da-f]{2}){5}|[\da-f]{4}(?:\.[\da-f]{4}){2})$/i.test(input)) {
    return undefined;
  }
  const bytes = input.replace(/[:.\-]/g, '').toLowerCase().match(/../g)!;
  bytes[0] = (Number.parseInt(bytes[0], 16) ^ 2).toString(16).padStart(2, '0');
  return [...bytes.slice(0, 3), 'ff', 'fe', ...bytes.slice(3)].join('');
}

function ulaPrefix(global: string) {
  return `fd${global.slice(0, 2)}:${global.slice(2, 6)}:${global.slice(6, 10)}`;
}

// RFC 4193 §3.2.2: SHA-1 over 64-bit NTP time plus the 64-bit identifier.
export function derivedUla(mac: string, milliseconds: number) {
  const eui = modifiedEui64(mac);
  if (!eui || !Number.isSafeInteger(milliseconds) || milliseconds < 0) {
    return undefined;
  }
  const seconds = (BigInt(Math.floor(milliseconds / 1000)) + 2208988800n) & 0xFFFFFFFFn;
  const fraction = (BigInt(milliseconds % 1000) << 32n) / 1000n;
  const time = ((seconds << 32n) | fraction).toString(16).padStart(16, '0');
  return ulaPrefix(SHA1(enc.Hex.parse(time + eui)).toString().slice(-10));
}

export function randomUla(bytes = crypto.getRandomValues(new Uint8Array(5))) {
  if (bytes.length !== 5) {
    throw new RangeError('Expected 40 bits of randomness');
  }
  const id = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return ulaPrefix(id);
}
