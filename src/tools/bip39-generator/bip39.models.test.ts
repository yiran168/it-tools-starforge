import { wordlist } from '@scure/bip39/wordlists/english.js';
import { wordlist as japanese } from '@scure/bip39/wordlists/japanese.js';
import { describe, expect, it } from 'vitest';
import { hexFromMnemonic, mnemonicFromHex, newEntropyHex, validEntropyHex } from './bip39.models';

describe('BIP-39 entropy and mnemonic conversion', () => {
  it('matches a public zero-entropy test vector', () => {
    const entropy = '0'.repeat(32);
    const phrase = `${Array.from({ length: 11 }, () => 'abandon').join(' ')} about`;
    expect(mnemonicFromHex(entropy, wordlist)).toBe(phrase);
    expect(hexFromMnemonic(phrase, wordlist)).toBe(entropy);
  });

  it('round-trips all five allowed entropy lengths without truncation', () => {
    for (const [digits, count] of [[32, 12], [40, 15], [48, 18], [56, 21], [64, 24]]) {
      const entropy = 'a'.repeat(digits);
      const phrase = mnemonicFromHex(entropy, wordlist);
      expect(phrase.split(' ')).toHaveLength(count);
      expect(hexFromMnemonic(phrase, wordlist)).toBe(entropy);
    }
  });

  it('rejects old nonstandard lengths, nonhex input and invalid checksums', () => {
    for (const length of [16, 20, 28, 63, 65]) {
      expect(validEntropyHex('a'.repeat(length))).toBe(false);
    }
    expect(validEntropyHex('g'.repeat(32))).toBe(false);
    expect(hexFromMnemonic('abandon '.repeat(12), wordlist)).toBe('');
  });

  it('accepts Japanese word spacing and uses valid random material', () => {
    const hex = '0'.repeat(32);
    const words = mnemonicFromHex(hex, japanese);
    expect(hexFromMnemonic(words.replace(/\s/g, '\u3000'), japanese)).toBe(hex);
    const generated = newEntropyHex(wordlist);
    expect(generated).toHaveLength(32);
    expect(hexFromMnemonic(mnemonicFromHex(generated, wordlist), wordlist)).toBe(generated);
  });
});
