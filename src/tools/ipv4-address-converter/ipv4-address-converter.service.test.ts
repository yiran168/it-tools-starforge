import { describe, expect, it } from 'vitest';
import { intToIpv4, ipv4ToInt, ipv4ToIpv6, isValidIpv4, parseIpv4Input } from './ipv4-address-converter.service';

describe('ipv4-address-converter', () => {
  describe('ipv4ToInt', () => {
    it('should convert an IPv4 address to an integer', () => {
      expect(ipv4ToInt({ ip: '192.168.0.1' })).toBe(3232235521);
      expect(ipv4ToInt({ ip: '10.0.0.1' })).toBe(167772161);
      expect(ipv4ToInt({ ip: '255.255.255.255' })).toBe(4294967295);
    });
  });

  describe('isValidIpv4', () => {
    it('should return true for a valid IP address', () => {
      expect(isValidIpv4({ ip: '192.168.0.1' })).to.equal(true);
      expect(isValidIpv4({ ip: '10.0.0.1' })).to.equal(true);
    });

    it('should return false for an invalid IP address', () => {
      expect(isValidIpv4({ ip: '256.168.0.1' })).to.equal(false);
      expect(isValidIpv4({ ip: '192.168.0' })).to.equal(false);
      expect(isValidIpv4({ ip: '192.168.0.1.2' })).to.equal(false);
      expect(isValidIpv4({ ip: '192.168.0.1.' })).to.equal(false);
      expect(isValidIpv4({ ip: '.192.168.0.1' })).to.equal(false);
      expect(isValidIpv4({ ip: '192.168.0.a' })).to.equal(false);
    });

    it('should return false for crap as input', () => {
      expect(isValidIpv4({ ip: '' })).to.equal(false);
      expect(isValidIpv4({ ip: ' ' })).to.equal(false);
      expect(isValidIpv4({ ip: 'foo' })).to.equal(false);
      expect(isValidIpv4({ ip: '-1' })).to.equal(false);
      expect(isValidIpv4({ ip: '0' })).to.equal(false);
    });
  });
});

describe('reverse address conversions', () => {
  it('round-trips the full unsigned range and both IPv4-mapped output formats', () => {
    for (const value of [0, 1, 0x7FFFFFFF, 0x80000000, 0xC0000201, 0xFFFFFFFF]) {
      const ip = intToIpv4(value);
      expect(ipv4ToInt({ ip })).toBe(value);
      for (const raw of [String(value), `0x${value.toString(16)}`, `0b${value.toString(2)}`, ipv4ToIpv6({ ip }), ipv4ToIpv6({ ip, prefix: '::ffff:' })]) {
        expect(parseIpv4Input(` ${raw} `)).toBe(ip);
      }
    }
    expect(parseIpv4Input('::FFFF:192.0.2.1')).toBe('192.0.2.1');
    expect(parseIpv4Input('::ffff:c000:201')).toBe('192.0.2.1');
  });

  it('rejects overflow, ambiguous or malformed inputs and unrelated IPv6', () => {
    for (const raw of ['-1', '1e3', '01', '4294967296', '0xFFFFFFFFF', '0b102', '256.0.0.0', '::1', '2001:db8::1', '::ffff:1:2:3']) {
      expect(parseIpv4Input(raw)).toBe('');
    }
    expect(intToIpv4(0.5)).toBe('');
  });
});
