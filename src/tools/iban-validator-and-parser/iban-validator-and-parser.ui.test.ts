// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { createI18n } from 'vue-i18n';
import { expect, it } from 'vitest';
import Validator from './iban-validator-and-parser.vue';

it('removes the number and detailed fields from view while masked and clears without revealing', async () => {
  const wrapper = mount(Validator, {
    global: {
      plugins: [createPinia(), createI18n({ legacy: false, locale: 'en' })],
      stubs: { CTextCopyable: true, CKeyValueList: true },
    },
  });
  const input = '[data-test-id="iban-input"]';
  const number = 'DE00000000000000000000';
  await wrapper.get(input).setValue(number);
  expect(wrapper.get('[role="status"]').text()).toContain('22 / 22');
  await wrapper.findAll('button').find(button => button.text() === 'Mask number')!.trigger('click');
  expect(wrapper.find(input).exists()).toBe(false);
  expect(wrapper.find('[data-test-id="iban-info"]').exists()).toBe(false);
  expect(wrapper.html()).not.toContain(number);
  expect(wrapper.get('[data-test-id="iban-masked"]').text()).toBe('DE •••• 0000');
  await wrapper.findAll('button').find(button => button.text() === 'Clear')!.trigger('click');
  expect((wrapper.get(input).element as HTMLInputElement).value).toBe('');
  wrapper.unmount();
});
