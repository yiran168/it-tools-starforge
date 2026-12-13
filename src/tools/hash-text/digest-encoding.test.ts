import { sha3_256 } from '@noble/hashes/sha3.js';
import { MD5, SHA3 } from 'crypto-js';
import { describe, expect, it } from 'vitest';
import { formatDigest, matchingHexDigest, wordArrayFromBytes } from './digest-encoding';

describe('digest formatting and verification', () => {
  it('uses standard SHA3-256 and keeps legacy Keccak distinct', () => {
    const input = '';
    const digest = wordArrayFromBytes(sha3_256(new TextEncoder().encode(input)));
    expect(digest.toString()).toBe('a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a');
    expect(SHA3(input).toString()).not.toBe(digest.toString());
  });

  it('uses a safe format for unexpected query values and compares standard hex identifiers', () => {
    const md5 = MD5('abc');
    expect(formatDigest(md5, 'Utf8')).toBe('900150983cd24fb0d6963f7d28e17f72');
    expect(matchingHexDigest({ MD5: md5.toString() }, ' 0x900150983CD24FB0D6963F7D28E17F72 ')).toEqual(['MD5']);
    expect(matchingHexDigest({ MD5: md5.toString() }, 'invalid')).toEqual([]);
  });
});
