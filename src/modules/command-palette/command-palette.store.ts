import { defineStore } from 'pinia';
import _ from 'lodash';
import Fuse from 'fuse.js';
import type { PaletteOption } from './command-palette.types';
import { byPath, orderedCatalog } from '@/pages/catalog';
import { findTools } from '@/pages/discovery';
import { useToolStore } from '@/tools/tools.store';
import { useStyleStore } from '@/stores/style.store';

import SunIcon from '~icons/mdi/white-balance-sunny';
import GithubIcon from '~icons/mdi/github';
import BugIcon from '~icons/mdi/bug-outline';
import DiceIcon from '~icons/mdi/dice-5';
import InfoIcon from '~icons/mdi/information-outline';

import { useSiteLinks } from '@/use-site-links';

export const useCommandPaletteStore = defineStore('command-palette', () => {
  const toolStore = useToolStore();
  const siteLinks = useSiteLinks();
  const styleStore = useStyleStore();
  const router = useRouter();
  const searchPrompt = ref('');

  const { locale } = useI18n();
  const zh = computed(() => locale.value === 'zh');
  const recent = useStorage<string[]>('sf-recent-tools', []);
  const ordered = computed(() => orderedCatalog(toolStore.tools));

  const actions = computed<PaletteOption[]>(() => [
    {
      name: zh.value ? '随机工具' : 'Random tool',
      description: zh.value ? '随机打开一个工具。' : 'Get a random tool from the list.',
      action: () => {
        const { path } = _.sample(toolStore.tools)!;
        router.push(path);
      },
      icon: DiceIcon,
      category: 'Tools',
      keywords: ['random', 'tool', 'pick', 'choose', 'select', '随机', '随机工具'],
      closeOnSelect: true,
    },
    {
      name: zh.value ? '切换深浅主题' : 'Toggle dark mode',
      description: zh.value ? '切换深色或浅色界面。' : 'Toggle dark mode on or off.',
      action: () => styleStore.toggleDark(),
      icon: SunIcon,
      category: 'Actions',
      keywords: ['dark', 'theme', 'toggle', 'mode', 'light', 'system', '主题', '明暗', '深色', '浅色', '夜间模式'],
    },
    ...(siteLinks.value.github
      ? [
          {
            name: zh.value ? 'GitHub 仓库' : 'GitHub repository',
            href: siteLinks.value.github,
            category: 'External',
            description: zh.value ? '查看 IT Tools 的开源代码。' : 'View the IT Tools source code on GitHub.',
            keywords: ['github', 'repo', 'repository', 'source', 'code'],
            icon: GithubIcon,
          },
          {
            name: zh.value ? '反馈问题' : 'Report a bug',
            description: zh.value ? '在本站仓库提交问题。' : 'Report a bug in this edition’s repository.',
            href: `${siteLinks.value.github}/issues/new/choose`,
            category: 'Actions',
            keywords: ['report', 'issue', 'bug', 'problem', 'error'],
            icon: BugIcon,
          },
        ]
      : []),
    {
      name: zh.value ? '关于' : 'About',
      description: zh.value ? '了解更多关于 IT Tools 的信息。' : 'Learn more about IT Tools.',
      to: '/about',
      category: 'Pages',
      keywords: ['about', 'learn', 'more', 'info', 'information', '关于'],
      icon: InfoIcon,
    },
  ]);

  const commandIndex = computed(() => new Fuse<PaletteOption>(actions.value, {
    keys: [{ name: 'name', weight: 2 }, 'description', 'keywords'],
    threshold: 0.28,
    ignoreLocation: true,
  }));
  const filteredSearchResult = computed<PaletteOption[]>(() => {
    const query = searchPrompt.value.trim();
    const favoritesOnly = query.startsWith('@');
    const commandsOnly = query.startsWith('>');
    const term = favoritesOnly || commandsOnly ? query.slice(1).trim() : query;
    const commands = term ? commandIndex.value.search(term).map(({ item }) => item) : actions.value;
    if (commandsOnly) {
      return commands;
    }

    const pins = toolStore.favoriteTools;
    const history = Array.isArray(recent.value) ? recent.value : [];
    const scoped = favoritesOnly ? pins : ordered.value;
    const tools = !query
      ? byPath(scoped, [...pins.map(tool => tool.path), ...history]).slice(0, 5)
      : findTools(scoped, term);
    const favorites = new Set(pins.map(tool => tool.path));
    const options: PaletteOption[] = tools.map(tool => ({
      name: tool.name,
      description: tool.description,
      icon: tool.icon,
      to: tool.path,
      category: tool.category,
      saved: favorites.has(tool.path),
    }));
    return favoritesOnly ? options : [...options, ...commands];
  });

  return { filteredSearchResult, searchPrompt };
});
