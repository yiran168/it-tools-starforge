import { expect, it } from 'vitest';
import { createRenderer } from './markdown-to-html.service';

it('keeps source formatting and auto-links opt-in', () => {
  const source = 'one\nhttps://example.org';
  expect(createRenderer().html(source)).toBe('<p>one\nhttps://example.org</p>\n');
  const html = createRenderer(true, true).html(source);
  expect(html).toContain('<br>');
  expect(html).toContain('<a href="https://example.org">');
});
it('shows image descriptions and link text without activating them in preview', () => {
  const renderer = createRenderer();
  const source = '![<test>](picture.png) [example](https://example.org)';
  expect(renderer.html(source)).toContain('<img');
  const result = renderer.preview(source);
  expect(result).toContain('&lt;test&gt;');
  expect(result).not.toMatch(/<img|href=|picture.png|https:/);
});
