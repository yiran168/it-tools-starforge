import { Base64 } from 'js-base64';

const prefix = 'sf1';
const header = new TextEncoder().encode('IT Tools Starforge encryption v1');
const maxBytes = 1024 * 1024;

function checkedPassphrase(passphrase: string) {
  const bytes = new TextEncoder().encode(passphrase);
  if (bytes.length === 0 || bytes.length > 4096) {
    throw new Error('Invalid passphrase length');
  }
  return bytes;
}

async function keyFor(passphrase: string, salt: Uint8Array, usage: KeyUsage) {
  const material = await crypto.subtle.importKey('raw', checkedPassphrase(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, [usage],
  );
}

function encode(bytes: Uint8Array) {
  return Base64.fromUint8Array(bytes, true);
}

function decode(text: string) {
  if (!/^[\da-z_-]+$/i.test(text)) {
    throw new Error('Invalid envelope field');
  }
  const bytes = Base64.toUint8Array(text);
  if (encode(bytes) !== text) {
    throw new Error('Non-canonical envelope field');
  }
  return bytes;
}

export async function encryptAuthenticated(text: string, passphrase: string) {
  const data = new TextEncoder().encode(text);
  if (data.byteLength > maxBytes) {
    throw new Error('Text exceeds size limit');
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await keyFor(passphrase, salt, 'encrypt');
  const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: header, tagLength: 128 }, key, data);
  return [prefix, encode(salt), encode(iv), encode(new Uint8Array(sealed))].join('.');
}

export async function decryptAuthenticated(input: string, passphrase: string) {
  if (input.length > 1.4 * maxBytes + 100) {
    throw new Error('Envelope exceeds size limit');
  }
  const fields = input.trim().split('.');
  if (fields.length !== 4 || fields[0] !== prefix) {
    throw new Error('Unsupported envelope');
  }
  const [, saltField, ivField, dataField] = fields;
  const salt = decode(saltField);
  const iv = decode(ivField);
  const data = decode(dataField);
  if (salt.length !== 16 || iv.length !== 12 || data.length < 16 || data.length > maxBytes + 16) {
    throw new Error('Invalid envelope size');
  }
  const key = await keyFor(passphrase, salt, 'decrypt');
  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: header, tagLength: 128 }, key, data);
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(plaintext);
}
