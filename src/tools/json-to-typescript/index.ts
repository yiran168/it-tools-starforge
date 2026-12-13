import { Code } from '@vicons/tabler';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.json-to-typescript.title'),
  description: translate('tools.json-to-typescript.description'),
  path: '/json-to-typescript',
  keywords: ['json', 'typescript', 'types', 'ts', 'type', 'interface', '类型', '推断'],
  component: () => import('./json-to-typescript.vue'),
  icon: Code,
  createdAt: new Date('2026-12-12'),
});
