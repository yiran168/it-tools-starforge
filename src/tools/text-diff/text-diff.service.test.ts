import { expect, it } from 'vitest';
import { diffOptions } from './text-diff.service';

it('keeps both editable sides on narrow screens and preserves default trimming', () => {
  expect(diffOptions()).toMatchObject({
    originalEditable: true, renderSideBySide: true, useInlineViewWhenSpaceIsLimited: false,
    ignoreTrimWhitespace: true, hideUnchangedRegions: { enabled: false },
  });
});

it('switches exact whitespace comparison, wrapping and collapse independently', () => {
  expect(diffOptions({ compareSpaces: true, compact: true, wrap: true, zh: true })).toMatchObject({
    ignoreTrimWhitespace: false, renderWhitespace: 'all', diffWordWrap: 'on',
    hideUnchangedRegions: { enabled: true }, originalAriaLabel: '原始文本', modifiedAriaLabel: '修改后文本',
  });
  expect(diffOptions({ wrap: true }).ignoreTrimWhitespace).toBe(true);
});
