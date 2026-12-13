<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router';
import { NGlobalStyle, NMessageProvider, NNotificationProvider, darkTheme } from 'naive-ui';
import { darkThemeOverrides, lightThemeOverrides } from './themes';
import { layouts } from './layouts';
import { preferredLocale } from './modules/i18n/locale-preference';
import { useStyleStore } from './stores/style.store';

const route = useRoute();
const layout = computed(() => route?.meta?.layout ?? layouts.base);
const styleStore = useStyleStore();

const theme = computed(() => (styleStore.isDarkTheme ? darkTheme : null));
const themeOverrides = computed(() => (styleStore.isDarkTheme ? darkThemeOverrides : lightThemeOverrides));

// Route changes can replace the entire layout. Restore keyboard navigation at
// the new content, without overriding an input explicitly focused by a tool.
watch([() => route.path, () => route.matched.length], async ([path], [previous, previousMatches]) => {
  // The router's first resolution is not a user navigation. Focusing <main>
  // then draws a viewport-sized ring and can steal native initial focus.
  if (!previousMatches || previous === path) {
    return;
  }
  await nextTick();
  if (!document.activeElement?.closest('#sf-main input, #sf-main textarea, #sf-main [contenteditable]')) {
    document.getElementById('sf-main')?.focus({ preventScroll: true });
  }
});

const { locale, availableLocales } = useI18n();
const savedLanguage = useStorage<string>('locale', '', undefined, { writeDefaults: false });
const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
locale.value = preferredLocale(availableLocales, savedLanguage.value, languages);
watch(locale, (language) => {
  savedLanguage.value = language;
});
watch(savedLanguage, (language) => {
  locale.value = preferredLocale(availableLocales, language, languages);
});
watchEffect(() => {
  document.documentElement.lang = locale.value === 'zh' ? 'zh-CN' : locale.value;
});
</script>

<template>
  <n-config-provider :theme="theme" :theme-overrides="themeOverrides">
    <NGlobalStyle />
    <NMessageProvider placement="bottom">
      <NNotificationProvider placement="bottom-right">
        <component :is="layout">
          <RouterView />
        </component>
      </NNotificationProvider>
    </NMessageProvider>
  </n-config-provider>
</template>

<style>
body {
  min-height: 100%;
  margin: 0;
  padding: 0;
}

html {
  height: 100%;
  margin: 0;
  padding: 0;
}

* {
  box-sizing: border-box;
}
</style>

<style>
:root {
  --sf-font: Inter, "Segoe UI", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
  --sf-bg: #f1f6fa;
  --sf-panel: #fff;
  --sf-soft: #e4f4f2;
  --sf-line: #d0dce6;
  --sf-text: #192c4b;
  --sf-muted: #4c6279;
  --sf-accent: #086873;
  --sf-mint: #856022;
  --sf-shadow: 0 3px 0 rgb(25 44 75 / 6%);
  --nova-red: #ae393d;
  --nova-gold: #ffcb55;
  --nova-sky: #ecf4fa;
  --nova-ink: var(--sf-text);
  --nova-muted: var(--sf-muted);
  --nova-paper: var(--sf-panel);
  --nova-rim: var(--sf-line);
  --nova-teal: var(--sf-accent);
  --nova-tint: var(--sf-soft);
  color-scheme: light;
}
:root.dark {
  --sf-bg: #0e1b2c;
  --sf-panel: #16283d;
  --sf-soft: #203d50;
  --sf-line: #344d65;
  --sf-text: #f1f7ff;
  --sf-muted: #b5c9dc;
  --sf-accent: #79dfdc;
  --sf-mint: #ffcb75;
  --sf-shadow: 0 3px 0 rgb(5 13 27 / 28%);
  --nova-red: #ffaaa2;
  --nova-sky: #1a3046;
  --nova-ink: var(--sf-text);
  --nova-muted: var(--sf-muted);
  --nova-paper: var(--sf-panel);
  --nova-rim: var(--sf-line);
  --nova-teal: var(--sf-accent);
  --nova-tint: var(--sf-soft);
  color-scheme: dark;
}
body { background: var(--sf-bg); font-family: var(--sf-font); }
.sf-icon-action {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  background: transparent;
  color: var(--sf-text);
  transition: color .18s, background-color .18s;
}
.sf-icon-action:hover { color: var(--sf-accent); background: var(--sf-soft); }
.sf-anime-icon { position: relative; }
.sf-anime-icon::after {
  content: "";
  position: absolute;
  inset: -2px -2px auto auto;
  width: 15px;
  height: 15px;
  background: var(--nova-gold);
  clip-path: polygon(50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%);
  filter: drop-shadow(0 1px 0 #192c4b);
  pointer-events: none;
}
@media (forced-colors: active) {
  .sf-anime-icon::after { display: none; }
}
.sf-frame :is(button, a, [tabindex]:not([tabindex="-1"])):focus-visible, .sf-mobile :is(a, button, [tabindex]):focus-visible {
  outline: 2px solid var(--sf-accent);
  outline-offset: 2px;
}
.sf-frame .c-card { border-radius: 13px; box-shadow: var(--sf-shadow); }
.sf-frame .c-card-title { color: var(--sf-text); font-weight: 700; }
.sf-frame .c-card-title::before {
  content: "";
  display: inline-block;
  width: 5px;
  height: .88em;
  margin-inline-end: .5em;
  border-radius: 2px;
  background: var(--sf-accent);
  vertical-align: -.04em;
}
.sf-frame .c-button:not(.round, .circle), .sf-frame .c-select .c-select-input, .sf-mobile .c-select .c-select-input, .sf-frame .c-input-text .input-wrapper { border-radius: 9px; }
.sf-frame .c-select .c-select-dropdown, .sf-mobile .c-select .c-select-dropdown { border-radius: 12px; border: 1px solid var(--sf-line); }
.sf-frame .c-input-text .input-wrapper:focus-within {
  border-color: var(--sf-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--sf-accent) 15%, transparent);
}
.sf-frame .c-input-text.error .input-wrapper { border-color: var(--nova-red); }
.sf-frame .c-input-text.error .feedback { color: var(--nova-red); }
/* Color-picker values must remain readable regardless of the chosen swatch. */
.sf-frame .n-color-picker-trigger__value {
  padding: 1px 6px;
  border-radius: 4px;
  color: var(--sf-text) !important;
  background: var(--sf-panel);
}
@media (max-width: 600px) {
  .sf-frame .c-card { padding: 16px; }
  .sf-frame .c-input-text input, .sf-frame .c-input-text textarea { font-size: 1rem; }
}
.sf-rail.is-quiet *,
.sf-frame.is-focused :is(.sf-bar, .sf-sidebar, .sf-intro, .sf-tool-chapter, .sf-related) *,
.sf-frame.is-focused .sf-anime-icon::after {
  animation: none !important;
  transition: none !important;
}
.sf-frame.is-focused .sf-anime-icon::after { display: none; }
@media (prefers-reduced-motion: reduce) {
  .sf-frame *, .sf-mobile * { transition-duration: .01ms !important; animation-duration: .01ms !important; }
}
</style>
