import previousTitles from './favorite-title-aliases.json';
import type { Tool } from './tools.types';

type ToolReference = Pick<Tool, 'name' | 'path' | 'redirectFrom'>;

// Titles changed between releases. Migrate only unambiguous matches. Resolve
// the translation table lazily: modern profiles already contain only paths.
export function favoriteResolver(tools: ToolReference[], translatedNames: (path: string) => string[]) {
  const paths = new Map<string, string>();
  for (const { path, redirectFrom } of tools) {
    paths.set(path, path);
    for (const alias of redirectFrom ?? []) {
      paths.set(alias, path);
    }
  }

  const names = new Map<string, string | undefined>();
  function addName(name: string, path: string) {
    if (name && paths.has(path)) {
      names.set(name, names.has(name) && names.get(name) !== path ? undefined : path);
    }
  }

  function resolve(value: string) {
    if (value.startsWith('/')) {
      return paths.get(value.toLowerCase().replace(/\/$/, '')) ?? value;
    }
    if (!names.size) {
      for (const { path, name } of tools) {
        addName(name, path);
        for (const title of translatedNames(path)) {
          addName(title, path);
        }
      }
      for (const locale of Object.values(previousTitles)) {
        for (const [title, path] of Object.entries(locale)) {
          addName(title, path);
        }
      }
    }
    return names.get(value) ?? value;
  }

  return (raw: unknown): string[] => {
    if (!Array.isArray(raw)) {
      return [];
    }
    const values = raw.filter((value): value is string => typeof value === 'string' && value.trim().length > 0);
    return [...new Set(values.map(resolve))];
  };
}
