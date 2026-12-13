<script lang="ts" setup>
import { RouterLink, useRoute } from 'vue-router';
import { IconBrandGithub, IconBrandX, IconCoffee, IconInfoCircle, IconLayoutGrid, IconLayoutSidebar, IconMenu2, IconX } from '@tabler/icons-vue';
import { useStorage } from '@vueuse/core';
import MenuLayout from '../components/MenuLayout.vue';
import NavbarButtons from '../components/NavbarButtons.vue';
import { toolPath, visitTool } from './tool-path';
import { useStyleStore } from '@/stores/style.store';
import { config } from '@/config';
import type { ToolCategory } from '@/tools/tools.types';
import { useToolStore } from '@/tools/tools.store';
import CollapsibleToolMenu from '@/components/CollapsibleToolMenu.vue';
import StarforgeAccent from '@/components/StarforgeAccent.vue';
import CommandPalette from '@/modules/command-palette/command-palette.vue';

import { useSiteLinks } from '@/use-site-links';

const siteLinks = useSiteLinks();
const style = useStyleStore();
const palette = ref<InstanceType<typeof CommandPalette>>();
function openSearch(origin: HTMLElement) {
  palette.value?.open(origin);
}
defineExpose({ openSearch });
const route = useRoute();
const { t } = useI18n();
const store = useToolStore();
const tools = computed<ToolCategory[]>(() => [
  ...(store.favoriteTools.length > 0 ? [{ name: t('tools.categories.favorite-tools'), components: store.favoriteTools }] : []),
  ...store.toolsByCategory,
]);
const path = computed(() => toolPath(route));
const activeTool = computed(() => store.tools.find(tool => tool.path === path.value));
const recent = useStorage<string[]>('sf-recent-tools', []);
watch(path, (current) => {
  if (current) {
    recent.value = visitTool(current, recent.value);
  }
}, { immediate: true });

function closeMenu() {
  if (style.isSmallScreen) {
    style.isMenuCollapsed = true;
  }
}
</script>

<template>
  <MenuLayout>
    <template #sider>
      <div class="sf-rail" :class="{ 'is-quiet': activeTool && style.toolFocus }">
        <div class="sf-brand-row">
          <RouterLink to="/" class="sf-brand" :aria-label="`IT Tools · ${t('home.home')}`" @click="closeMenu">
            <img src="/starforge-conductor-v2.svg" alt="" width="49" height="49">
            <span>IT Tools<small>STARFORGE</small></span>
          </RouterLink>
          <button v-if="style.isSmallScreen" type="button" class="sf-icon-action" :aria-label="t('home.toggleMenu')" @click="closeMenu">
            <IconX width="22" height="22" />
          </button>
        </div>
        <StarforgeAccent v-if="style.isSmallScreen && (!activeTool || !style.toolFocus)" mode="rail" />
        <div v-if="style.isSmallScreen" class="sf-rail-settings">
          <locale-selector class="sf-language" />
          <a v-if="siteLinks.github" class="sf-icon-action" :href="siteLinks.github" target="_blank" rel="noopener noreferrer" :aria-label="t('home.nav.githubRepository')">
            <IconBrandGithub width="22" height="22" />
          </a>
        </div>
        <nav :aria-label="t('home.categories.allTools')" class="sf-nav">
          <RouterLink class="sf-nav-home" to="/" @click="closeMenu">
            <IconLayoutGrid width="20" height="20" /> {{ t('home.categories.allTools') }}
          </RouterLink>
          <CollapsibleToolMenu :tools-by-category="tools" />
        </nav>
        <footer class="sf-rail-footer">
          <div class="sf-rail-links">
            <RouterLink to="/about" @click="closeMenu">
              <IconInfoCircle width="17" height="17" />{{ t('home.nav.aboutLabel') }}
            </RouterLink>
            <a v-if="siteLinks.sponsor" :href="siteLinks.sponsor" target="_blank" rel="noopener noreferrer" :title="t('home.support')" :aria-label="t('home.support')"><IconCoffee width="18" height="18" /></a>
            <a v-if="siteLinks.x" :href="siteLinks.x" target="_blank" rel="noopener noreferrer" :aria-label="t('home.nav.twitterXAccount')"><IconBrandX width="17" height="17" /></a>
          </div>
          <a href="https://corentin.tech" target="_blank" rel="noopener noreferrer">IT Tools © Corentin Thomasset</a>
        </footer>
      </div>
    </template>
    <template #content>
      <header class="sf-bar">
        <div class="sf-bar-inner">
          <button
            type="button" class="sf-icon-action"
            :aria-label="t('home.toggleMenu')" :aria-expanded="!style.isMenuCollapsed"
            :aria-controls="style.isMenuCollapsed ? undefined : 'sf-nav'"
            @click="style.isMenuCollapsed = !style.isMenuCollapsed"
          >
            <IconMenu2 v-if="style.isSmallScreen" width="22" height="22" />
            <IconLayoutSidebar v-else width="21" height="21" />
          </button>
          <RouterLink v-if="style.isSmallScreen || style.isMenuCollapsed" to="/" class="sf-brand sf-brand-small" :aria-label="`IT Tools · ${t('home.home')}`">
            <img src="/starforge-conductor-v2.svg" alt="" width="37" height="37"><span>IT Tools</span>
          </RouterLink>
          <div v-else class="sf-trail">
            <RouterLink to="/">
              {{ t('home.home') }}
            </RouterLink>
            <template v-if="activeTool || route.name === 'about' || route.name === 'NotFound'">
              <span class="sf-orbit-marker" aria-hidden="true">✦</span>
              <span>{{ activeTool?.category ?? (route.name === 'NotFound' ? t('404.notFound') : t('home.nav.aboutLabel')) }}</span>
            </template>
          </div>
          <div class="sf-bar-tools">
            <RouterLink v-if="config.app.env === 'development' && !style.isSmallScreen" to="/c-lib" class="sf-icon-action" :aria-label="t('home.uiLib')">
              <icon-mdi:brush-variant />
            </RouterLink>
            <CommandPalette ref="palette" />
            <locale-selector v-if="!style.isSmallScreen" class="sf-language" />
            <NavbarButtons />
          </div>
        </div>
      </header>
      <main id="sf-main" class="sf-main" tabindex="-1">
        <slot />
      </main>
    </template>
  </MenuLayout>
</template>

<style scoped>
.sf-rail { display: flex; flex-direction: column; padding: 0 16px; min-height: 100%; }
.sf-brand-row, .sf-rail-settings, .sf-bar-inner, .sf-bar-tools, .sf-rail-links, .sf-rail-links a, .sf-nav-home, .sf-trail, .sf-brand {
  display: flex;
  align-items: center;
}
.sf-brand-row { min-height: 82px; padding: 0 8px; justify-content: space-between; }
.sf-brand {
  color: var(--sf-text);
  text-decoration: none;
  font: 850 1.48rem/1.1 var(--sf-font);
  gap: 10px;
  letter-spacing: -.045em;
  white-space: nowrap;
}
.sf-brand small { display: block; margin-top: .24em; font: 750 .66rem/1.2 ui-monospace, monospace; letter-spacing: .16em; color: var(--sf-accent); }
.sf-brand img { flex-shrink: 0; }
@media (prefers-reduced-motion: no-preference) {
  .sf-brand:hover img { animation: salute .4s ease-in-out; }
  @keyframes salute { 30% { transform: rotate(-9deg); } 65% { transform: rotate(5deg); } }
}
.sf-brand-small { font-size: 1.12rem; gap: 7px; }
.sf-rail:not(.is-quiet) .sf-brand-row {
  background:
    linear-gradient(90deg, var(--sf-accent) 0 55%, var(--nova-gold) 55% 77%, #e9685f 77%) bottom left / 100% 3px no-repeat;
  margin-bottom: 10px;
}
.sf-rail-settings { gap: 12px; margin: 2px 6px 12px; }
.sf-rail-settings .sf-language { flex: 1; }
.sf-nav { margin-block: 5px 32px; }
.sf-nav-home { padding: 12px; border-radius: 11px; color: var(--sf-text); text-decoration: none; font-size: .95rem; font-weight: 650; gap: 11px; }
.sf-nav-home:hover { background: var(--sf-soft); color: var(--sf-accent); }
.sf-nav-home.router-link-exact-active { background: var(--sf-accent); color: var(--sf-panel); }
.sf-nav-home.router-link-exact-active::after {
  content: "";
  margin-inline-start: auto;
  width: .52rem;
  height: .52rem;
  border: 2px solid currentColor;
  border-radius: 50%;
}
.sf-rail-footer { margin-top: auto; border-top: 1px solid var(--sf-line); padding: 14px 9px max(20px,env(safe-area-inset-bottom)); color: var(--sf-muted); font-size: .78rem; }
.sf-rail-footer a, .sf-trail a { color: inherit; text-decoration: none; }
.sf-rail-links a { min-height: 40px; min-width: 32px; justify-content: center; font-size: .875rem; gap: 6px; }
.sf-rail-links a:first-child { margin-inline-end: auto; }
.sf-rail-footer a:hover, .sf-trail a:hover { color: var(--sf-accent); }
.sf-bar {
  position: sticky;
  top: 0;
  z-index: 8;
  background: var(--sf-panel);
  border-bottom: 1px solid var(--sf-line);
}
.sf-bar-inner, .sf-main { width: 100%; max-width: 1560px; margin: 0 auto; padding-inline: clamp(16px, 3vw, 40px); }
.sf-bar-inner { min-height: 64px; gap: 14px; }
.sf-bar-tools { gap: 6px; margin-inline-start: auto; }
.sf-bar-tools .sf-language { min-width: 118px; margin-inline: 5px; }
.sf-trail { gap: 12px; font-weight: 600; min-width: 0; color: var(--sf-muted); font-size: .92rem; }
.sf-orbit-marker { color: var(--sf-accent); font-size: .7rem; }
.sf-trail span:last-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--sf-text); }
.sf-main:focus-visible { outline: 2px solid var(--sf-accent); outline-offset: -2px; }
.sf-main { padding-top: 22px; padding-bottom: max(52px,env(safe-area-inset-bottom)); }
@media (max-width: 960px) {
  .sf-bar-inner { min-height: 60px; gap: 5px; padding-inline: 12px; }
  .sf-bar-tools { gap: 2px; }
  .sf-main { padding-top: 16px; }
}
@media (max-width: 365px) {
  .sf-brand-small span { display: none; }
}
</style>
