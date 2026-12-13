import type { editor } from 'monaco-editor/esm/vs/editor/editor.api';

export function diffOptions({
  compareSpaces = false,
  wrap = false,
  compact = false,
  zh = false,
} = {}): editor.IStandaloneDiffEditorConstructionOptions {
  return {
    originalEditable: true,
    originalAriaLabel: zh ? '原始文本' : 'Original text',
    modifiedAriaLabel: zh ? '修改后文本' : 'Modified text',
    // Inline mode hides the first editable pane at narrow widths.
    renderSideBySide: true,
    useInlineViewWhenSpaceIsLimited: false,
    ignoreTrimWhitespace: !compareSpaces,
    renderWhitespace: compareSpaces ? 'all' : 'selection',
    diffWordWrap: wrap ? 'on' : 'off',
    hideUnchangedRegions: { enabled: compact },
  };
}
