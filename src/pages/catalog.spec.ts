import { describe, expect, it } from 'vitest';
import { byPath, filterCatalog, orderedCatalog } from './catalog';
import type { ToolWithCategory } from '@/tools/tools.types';

const tool: ToolWithCategory = {
  name: 'Éditeur JSON',
  path: '/json-prettify',
  description: '整理文本',
  category: 'Développement',
  keywords: ['format'],
  icon: {},
  component: async () => ({}),
  isNew: false,
};
const other = { ...tool, name: 'Text', path: '/other', category: 'Text' };

describe('catalog helpers', () => {
  it('ignores stale and duplicate entries without changing history order', () => {
    expect(byPath([tool, other], ['/removed', other.path, other.path, tool.path])).toEqual([other, tool]);
  });

  it('orders shortcuts first, retaining the original registry and every tool exactly once', () => {
    const registry = [other, tool];
    expect(orderedCatalog(registry)).toEqual([tool, other]);
    expect(registry).toEqual([other, tool]);
  });

  it('matches all terms across localized labels, path, description and keywords', () => {
    const tools = [tool, other];
    expect(filterCatalog(tools, '  ÉDITEUR   ｊｓｏｎ  prettify 整理 forMat developpement ', '')).toEqual([tool]);
    expect(filterCatalog(tools, 'editeur missing', '')).toEqual([]);
    expect(filterCatalog(tools, 'editeur', 'Text')).toEqual([]);
    expect(filterCatalog(tools, ' ', 'Text')).toEqual([other]);
  });

  it('uses a bounded typo fallback, never guessing numeric values or very short queries', () => {
    const converter = { ...other, name: 'Converter', description: '', keywords: ['sha256'] };
    const literal = { ...converter, name: 'Convreter', path: '/unrelated' };
    expect(filterCatalog([converter], 'convreter', '')).toEqual([converter]);
    expect(filterCatalog([converter], 'converer', '')).toEqual([converter]);
    expect(filterCatalog([converter, literal], 'convreter', '')).toEqual([literal]);
    expect(filterCatalog([converter], 'sha265', '')).toEqual([]);
    expect(filterCatalog([converter], '...', '')).toEqual([]);
    expect(filterCatalog([converter], 'vzx', '')).toEqual([]);
  });

  it('does not let discovery change an unfiltered favorite order or escape the chosen category', () => {
    const registry = [other, tool];
    expect(filterCatalog(registry, '  ', '')).toEqual(registry);
    expect(filterCatalog(registry, 'json', 'Text')).toEqual([]);
    expect(filterCatalog(registry, 'json', '')).toEqual([tool]);
    expect(registry).toEqual([other, tool]);
  });
});
