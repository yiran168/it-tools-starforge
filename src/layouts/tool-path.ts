import type { RouteLocationNormalizedLoaded } from 'vue-router';

// Vue Router accepts mixed case and a final slash. All tool routes are static;
// the matched record, not the location bar, owns the catalog and history key.
export function toolPath(route: RouteLocationNormalizedLoaded) {
  return route.meta.isTool ? route.matched[route.matched.length - 1]?.path : undefined;
}

export function visitTool(path: string, previous: unknown): string[] {
  const paths = Array.isArray(previous) ? previous : [];
  const valid = paths.filter((item): item is string => typeof item === 'string' && item.startsWith('/'));
  return [...new Set([path, ...valid.map(item => item.toLowerCase().replace(/\/$/, ''))])].filter(Boolean).slice(0, 12);
}
