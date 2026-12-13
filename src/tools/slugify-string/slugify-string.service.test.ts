import { expect, it } from 'vitest';
import { makeSlug } from './slugify-string.service';

it('keeps ASCII transliteration as the default', () => {
  expect(makeSlug('Crème Brûlée 🍩')).toBe('creme-brulee');
  expect(makeSlug('MyFile 2026', { underscore: true })).toBe('my_file_2026');
});

it('preserves non-Latin words and combining marks when requested', () => {
  expect(makeSlug('! 星轨  CAFE\u0301  / नमस्ते?', { unicode: true, underscore: true })).toBe('星轨_café_नमस्ते');
  expect(makeSlug('🙌', { unicode: true })).toBe('');
});
