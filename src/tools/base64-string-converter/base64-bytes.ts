import { Base64 } from 'js-base64';
import { removePotentialDataAndMimePrefix } from '@/utils/base64';

export function readHexBytes(raw: string) {
  const hex = raw.trim().replace(/^0x/i, '').replace(/\s/gu, '');
  if (hex.length % 2 || /[^\da-f]/i.test(hex)) {
    return undefined;
  }
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(2 * i, 2 * i + 2), 16);
  }
  return bytes;
}

export function base64FromHex(raw: string, urlSafe = false) {
  const bytes = readHexBytes(raw);
  return bytes && Base64.fromUint8Array(bytes, urlSafe);
}

export function readBase64Bytes(raw: string, urlSafe = false) {
  const payload = removePotentialDataAndMimePrefix(raw.trim()).replace(/\s/g, '');
  const standard = urlSafe ? payload.replace(/-/g, '+').replace(/_/g, '/') : payload;
  // js-base64 deliberately tolerates unknown punctuation. Reject it here to
  // avoid displaying different bytes from those the user meant to inspect.
  if (!/^[a-z0-9+/]*={0,2}$/i.test(standard) || standard.length % 4 === 1) {
    return undefined;
  }
  try {
    const bytes = Base64.toUint8Array(standard);
    const canonical = Base64.fromUint8Array(bytes);
    if (standard === canonical || (urlSafe && standard === canonical.replace(/=+$/, ''))) {
      return bytes;
    }
  }
  catch {
    return undefined;
  }
  return undefined;
}

const hexPairs = Array.from({ length: 256 }, (_, byte) => byte.toString(16).padStart(2, '0'));

export function formatHex(bytes: Uint8Array) {
  return Array.from(bytes, byte => hexPairs[byte]).join(' ');
}

export function hexFromBase64(raw: string, urlSafe = false) {
  const bytes = readBase64Bytes(raw, urlSafe);
  return bytes && formatHex(bytes);
}

export function decodeUtf8(bytes: Uint8Array) {
  try {
    // Keep an explicit U+FEFF and never hide invalid sequences behind U+FFFD.
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  }
  catch {
    return undefined;
  }
}
