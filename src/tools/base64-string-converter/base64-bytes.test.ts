import { describe, expect, it } from 'vitest';
import { base64FromHex, decodeUtf8, hexFromBase64, readBase64Bytes, readHexBytes } from './base64-bytes';

describe('Base64 bytes independent of UTF-8', () => {
  it('round-trips binary bytes including zero and non-UTF-8 values', () => {
    expect(base64FromHex('00 FF fe')).toBe('AP/+');
    expect(hexFromBase64('AP/+')).toBe('00 ff fe');
    expect(base64FromHex('00 FF fe', true)).toBe('AP_-');
    expect(hexFromBase64('AP_-', true)).toBe('00 ff fe');
  });

  it('rejects incomplete or invalid inputs', () => {
    expect(readHexBytes('a')).toBeUndefined();
    expect(hexFromBase64('not?base64')).toBeUndefined();
    expect(readHexBytes('0x 00 ff')).toEqual(Uint8Array.of(0, 255));
  });

  it('checks URL-safe characters and padding rather than deleting unexpected punctuation', () => {
    expect(hexFromBase64('8J-YgA', true)).toBe('f0 9f 98 80');
    expect(hexFromBase64('8J-YgA==', true)).toBe('f0 9f 98 80');
    expect(hexFromBase64('QU JD\nRA==')).toBe('41 42 43 44');
    expect(hexFromBase64('data:text/plain;base64,YQ==')).toBe('61');
    for (const bad of ['Y?Q', 'YQ=', 'Y=Q', 'YP', 'AAAA===', 'A', '!']) {
      expect(readBase64Bytes(bad, true)).toBeUndefined();
    }
  });

  it('never silently drops a BOM or corrupts a non-UTF-8 byte', () => {
    expect(decodeUtf8(Uint8Array.of(0xEF, 0xBB, 0xBF, 0x41))).toBe('\uFEFFA');
    expect(decodeUtf8(Uint8Array.of(0xFF, 0xFE))).toBeUndefined();
    expect(decodeUtf8(Uint8Array.of(0xEF, 0xBF, 0xBD))).toBe('\uFFFD');
  });
});
