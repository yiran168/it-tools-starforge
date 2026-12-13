// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { createI18n } from 'vue-i18n';
import { expect, it } from 'vitest';
import Encoder from './url-encoder.vue';

it('round-trips significant whitespace and clears invalid decoded output', async () => {
  const wrapper = mount(Encoder, { global: { plugins: [createPinia(), createI18n({ legacy: false, locale: 'zh' })] } });
  await wrapper.get('[data-test-id="encode-input"]').setValue(' + ');
  await wrapper.get('input[type="checkbox"]').setValue(true);
  expect((wrapper.get('[data-test-id="encode-output"]').element as HTMLTextAreaElement).value).toBe('+%2B+');
  await wrapper.findAll('button').find(button => button.text() === '送入解码')!.trigger('click');
  const output = wrapper.get('[data-test-id="decode-output"]').element as HTMLTextAreaElement;
  expect(output.value).toBe(' + ');
  await wrapper.get('[data-test-id="decode-input"]').setValue('%');
  expect(wrapper.get('[role="alert"]').text()).toContain('UTF-8');
  expect(output.value).toBe('');
  wrapper.unmount();
});
