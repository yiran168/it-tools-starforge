import { entropyToMnemonic, generateMnemonic, mnemonicToEntropy } from '@scure/bip39';

export function validEntropyHex(raw: string) {
  return /^(?:[\da-f]{8}){4,8}$/i.test(raw.trim());
}

function toHex(bytes: Uint8Array) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

export function mnemonicFromHex(raw: string, words: string[]) {
  const hex = raw.trim();
  if (!validEntropyHex(hex)) {
    return '';
  }
  return entropyToMnemonic(Uint8Array.from(hex.match(/[\da-f]{2}/gi) ?? [], byte => Number.parseInt(byte, 16)), words);
}

export function hexFromMnemonic(mnemonic: string, words: string[]) {
  try {
    return toHex(mnemonicToEntropy(mnemonic.trim().replace(/\s+/gu, ' '), words));
  }
  catch {
    return '';
  }
}

export function newEntropyHex(words: string[]) {
  return hexFromMnemonic(generateMnemonic(words, 128), words);
}
