// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { createI18n } from 'vue-i18n';
import { expect, it } from 'vitest';
import Parser from './jwt-parser.vue';

it('labels the built-in sample as unverified and removes stale claims on invalid input', async () => {
  const wrapper = mount(Parser, { global: { plugins: [createPinia(), createI18n({ legacy: false, locale: 'en' })] } });
  try {
    expect(wrapper.text()).toContain('Signature not verified');
    expect(wrapper.get('[role="status"]').text()).toContain('No expiration claim');
    const json = (wrapper.get('[data-test-id="workbench-output"]').element as HTMLTextAreaElement).value;
    expect(Object.keys(JSON.parse(json))).toEqual(['header', 'payload']);
    await wrapper.get('[data-test-id="jwt-input"]').setValue('incomplete');
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    expect(wrapper.find('details').exists()).toBe(false);
    expect(wrapper.find('table').exists()).toBe(false);
  }
  finally {
    wrapper.unmount();
  }
});
