import { describe, expect, it } from 'vitest';
import { formatArgb, parseArgb, parseColor, removeAlphaChannelWhenOpaque } from './color-converter.models';

describe('color-converter models', () => {
  describe('removeAlphaChannelWhenOpaque', () => {
    it('remove alpha channel of an hex color when it is opaque (alpha = 1)', () => {
      expect(removeAlphaChannelWhenOpaque('#000000ff')).toBe('#000000');
      expect(removeAlphaChannelWhenOpaque('#ffffffFF')).toBe('#ffffff');
      expect(removeAlphaChannelWhenOpaque('#000000FE')).toBe('#000000FE');
      expect(removeAlphaChannelWhenOpaque('#00000000')).toBe('#00000000');
    });
  });
});

it('preserves every alpha byte between CSS hex and Android ARGB', () => {
  for (let i = 0; i < 256; i++) {
    const alpha = i.toString(16).padStart(2, '0');
    const hex = `#aabbcc${alpha}`;
    expect(formatArgb(parseColor(hex))).toBe(`#${alpha}aabbcc`);
    expect(parseArgb(`0x${alpha}AABBCC`).toHex()).toBe(removeAlphaChannelWhenOpaque(hex));
  }
  expect(formatArgb(parseColor('#abc8'))).toBe('#88aabbcc');
  expect(parseArgb('123456').isValid()).toBe(false);
});
