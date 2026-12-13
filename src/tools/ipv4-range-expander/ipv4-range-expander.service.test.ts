import { describe, expect, it } from 'vitest';
import { calculateCidr } from './ipv4-range-expander.service';

describe('ipv4RangeExpander', () => {
  describe('when there are two valid ipv4 addresses given', () => {
    it('should calculate valid cidr for given addresses', () => {
      const result = calculateCidr({ startIp: '192.168.1.1', endIp: '192.168.7.255' });

      expect(result).toBeDefined();
      expect(result?.oldSize).toEqual(1791);
      expect(result?.newSize).toEqual(2048);
      expect(result?.newStart).toEqual('192.168.0.0');
      expect(result?.newEnd).toEqual('192.168.7.255');
      expect(result?.newCidr).toEqual('192.168.0.0/21');
    });

    it('should calculate valid cidr for given addresses, where first octet is lower than 128', () => {
      const result = calculateCidr({ startIp: '10.0.0.1', endIp: '10.0.0.17' });

      expect(result).toBeDefined();
      expect(result?.oldSize).toEqual(17);
      expect(result?.newSize).toEqual(32);
      expect(result?.newStart).toEqual('10.0.0.0');
      expect(result?.newEnd).toEqual('10.0.0.31');
      expect(result?.newCidr).toEqual('10.0.0.0/27');
    });

    it('should return empty result for invalid input', () => {
      expect(calculateCidr({ startIp: '192.168.7.1', endIp: '192.168.6.255' })).not.toBeDefined();
    });
  });
});

describe('bounded exact range cover', () => {
  it('does not silently substitute zero for invalid input', () => {
    expect(calculateCidr({ startIp: 'bad', endIp: '192.0.2.5' })).toBeUndefined();
    expect(calculateCidr({ startIp: '0.0.0.0', endIp: '' })).toBeUndefined();
  });

  it('reports only blocks inside the requested bounds, including single addresses', () => {
    expect(calculateCidr({ startIp: '192.0.2.1', endIp: '192.0.2.6' })?.exactCidrs).toEqual([
      '192.0.2.1/32', '192.0.2.2/31', '192.0.2.4/31', '192.0.2.6/32',
    ]);
    expect(calculateCidr({ startIp: '255.255.255.255', endIp: '255.255.255.255' })?.exactCidrs).toEqual(['255.255.255.255/32']);
  });

  it('handles the unsigned sign boundary, /0 and worst-case fragmentation without enumerating addresses', () => {
    expect(calculateCidr({ startIp: '0.0.0.0', endIp: '255.255.255.255' })).toMatchObject({
      exactCidrs: ['0.0.0.0/0'], newCidr: '0.0.0.0/0', oldSize: 4294967296, newSize: 4294967296,
    });
    expect(calculateCidr({ startIp: '128.0.0.0', endIp: '255.255.255.255' })?.exactCidrs).toEqual(['128.0.0.0/1']);
    expect(calculateCidr({ startIp: '0.0.0.1', endIp: '255.255.255.254' })?.exactCidrs).toHaveLength(62);
  });
});
