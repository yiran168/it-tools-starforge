// RFC 9562 §5.7: the first 48 bits are Unix milliseconds; the version
// and variant bits are fixed and the remaining bits come from Web Crypto.
export function uuidV7(timestamp = Date.now(), bytes = crypto.getRandomValues(new Uint8Array(16))) {
  if (!Number.isSafeInteger(timestamp) || timestamp < 0 || timestamp >= 2 ** 48 || bytes.length !== 16) {
    throw new RangeError('Invalid UUIDv7 time or entropy');
  }
  const result = bytes.slice();
  let time = BigInt(timestamp);
  for (let i = 5; i >= 0; i--) {
    result[i] = Number(time & 255n);
    time >>= 8n;
  }
  result[6] = (result[6] & 0x0F) | 0x70;
  result[8] = (result[8] & 0x3F) | 0x80;
  const hex = Array.from(result, value => value.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
