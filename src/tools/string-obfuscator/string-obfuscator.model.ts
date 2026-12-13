import { type MaybeRef, computed, unref } from 'vue';
import { graphemes } from '../text-statistics/graphemes';

interface MaskOptions {
  replacementChar?: string
  keepFirst?: number | null
  keepLast?: number | null
  keepSpace?: boolean
  perLine?: boolean
}

function visibleCount(count: number | null) {
  return count && Number.isFinite(count) ? Math.max(0, Math.trunc(count)) : 0;
}

export function obfuscateString(str: string, {
  replacementChar = '*', keepFirst = 4, keepLast = 0, keepSpace = true, perLine = false,
}: MaskOptions = {}): string {
  const first = visibleCount(keepFirst);
  const last = visibleCount(keepLast);
  function mask(value: string) {
    const chars = Array.from(graphemes(value));
    for (let i = first; i < chars.length - last; i++) {
      if (!keepSpace || chars[i] !== ' ') {
        chars[i] = replacementChar;
      }
    }
    return chars.join('');
  }
  return perLine ? str.replace(/[^\r\n\u2028\u2029]+/g, mask) : mask(str);
}

export function useObfuscateString(
  str: MaybeRef<string>,
  config: { [K in keyof MaskOptions]?: MaybeRef<MaskOptions[K]> } = {},
) {
  return computed(() => obfuscateString(unref(str), {
    replacementChar: unref(config.replacementChar),
    keepFirst: unref(config.keepFirst),
    keepLast: unref(config.keepLast),
    keepSpace: unref(config.keepSpace),
    perLine: unref(config.perLine),
  }));
}

export function hasUnchangedText(input: string, masked: string, perLine: boolean) {
  if (!perLine) {
    return Boolean(input) && input === masked;
  }
  const lineBreak = /\r\n|[\n\r\u2028\u2029]/;
  const lines = masked.split(lineBreak);
  return input.split(lineBreak).some((line, i) => line.trim() && line === lines[i]);
}
