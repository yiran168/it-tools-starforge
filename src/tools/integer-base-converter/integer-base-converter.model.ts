const digits = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+/';
const prefixes: Record<number, RegExp> = { 2: /^0b/i, 8: /^0o/i, 16: /^0x/i };

export function convertBase({ value, fromBase, toBase }: { value: string; fromBase: number; toBase: number }) {
  for (const base of [fromBase, toBase]) {
    if (!Number.isInteger(base) || base < 2 || base > digits.length) {
      throw new Error('2 ≤ base ≤ 64');
    }
  }

  let input = value.trim();
  if (!input) {
    return '';
  }

  // '+' is itself digit 62 in bases 63 and 64.
  const negative = input.startsWith('-');
  if (negative || (fromBase <= 62 && input.startsWith('+'))) {
    input = input.slice(1);
  }
  if (prefixes[fromBase]) {
    input = input.replace(prefixes[fromBase], '');
  }
  if (!input || /^_|_$|__/.test(input)) {
    throw new Error(`Invalid number for base ${fromBase}.`);
  }

  const radix = BigInt(fromBase);
  let magnitude = 0n;
  for (const digit of input.replace(/_/g, '')) {
    const index = digits.indexOf(fromBase <= 36 ? digit.toLowerCase() : digit);
    if (index < 0 || index >= fromBase) {
      throw new Error(`Invalid digit "${digit}" for base ${fromBase}.`);
    }
    magnitude = magnitude * radix + BigInt(index);
  }
  if (!magnitude) {
    return '0';
  }

  const sign = negative ? '-' : '';
  if (toBase <= 36) {
    return sign + magnitude.toString(toBase);
  }

  const target = BigInt(toBase);
  const output = [];
  while (magnitude > 0n) {
    output.push(digits[Number(magnitude % target)]);
    magnitude /= target;
  }
  return sign + output.reverse().join('');
}
