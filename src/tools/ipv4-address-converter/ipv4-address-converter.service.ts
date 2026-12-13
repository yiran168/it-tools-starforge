import _ from 'lodash';

export { ipv4ToInt, ipv4ToIpv6, isValidIpv4 };

function ipv4ToInt({ ip }: { ip: string }) {
  if (!isValidIpv4({ ip })) {
    return 0;
  }

  return ip
    .trim()
    .split('.')
    .reduce((acc, part, index) => acc + Number(part) * 256 ** (3 - index), 0);
}

function ipv4ToIpv6({ ip, prefix = '0000:0000:0000:0000:0000:ffff:' }: { ip: string; prefix?: string }) {
  if (!isValidIpv4({ ip })) {
    return '';
  }

  return (
    prefix
    + _.chain(ip)
      .trim()
      .split('.')
      .map(part => Number.parseInt(part).toString(16).padStart(2, '0'))
      .chunk(2)
      .map(blocks => blocks.join(''))
      .join(':')
      .value()
  );
}

function isValidIpv4({ ip }: { ip: string }) {
  const cleanIp = ip.trim();

  return /^((25[0-5]|(2[0-4]|1\d|[1-9]|)\d)\.?\b){4}$/.test(cleanIp);
}

export function intToIpv4(value: number) {
  if (!Number.isInteger(value) || value < 0 || value > 0xFFFFFFFF) {
    return '';
  }
  return [24, 16, 8, 0].map(shift => (value >>> shift) & 255).join('.');
}

export function parseIpv4Input(raw: string) {
  const input = raw.trim();
  if (isValidIpv4({ ip: input })) {
    return input;
  }
  if (/^(?:0|[1-9]\d{0,9}|0x[\da-f]{1,8}|0b[01]{1,32})$/i.test(input)) {
    return intToIpv4(Number(input));
  }

  // Only the IPv4-mapped prefix is reversible, not arbitrary IPv6 addresses.
  const mapped = input.match(/^(?:::|(?:0{1,4}:){5})ffff:(.+)$/i)?.[1];
  if (mapped && mapped === mapped.trim() && isValidIpv4({ ip: mapped })) {
    return mapped.trim();
  }
  const groups = mapped?.match(/^([\da-f]{1,4}):([\da-f]{1,4})$/i);
  return groups ? intToIpv4(Number.parseInt(groups[1], 16) * 65536 + Number.parseInt(groups[2], 16)) : '';
}
