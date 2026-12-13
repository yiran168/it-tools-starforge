// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { createI18n } from 'vue-i18n';
import { expect, it } from 'vitest';
import Status from './http-status-codes.vue';

it('combines exact codes, family filters, and a resettable empty state', async () => {
  const wrapper = mount(Status, { global: { plugins: [createPinia(), createI18n({ legacy: false, locale: 'en' })] } });
  const query = wrapper.get('[data-test-id="status-search"]');
  await query.setValue('404');
  expect(wrapper.text()).toContain('404 Not Found');
  expect(wrapper.text()).toContain('Matches: 1');
  await wrapper.findAll('button').find(button => button.text() === '2xx')!.trigger('click');
  expect(wrapper.text()).toContain('Matches: 0');
  await wrapper.findAll('button').find(button => button.text() === 'Reset filters')!.trigger('click');
  expect(wrapper.text()).toContain('200 OK');
  await query.setValue(' 4XX ');
  expect(wrapper.text()).toContain('404 Not Found');
  expect(wrapper.text()).not.toContain('200 OK');
  wrapper.unmount();
});
