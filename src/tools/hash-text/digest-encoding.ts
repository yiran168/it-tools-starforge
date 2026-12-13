import type { lib } from 'crypto-js';
import { enc } from 'crypto-js';
import { convertHexToBin } from './hash-text.service';

export const digestEncodings = ['Bin', 'Hex', 'Base64', 'Base64url'] as const;
export type DigestEncoding = typeof digestEncodings[number];

export function formatDigest(words: lib.WordArray, requested: string) {
  if (requested === 'Bin') {
    return convertHexToBin(words.toString(enc.Hex));
  }
  const encoding = digestEncodings.includes(requested as DigestEncoding) ? requested as Exclude<DigestEncoding, 'Bin'> : 'Hex';
  return words.toString(enc[encoding]);
}

export function wordArrayFromBytes(bytes: Uint8Array) {
  return enc.Hex.parse(Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join(''));
}

export function matchingHexDigest(hashes: Record<string, string>, raw: string) {
  const input = raw.trim().replace(/^0x/i, '').toLowerCase();
  if (!input || !/^[\da-f]+$/.test(input)) {
    return [];
  }
  return Object.keys(hashes).filter(algorithm => hashes[algorithm].toLowerCase() === input);
}
