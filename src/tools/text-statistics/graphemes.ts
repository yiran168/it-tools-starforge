/// <reference lib="es2022.intl" />

// Older browsers without Segmenter still keep surrogate pairs together.
const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : undefined;

export function* graphemes(text: string) {
  if (!segmenter || !/[^\x20-\x7E]/.test(text)) {
    yield * text;
    return;
  }
  for (const part of segmenter.segment(text)) {
    yield part.segment;
  }
}
