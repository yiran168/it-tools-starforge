import { describe, expect, it } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { toolPath, visitTool } from './tool-path';

describe('Tool navigation', () => {
  const path = '/svg-placeholder-generator';
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path, component: {}, meta: { isTool: true } },
      { path: '/about', component: {} },
    ],
  });

  it.each([path, `${path}/`, `${path.toUpperCase()}?width=200#test`])('resolves %s to the stable tool key', (url) => {
    expect(toolPath(router.resolve(url))).toBe(path);
  });

  it('does not track non-tools', () => {
    expect(toolPath(router.resolve('/about'))).toBeUndefined();
  });

  it('repairs old variants and ignores malformed entries', () => {
    expect(visitTool(path, [path.toUpperCase(), `${path}/`, null, {}, '/another', '/another'])).toEqual([path, '/another']);
    expect(visitTool(path, {})).toEqual([path]);
  });

  it('keeps at most twelve distinct visits in most-recent order', () => {
    const previous = Array.from({ length: 20 }, (_, i) => `/test-${i}`);
    expect(visitTool(path, previous)).toEqual([path, ...previous.slice(0, 11)]);
  });
});
