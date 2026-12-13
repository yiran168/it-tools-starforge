import { type MaybeRef, get, useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';
import { watch } from 'vue';
import _ from 'lodash';
import type { Tool, ToolCategory, ToolWithCategory } from './tools.types';
import { favoriteResolver } from './favorite-paths';
import { toolsWithCategory } from './index';

export const useToolStore = defineStore('tools', () => {
  const saved = useStorage<string[]>('favoriteToolsName', []);
  const { t, te, availableLocales } = useI18n();
  // Keep both discovery languages available even when the UI uses a third
  // locale. Labels are bundled; searching never sends a request.
  const searchTitles = new Map(toolsWithCategory.map(({ path }) => {
    const key = `tools.${path.slice(1)}.title`;
    const titles = ['en', 'zh'].filter(lang => te(key, lang)).map(lang => t(key, {}, { locale: lang }));
    return [path, titles] as const;
  }));
  const normalize = favoriteResolver(toolsWithCategory, (path) => {
    const key = `tools.${path.slice(1)}.title`;
    return availableLocales.filter(lang => te(key, lang)).map(lang => t(key, {}, { locale: lang }));
  });
  const favoritePaths = computed(() => normalize(saved.value));
  watch(favoritePaths, (paths) => {
    if (!_.isEqual(paths, saved.value)) {
      saved.value = paths;
    }
  }, { immediate: true });

  const tools = computed<ToolWithCategory[]>(() => toolsWithCategory.map((tool) => {
    const toolI18nKey = tool.path.replace(/\//g, '');

    return ({
      ...tool,
      path: tool.path,
      searchTitles: searchTitles.get(tool.path),
      name: t(`tools.${toolI18nKey}.title`, tool.name),
      description: t(`tools.${toolI18nKey}.description`, tool.description),
      category: t(`tools.categories.${tool.category.toLowerCase()}`, tool.category),
    });
  }));

  const toolsByCategory = computed<ToolCategory[]>(() => {
    return _.chain(tools.value)
      .groupBy('category')
      .map((components, name, path) => ({
        name,
        path,
        components,
      }))
      .value();
  });

  const byPath = computed(() => new Map(tools.value.map(tool => [tool.path, tool])));
  const favoriteTools = computed(() => favoritePaths.value
    .map(path => byPath.value.get(path))
    .filter((tool): tool is ToolWithCategory => !!tool));

  return {
    tools,
    favoriteTools,
    toolsByCategory,
    newTools: computed(() => tools.value.filter(({ isNew }) => isNew)),

    addToolToFavorites({ tool }: { tool: MaybeRef<Tool> }) {
      const toolPath = get(tool).path;
      if (toolPath && !favoritePaths.value.includes(toolPath)) {
        saved.value = [...favoritePaths.value, toolPath];
      }
    },

    removeToolFromFavorites({ tool }: { tool: MaybeRef<Tool> }) {
      saved.value = favoritePaths.value.filter(path => path !== get(tool).path);
    },

    isToolFavorite({ tool }: { tool: MaybeRef<Tool> }) {
      return favoritePaths.value.includes(get(tool).path);
    },

    updateFavoriteTools(newOrder: ToolWithCategory[]) {
      // Keep unknown or temporarily unavailable entries when reordering visible cards.
      const unknown = favoritePaths.value.filter(path => !byPath.value.has(path));
      saved.value = normalize([...newOrder.map(tool => tool.path), ...unknown]);
    },
  };
});
