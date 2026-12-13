import { Netmask } from 'netmask';
import { describe, expect, it } from 'vitest';
import { adjacentIpv4Block, ipv4UsableCount } from './ipv4-subnet-calculator.models';

describe('IPv4 subnet boundaries', () => {
  it('navigates across octets without wrapping around IPv4 address space', () => {
    expect(adjacentIpv4Block(new Netmask('192.0.2.254/31'), 1)).toBe('192.0.3.0/31');
    expect(adjacentIpv4Block(new Netmask('0.0.0.0/32'), -1)).toBeUndefined();
    expect(adjacentIpv4Block(new Netmask('255.255.255.255/32'), 1)).toBeUndefined();
    expect(adjacentIpv4Block(new Netmask('0.0.0.0/0'), 1)).toBeUndefined();
  });

  it('counts endpoints on /31 and the single address on /32', () => {
    expect(ipv4UsableCount(new Netmask('192.0.2.0/24'))).toBe(254);
    expect(ipv4UsableCount(new Netmask('192.0.2.0/31'))).toBe(2);
    expect(ipv4UsableCount(new Netmask('192.0.2.0/32'))).toBe(1);
  });
});
