import { describe, expect, it } from 'vitest';
import { preferredLocale } from './locale-preference';

const available = ['de', 'en', 'zh'];

describe('Starforge language choice', () => {
  it.each(['zh', 'zh-CN', 'zh-Hans', 'zh-Hans-CN', 'ZH_cn'])('uses Chinese for %s', (tag) => {
    expect(preferredLocale(available, null, [tag])).toBe('zh');
  });

  it('respects saved language after reload even when the browser differs', () => {
    expect(preferredLocale(available, 'en', ['zh-CN'])).toBe('en');
    expect(preferredLocale(available, 'zh', ['en-US'])).toBe('zh');
  });

  it('ignores unsupported saved and browser locales and defaults to English', () => {
    expect(preferredLocale(available, 'missing', ['it', 'de-DE'])).toBe('de');
    expect(preferredLocale(available, undefined, ['xx'])).toBe('en');
    expect(preferredLocale(available, null, [])).toBe('en');
  });
});
