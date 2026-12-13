import _ from 'lodash';

export { splitPrefix, generateRandomMacAddress };

function splitPrefix(prefix: string): string[] {
  const base = prefix.match(/[^0-9a-f]/i) === null ? prefix.match(/.{1,2}/g) ?? [] : prefix.split(/[^0-9a-f]/i);

  return base.filter(Boolean).map(byte => byte.padStart(2, '0'));
}

function generateRandomMacAddress({ prefix: rawPrefix = '', separator = ':', getRandomByte = () => _.random(0, 255).toString(16).padStart(2, '0') }: { prefix?: string; separator?: string; getRandomByte?: () => string } = {}) {
  const prefix = splitPrefix(rawPrefix);

  const randomBytes = _.times(6 - prefix.length, getRandomByte);
  const bytes = [...prefix, ...randomBytes];

  return bytes.join(separator);
}

export function localUnicastMac(separator = ':', bytes = crypto.getRandomValues(new Uint8Array(6))) {
  if (bytes.length !== 6) {
    throw new RangeError('Expected six MAC address bytes');
  }
  return Array.from(bytes, (value, index) => {
    const octet = index === 0 ? (value & 0xFC) | 2 : value;
    return octet.toString(16).padStart(2, '0');
  }).join(separator);
}
