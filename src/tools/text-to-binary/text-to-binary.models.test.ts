import { describe, expect, it } from 'vitest';
import { convertAsciiBinaryToText, convertTextToAsciiBinary, decodeUtf8Binary, encodeUtf8Binary } from './text-to-binary.models';

describe('text-to-binary', () => {
  describe('convertTextToAsciiBinary', () => {
    it('a text string is converted to its ascii binary representation', () => {
      expect(convertTextToAsciiBinary('A')).toBe('01000001');
      expect(convertTextToAsciiBinary('hello')).toBe('01101000 01100101 01101100 01101100 01101111');
      expect(convertTextToAsciiBinary('')).toBe('');
    });
    it('the separator between octets can be changed', () => {
      expect(convertTextToAsciiBinary('hello', { separator: '' })).toBe('0110100001100101011011000110110001101111');
    });
  });

  describe('convertAsciiBinaryToText', () => {
    it('an ascii binary string is converted to its text representation', () => {
      expect(convertAsciiBinaryToText('01101000 01100101 01101100 01101100 01101111')).toBe('hello');
      expect(convertAsciiBinaryToText('01000001')).toBe('A');
      expect(convertTextToAsciiBinary('')).toBe('');
    });

    it('the given binary string is cleaned before conversion', () => {
      expect(convertAsciiBinaryToText('  01000 001garbage')).toBe('A');
    });

    it('throws an error if the given binary string as no complete octet', () => {
      expect(() => convertAsciiBinaryToText('010000011')).toThrow('Invalid binary string');
      expect(() => convertAsciiBinaryToText('1')).toThrow('Invalid binary string');
    });
  });
});

describe('UTF-8 binary round trips', () => {
  it('round-trips non-ASCII text, emoji, and a leading byte-order mark', () => {
    const sample = '\uFEFF星轨🚀';
    const bits = encodeUtf8Binary(sample);
    expect(bits.split(' ')).toHaveLength(13);
    expect(decodeUtf8Binary(bits)).toBe(sample);
  });

  it('rejects incomplete bytes, non-binary characters, and invalid UTF-8', () => {
    expect(() => decodeUtf8Binary('0000000')).toThrow();
    expect(() => decodeUtf8Binary('01000001oops')).toThrow();
    expect(() => decodeUtf8Binary('11111111')).toThrow();
  });
});
