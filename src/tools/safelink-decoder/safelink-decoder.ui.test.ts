// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { createI18n } from 'vue-i18n';
import { expect, it } from 'vitest';
import Inspector from './safelink-decoder.vue';

it('presents a non-interactive destination and clears stale output on edit', async () => {
  const wrapper = mount(Inspector, { global: { plugins: [createPinia(), createI18n({ legacy: false, locale: 'en' })] } });
  const input = wrapper.get('[data-test-id="safe-link-input"]');
  await input.setValue('https://region.safelinks.protection.outlook.com/?url=https%3A%2F%2Fexample.org%2Fnotes');
  expect(wrapper.get('bdi').text()).toBe('example.org');
  expect(wrapper.find('a, img, iframe').exists()).toBe(false);
  expect(wrapper.get('textarea').attributes('readonly')).toBeDefined();
  await input.setValue('incomplete');
  expect(wrapper.find('textarea').exists()).toBe(false);
  expect(wrapper.find('[role="alert"]').exists()).toBe(true);
  wrapper.unmount();
});
