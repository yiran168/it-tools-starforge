import { intToIpv4, ipv4ToInt, isValidIpv4 } from '../ipv4-address-converter/ipv4-address-converter.service';
import type { Ipv4RangeExpanderResult } from './ipv4-range-expander.types';

// Take the largest aligned block that fits. At most 62 blocks, even for a
// range spanning almost all of IPv4. Individual addresses are never listed.
function exactCover(start: number, end: number) {
  const blocks: string[] = [];
  for (let cursor = start; cursor <= end;) {
    const alignment = cursor === 0 ? 2 ** 32 : (cursor & -cursor) >>> 0;
    const available = 2 ** Math.floor(Math.log2(end - cursor + 1));
    const size = Math.min(alignment, available);
    blocks.push(`${intToIpv4(cursor)}/${32 - Math.log2(size)}`);
    cursor += size;
  }
  return blocks;
}

export function calculateCidr({ startIp, endIp }: { startIp: string; endIp: string }): Ipv4RangeExpanderResult | undefined {
  if (!isValidIpv4({ ip: startIp }) || !isValidIpv4({ ip: endIp })) {
    return undefined;
  }
  const start = ipv4ToInt({ ip: startIp });
  const end = ipv4ToInt({ ip: endIp });
  if (end < start) {
    return undefined;
  }

  const mask = Math.clz32(start ^ end);
  const newSize = 2 ** (32 - mask);
  const first = Math.floor(start / newSize) * newSize;
  const newStart = intToIpv4(first);
  return {
    oldSize: end - start + 1,
    newStart,
    newEnd: intToIpv4(first + newSize - 1),
    newCidr: `${newStart}/${mask}`,
    newSize,
    exactCidrs: exactCover(start, end),
  };
}
