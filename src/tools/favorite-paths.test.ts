import { describe, expect, it, vi } from 'vitest';
import { favoriteResolver } from './favorite-paths';

describe('Favorite tool migration', () => {
  const tools = [
    { path: '/json-prettify', name: 'JSON formatter', redirectFrom: ['/json-viewer'] },
    { path: '/svg-placeholder-generator', name: 'SVG placeholder generator' },
  ];

  it('uses stable paths for a mix of translated titles, old labels and duplicate redirects', () => {
    const resolve = favoriteResolver(tools, path => path === '/json-prettify' ? ['JSON normalisieren'] : []);
    const actual = resolve(['SVG 占位符生成器', 'JSON normalisieren', 'JSON prettify and format', '/json-viewer', '/JSON-PRETTIFY/']);
    expect(actual).toEqual(['/svg-placeholder-generator', '/json-prettify']);
    expect(resolve(actual)).toEqual(actual);
  });

  it('keeps unknown or ambiguous entries without assigning them to the wrong tool', () => {
    const resolve = favoriteResolver(tools, () => ['ambiguous']);
    expect(resolve(['unknown tool', 'ambiguous', 'JSON formatter', '/future'])).toEqual(['unknown tool', 'ambiguous', '/json-prettify', '/future']);
  });

  it('handles malformed storage and never builds the title index for modern paths', () => {
    const titles = vi.fn(() => []);
    const resolve = favoriteResolver(tools, titles);
    expect(resolve({})).toEqual([]);
    expect(resolve([{}, null, 7, '', '/json-viewer', '/json-prettify'])).toEqual(['/json-prettify']);
    expect(titles).not.toHaveBeenCalled();
  });
});
