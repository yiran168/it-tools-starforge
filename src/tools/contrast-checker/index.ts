import { Palette } from '@vicons/tabler';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.contrast-checker.title'),
  description: translate('tools.contrast-checker.description'),
  path: '/contrast-checker',
  keywords: ['contrast', 'checker', 'wcag', 'colors', 'accessibility', '无障碍', '对比度', '配色'],
  component: () => import('./contrast-checker.vue'),
  icon: Palette,
  createdAt: new Date('2026-12-12'),
});
