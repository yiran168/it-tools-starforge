// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { createI18n } from 'vue-i18n';
import { expect, it } from 'vitest';
import MimeTypes from './mime-types.vue';

it('paginates the MIME list and resets the page when filtering', async () => {
  const wrapper = mount(MimeTypes, { global: { plugins: [createPinia(), createI18n({ legacy: false, locale: 'en' })] } });
  expect(wrapper.findAll('tbody tr')).toHaveLength(40);
  await wrapper.findAll('button').find(button => button.text() === 'Next')!.trigger('click');
  await wrapper.get('[data-test-id="mime-filter"]').setValue('paper.pdf');
  expect(wrapper.get('tbody').text()).toContain('application/pdf');
  expect(wrapper.get('[role="status"]').text()).toContain('Preferred type: application/pdf');
  wrapper.unmount();
});
