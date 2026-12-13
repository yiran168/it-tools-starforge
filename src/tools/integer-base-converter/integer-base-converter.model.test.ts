import { describe, expect, it } from 'vitest';
import { convertBase } from './integer-base-converter.model';

describe('integer-base-converter', () => {
  describe('convertBase', () => {
    describe('when the input and target bases are between 2 and 64', () => {
      it('should convert integer between different bases', () => {
        expect(convertBase({ value: '0', fromBase: 2, toBase: 11 })).toEqual('0');
        expect(convertBase({ value: '0', fromBase: 5, toBase: 2 })).toEqual('0');
        expect(convertBase({ value: '0', fromBase: 10, toBase: 16 })).toEqual('0');
        expect(convertBase({ value: '10100101', fromBase: 2, toBase: 16 })).toEqual('a5');
        expect(convertBase({ value: '192654', fromBase: 10, toBase: 8 })).toEqual('570216');
        expect(convertBase({ value: 'zz', fromBase: 64, toBase: 10 })).toEqual('2275');
        expect(convertBase({ value: '42540766411283223938465490632011909384', fromBase: 10, toBase: 10 })).toEqual('42540766411283223938465490632011909384');
        expect(convertBase({ value: '42540766411283223938465490632011909384', fromBase: 10, toBase: 16 })).toEqual('20010db8000085a300000000ac1f8908');
        expect(convertBase({ value: '20010db8000085a300000000ac1f8908', fromBase: 16, toBase: 10 })).toEqual('42540766411283223938465490632011909384');
      });
    });
  });
});

describe('pasted integer literals', () => {
  it('reads signed and grouped values without losing precision', () => {
    expect(convertBase({ value: ' -0xFF_FF ', fromBase: 16, toBase: 10 })).toBe('-65535');
    expect(convertBase({ value: '+0b1010_0011', fromBase: 2, toBase: 16 })).toBe('a3');
    expect(convertBase({ value: '-0O00', fromBase: 8, toBase: 10 })).toBe('0');
    expect(convertBase({ value: ' ', fromBase: 10, toBase: 2 })).toBe('');
    for (let base = 2; base <= 64; base++) {
      const value = '-42540766411283223938465490632011909384';
      const encoded = convertBase({ value, fromBase: 10, toBase: base });
      expect(convertBase({ value: encoded, fromBase: base, toBase: 10 })).toBe(value);
    }
  });

  it('retains distinct high-base digits and rejects malformed numbers', () => {
    expect(convertBase({ value: '+', fromBase: 63, toBase: 10 })).toBe('62');
    expect(convertBase({ value: 'A', fromBase: 37, toBase: 10 })).toBe('36');
    expect(convertBase({ value: '/', fromBase: 64, toBase: 10 })).toBe('63');
    for (const value of ['0x', '-', '_F', '0x_F', 'F_', 'F__F', 'G', '1.5']) {
      expect(() => convertBase({ value, fromBase: 16, toBase: 10 })).toThrow();
    }
    for (const base of [1, 2.5, 65]) {
      expect(() => convertBase({ value: '1', fromBase: 10, toBase: base })).toThrow();
      expect(() => convertBase({ value: '1', fromBase: base, toBase: 10 })).toThrow();
    }
  });
});
