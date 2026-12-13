export { getIPClass };

function getIPClass({ ip }: { ip: string }) {
  const [firstOctet] = ip.split('.').map(Number);

  if (firstOctet < 128) {
    return 'A';
  }
  if (firstOctet > 127 && firstOctet < 192) {
    return 'B';
  }
  if (firstOctet > 191 && firstOctet < 224) {
    return 'C';
  }
  if (firstOctet > 223 && firstOctet < 240) {
    return 'D';
  }
  if (firstOctet > 239 && firstOctet < 256) {
    return 'E';
  }

  return undefined;
}

interface Ipv4Block {
  base: string
  bitmask: number
  size: number
}

const maxIpv4 = 2n ** 32n - 1n;

export function adjacentIpv4Block(block: Ipv4Block, direction: -1 | 1): string | undefined {
  const start = block.base.split('.').reduce((value, octet) => (value << 8n) + BigInt(octet), 0n);
  const address = start + BigInt(block.size) * BigInt(direction);
  if (address < 0n || address > maxIpv4) {
    return undefined;
  }
  return `${[24n, 16n, 8n, 0n].map(shift => Number((address >> shift) & 255n)).join('.')}/${block.bitmask}`;
}

export function ipv4UsableCount(block: Ipv4Block) {
  // RFC 3021 permits both addresses on a point-to-point /31 link.
  return block.bitmask >= 31 ? block.size : Math.max(0, block.size - 2);
}
