import { List } from '@vicons/tabler';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.csv-to-json.title'),
  description: translate('tools.csv-to-json.description'),
  path: '/csv-to-json',
  keywords: ['csv', 'tsv', 'json', 'spreadsheet', '表格', '转换'],
  component: () => import('./csv-to-json.vue'),
  icon: List,
  createdAt: new Date('2026-12-12'),
});
