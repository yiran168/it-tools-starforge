import { findTools } from './discovery';
import type { ToolWithCategory } from '@/tools/tools.types';

// The first group covers several common workflows instead of showing only
// the first category. Keep the registry order for all remaining tools.
const shortcuts = [
  '/json-prettify', '/base64-string-converter', '/qrcode-generator', '/date-converter',
  '/csv-to-json', '/contrast-checker', '/json-to-typescript', '/uuid-generator',
  '/regex-tester', '/hash-text', '/text-diff', '/color-converter', '/url-encoder',
];

export function byPath(tools: ToolWithCategory[], paths: string[]) {
  const index = new Map(tools.map(tool => [tool.path, tool]));
  return Array.from(new Set(paths))
    .map(path => index.get(path))
    .filter((tool): tool is ToolWithCategory => tool !== undefined);
}

export function orderedCatalog(tools: ToolWithCategory[]) {
  return [...byPath(tools, shortcuts), ...tools.filter(tool => !shortcuts.includes(tool.path))];
}

export function filterCatalog(tools: ToolWithCategory[], search: string, category: string) {
  return findTools(category ? tools.filter(tool => tool.category === category) : tools, search);
}
