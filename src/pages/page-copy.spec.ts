// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import { createHead } from '@vueuse/head';
import { createPinia } from 'pinia';
import { defineComponent, h, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterView, createMemoryHistory, createRouter } from 'vue-router';
import { expect, it } from 'vitest';
import NotFound from './404.page.vue';
import About from './About.vue';
import { preferredLocale } from '@/modules/i18n/locale-preference';
import { i18nPlugin } from '@/plugins/i18n.plugin';

it('keeps About and 404 content and document titles in sync across navigation and language changes', async () => {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/about', component: About },
      { path: '/:pathMatch(.*)*', component: NotFound },
    ],
  });
  await router.push('/about');
  const host = defineComponent({
    setup() {
      const { locale, availableLocales } = useI18n();
      locale.value = preferredLocale(availableLocales, 'obsolete', ['xx']);
      return { language: locale };
    },
    render: () => h(RouterView),
  });
  const head = createHead();
  async function renderPage() {
    await nextTick();
    head.updateDOM(document, true);
    await flushPromises();
  }
  const wrapper = mount(host, { global: { plugins: [createPinia(), i18nPlugin, head, router] } });
  try {
    await renderPage();
    expect(document.title).toBe('About - IT Tools');
    expect(wrapper.get('h1').text()).toBe('About IT Tools');
    expect(wrapper.text()).toContain('Corentin Thomasset');
    wrapper.vm.language = 'zh';
    await renderPage();
    expect(document.title).toBe('关于 - IT Tools');
    expect(wrapper.get('h1').text()).toBe('关于 IT Tools');
    expect(wrapper.text()).toContain('星轨工坊');
    expect(wrapper.text()).toContain('Corentin Thomasset');
    await router.push('/missing-tool');
    await renderPage();
    expect(document.title).toBe('404 · 页面不存在 - IT Tools');
    expect(wrapper.get('h1').text()).toBe('404 · 页面不存在');
    expect(wrapper.text()).toContain('请检查网址');
    expect(wrapper.get('a').text()).toBe('返回主页');
    wrapper.vm.language = 'de';
    await renderPage();
    expect(document.title).toBe('404 Nicht gefunden - IT Tools');
    expect(wrapper.get('a').text()).toBe('Zurück zur Startseite');
    wrapper.vm.language = 'en';
    await renderPage();
    expect(document.title).toBe('404 · Page not found - IT Tools');
    expect(wrapper.get('a').text()).toBe('Return home');
    await wrapper.get('a').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/');
  }
  finally {
    wrapper.vm.language = 'en';
    wrapper.unmount();
  }
});
