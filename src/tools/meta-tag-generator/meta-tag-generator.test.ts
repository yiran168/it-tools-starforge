import { expect, it } from 'vitest';
import { metadataPreview } from './meta-tag-generator.service';

it('keeps the preview plain while escaping HTML in the generated snippet', () => {
  const result = metadataPreview({ type: 'website', title: 'Moon & Sun', description: '"Tea" <Coffee>', url: 'https://example.org/?a=1&b=2' });
  expect(result.title).toBe('Moon & Sun');
  expect(result.html).toContain('<title>Moon &amp; Sun</title>');
  expect(result.html).toContain('<meta name="description" content="&quot;Tea&quot; &lt;Coffee&gt;">');
  expect(result.html).toContain('property="og:url" content="https://example.org/?a=1&amp;b=2"');
  expect(result.html).toContain('name="twitter:title"');
  expect(result.html).not.toContain(' value=');
});

it('uses active schema namespaces and repeated values without stale tags', () => {
  const fields = { 'type': 'video.movie', 'video:actor': ['Alice', 'Bob'], 'article:tag': 'notes' };
  const { html } = metadataPreview(fields);
  expect(html.match(/property="video:actor"/g)).toHaveLength(2);
  expect(html).not.toContain('article:tag');
  expect(metadataPreview({ ...fields, type: 'article' }).html).toContain('property="article:tag"');
});

it('withholds invalid page URLs, image details and dimensions', () => {
  for (const fields of [{ url: '/page' }, { image: 'notes' }, { 'image:alt': 'cover' }, { 'image': 'https://example.org/cover', 'image:width': '12px' }]) {
    expect(metadataPreview({ type: 'website', ...fields }).html).toBe('');
  }
});
