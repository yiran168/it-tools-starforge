// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { createHead } from '@vueuse/head';
import { createMemoryHistory, createRouter } from 'vue-router';
import { describe, expect, it } from 'vitest';
import Home from './Home.page.vue';
import { filterCatalog } from './catalog';
import { i18nPlugin } from '@/plugins/i18n.plugin';
import { useToolStore } from '@/tools/tools.store';

describe('Home catalog', () => {
  it('filters, navigates and exposes starred and recent collections', async () => {
    localStorage.clear();
    localStorage.setItem('sf-recent-tools', JSON.stringify(['/base64-string-converter']));
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: Home },
        { path: '/:all(.*)*', component: { template: '<div />' } },
      ],
    });
    await router.push('/');
    const wrapper = mount(Home, {
      attachTo: document.body,
      global: {
        plugins: [createPinia(), createHead(), i18nPlugin, router],
        stubs: { NIcon: true, CTooltip: { template: '<div><slot /></div>' }, CButton: { template: '<button><slot /></button>' } },
      },
    });
    const store = useToolStore();
    // Every registered label works across language settings and old links
    // find the right tool, instead of only matching its description.
    for (const tool of store.tools) {
      for (const query of [tool.path, ...tool.redirectFrom ?? [], ...tool.searchTitles ?? []]) {
        expect(filterCatalog(store.tools, query, '')[0]?.path, query).toBe(tool.path);
      }
    }
    for (const [query, path] of [
      ['erweima', '/qrcode-generator'], ['二维码', '/qrcode-generator'], ['二維碼', '/qrcode-generator'],
      ['时间戳', '/date-converter'], ['Ｗｉ－Ｆｉ 二维码', '/wifi-qrcode-generator'], ['JSON 转 TS', '/json-to-typescript'],
      ['json→csv', '/json-to-csv'], ['csv2json', '/csv-to-json'], ['JSON 转换为 YAML', '/json-to-yaml-converter'],
      ['yaml json', '/yaml-to-json-converter'], ['json forMat', '/json-prettify'], ['base64 解码', '/base64-string-converter'],
      ['sha-256', '/hash-text'], ['UUIDv7', '/uuid-generator'], ['密码强度', '/password-strength-analyser'],
    ]) {
      expect(filterCatalog(store.tools, query, '')[0]?.path, query).toBe(path);
    }
    // UnoCSS Attributify maps a forwarded size="21" to 5.25rem.
    expect(wrapper.get('.sf-search svg').attributes()).toMatchObject({ width: '21', height: '21' });
    expect(wrapper.find('svg.tabler-icon[size]').exists()).toBe(false);
    const cards = () => wrapper.findAll('.sf-tool');
    expect(cards().length).toBe(store.tools.length);
    expect(cards()[0].get('a').attributes('href')).toBe('/json-prettify');
    expect(cards()[0].get('button').attributes('aria-label')).toContain(cards()[0].get('.sf-tool-title').text());
    await cards()[0].get('button').trigger('click');
    await cards()[1].get('button').trigger('click');
    await wrapper.findAll('.sf-tabs button')[1].trigger('click');
    expect(cards().length).toBe(2);
    expect(wrapper.findAll('.sf-grip').length).toBe(2);
    const handle = cards()[0].get('.sf-grip');
    expect(handle.get('svg').attributes()).toMatchObject({ width: '18', height: '18' });
    expect(handle.get('svg').attributes('size')).toBeUndefined();
    (handle.element as HTMLElement).focus();
    await handle.trigger('keydown', { key: 'ArrowRight' });
    await flushPromises();
    expect(cards()[1].get('a').attributes('href')).toBe('/json-prettify');
    expect(document.activeElement).toBe(handle.element);
    expect(handle.attributes('aria-valuenow')).toBe('2');
    expect(JSON.parse(localStorage.getItem('favoriteToolsName')!)).toEqual(['/base64-string-converter', '/json-prettify']);
    await handle.trigger('keydown', { key: 'ArrowRight' });
    expect(handle.attributes('aria-valuenow')).toBe('2');
    await handle.trigger('keydown', { key: 'Home' });
    expect(handle.attributes('aria-valuenow')).toBe('1');
    await wrapper.get('input').setValue('json');
    expect(wrapper.find('.sf-grip').exists()).toBe(false);
    await wrapper.get('input').setValue('');
    const unstar = async () => {
      const button = cards()[0].get('button');
      (button.element as HTMLButtonElement).focus();
      await button.trigger('click');
      await flushPromises();
    };
    await unstar();
    expect(document.activeElement).toBe(cards()[0].get('a').element);
    await unstar();
    expect(document.activeElement).toBe(wrapper.get('.sf-empty button').element);
    await wrapper.findAll('.sf-tabs button')[2].trigger('click');
    expect(cards().length).toBe(1);
    (wrapper.get('.sf-options button').element as HTMLButtonElement).focus();
    await wrapper.get('.sf-options button').trigger('click');
    await flushPromises();
    expect(document.activeElement).toBe(wrapper.get('.sf-empty button').element);
    expect(cards().length).toBe(0);
    await wrapper.get('.sf-empty button').trigger('click');
    expect(document.activeElement).toBe(wrapper.get('.sf-tabs button').element);
    await wrapper.get('input').setValue('a-inexistent-tool-9876');
    expect(cards().length).toBe(0);
    await wrapper.get('input').trigger('keydown', { key: 'Escape' });
    await wrapper.get('select').setValue(store.toolsByCategory[0].name);
    expect(cards().length).toEqual(store.toolsByCategory[0].components.length);
    await wrapper.get('select').setValue('');
    await wrapper.findAll('.sf-layout button')[1].trigger('click');
    expect(wrapper.find('.sf-list').exists()).toBe(true);
    await wrapper.get('input').setValue('base64 string');
    await wrapper.get('input').trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/base64-string-converter');
    wrapper.unmount();
  });
});
