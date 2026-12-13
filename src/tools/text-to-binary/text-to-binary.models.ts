export { convertTextToAsciiBinary, convertAsciiBinaryToText };

export function encodeUtf8Binary(text: string) {
  return Array.from(new TextEncoder().encode(text), byte => byte.toString(2).padStart(8, '0')).join(' ');
}

export function decodeUtf8Binary(binary: string) {
  if (/[^01\s]/u.test(binary)) {
    throw new Error('Invalid binary digits');
  }
  const clean = binary.replace(/\s/gu, '');
  if (clean.length % 8) {
    throw new Error('Invalid binary length');
  }
  const bytes = Uint8Array.from(clean.match(/[01]{8}/g) ?? [], octet => Number.parseInt(octet, 2));
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
}

function convertTextToAsciiBinary(text: string, { separator = ' ' }: { separator?: string } = {}): string {
  return text
    .split('')
    .map(char => char.charCodeAt(0).toString(2).padStart(8, '0'))
    .join(separator);
}

function convertAsciiBinaryToText(binary: string): string {
  const cleanBinary = binary.replace(/[^01]/g, '');

  if (cleanBinary.length % 8) {
    throw new Error('Invalid binary string');
  }

  return cleanBinary
    .split(/(\d{8})/)
    .filter(Boolean)
    .map(binary => String.fromCharCode(Number.parseInt(binary, 2)))
    .join('');
}
