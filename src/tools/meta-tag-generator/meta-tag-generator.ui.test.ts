// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { createI18n } from 'vue-i18n';
import { expect, it } from 'vitest';
import Generator from './meta-tag-generator.vue';

it('shows a text-only preview and suppresses invalid tag output', async () => {
  const wrapper = mount(Generator, {
    global: {
      plugins: [createPinia(), createI18n({ legacy: false, locale: 'en' })],
      stubs: { TextareaCopyable: true },
    },
  });
  await wrapper.get('[data-test-id="title"]').setValue('Hello & 🌙');
  expect(wrapper.text()).toContain('Hello & 🌙');
  expect(wrapper.text()).toContain('Title: 9');
  await wrapper.get('[data-test-id="image"]').setValue('/cover.png');
  expect(wrapper.find('[role="alert"]').exists()).toBe(true);
  expect(wrapper.find('textarea-copyable-stub').exists()).toBe(false);
  await wrapper.get('[data-test-id="image"]').setValue('https://example.org/cover.png');
  expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  expect(wrapper.find('img, iframe').exists()).toBe(false);
  expect(wrapper.get('textarea-copyable-stub').attributes('value')).toContain('<title>Hello &amp; 🌙</title>');
  wrapper.unmount();
});
