<script setup lang="ts">
import { useStorage } from '@vueuse/core';
import { IconChevronDown } from '@tabler/icons-vue';
import { RouterLink, useRoute } from 'vue-router';
import StationIcon from './StationIcon.vue';
import { stationCopy } from './station.copy';
import { toolsWithCategory } from '@/tools';
import { toolPath } from '@/layouts/tool-path';
import type { ToolCategory } from '@/tools/tools.types';
import { useStyleStore } from '@/stores/style.store';

const props = defineProps<{ toolsByCategory: ToolCategory[] }>();
const route = useRoute();
const style = useStyleStore();
const { t, locale } = useI18n();
const copy = computed(() => stationCopy(locale.value));
const categoryByPath = new Map(toolsWithCategory.map(tool => [tool.path, tool.category]));
const collapsed = useStorage<Record<string, boolean>>('menu-tool-option:collapsed-categories', {});

function isFavorite(category: ToolCategory) {
  return category.name === t('tools.categories.favorite-tools');
}

function station(category: ToolCategory) {
  return isFavorite(category) ? 'favorite' : categoryByPath.get(category.components[0]?.path) ?? category.name;
}

function current(category: ToolCategory) {
  return category.components.some(tool => tool.path === toolPath(route));
}

function isClosed(category: ToolCategory) {
  // Prefer stable keys across language changes and still read older localized preferences.
  const saved = collapsed.value?.[`station:${station(category)}`] ?? collapsed.value?.[category.name];
  return typeof saved === 'boolean' ? saved : !(isFavorite(category) || current(category));
}

const expanded = computed(() => props.toolsByCategory.every(category => !isClosed(category)));

function setClosed(groups: ToolCategory[], closed: boolean) {
  const next = { ...collapsed.value };
  for (const category of groups) {
    next[`station:${station(category)}`] = closed;
  }
  collapsed.value = next;
}

function closeDrawer() {
  if (style.isSmallScreen) {
    style.isMenuCollapsed = true;
  }
}
</script>

<template>
  <div class="sf-rail-kicker">
    <span>{{ copy.groups }}</span>
    <button type="button" class="sf-toggle-groups" aria-controls="sf-stations" @click="setClosed(props.toolsByCategory, expanded)">
      {{ expanded ? copy.close : copy.open }}
    </button>
  </div>
  <div id="sf-stations" class="sf-groups">
    <section v-for="(category, index) in props.toolsByCategory" :key="category.name">
      <button
        type="button"
        class="sf-group"
        :class="{ current: current(category) }"
        :aria-expanded="!isClosed(category)"
        :aria-controls="`sf-group-${index}`"
        @click="setClosed([category], !isClosed(category))"
      >
        <StationIcon :station="station(category)" />
        <span>{{ category.name }}</span>
        <small>{{ category.components.length }}</small>
        <IconChevronDown aria-hidden="true" width="16" height="16" class="sf-chevron" />
      </button>
      <div v-show="!isClosed(category)" :id="`sf-group-${index}`" class="sf-children">
        <RouterLink
          v-for="tool in category.components"
          :key="tool.path"
          class="sf-tool-link"
          :to="tool.path"
          @click="closeDrawer"
        >
          <n-icon aria-hidden="true" :component="tool.icon" size="17" />
          <span>{{ tool.name }}</span>
          <span v-if="tool.isNew" class="sf-new" :title="t('home.categories.newestTools')" />
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.sf-rail-kicker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: .25rem;
  padding-inline: 10px 6px;
  margin-block: 12px 2px;
  font-size: .8rem;
  font-weight: 650;
  color: var(--sf-muted);
}
.sf-rail-kicker > span { letter-spacing: .06em; text-transform: uppercase; }
.sf-toggle-groups {
  min-height: 34px;
  padding-inline: 6px;
  font: inherit;
  color: var(--sf-accent);
  background: none;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
.sf-toggle-groups:hover { background: var(--sf-soft); }
.sf-groups { display: grid; gap: 1px; grid-template-columns: minmax(0,1fr); }
.sf-group, .sf-tool-link {
  display: flex;
  align-items: center;
  text-align: start;
  gap: 11px;
  font: inherit;
  font-size: 0.91rem;
  color: var(--sf-text);
  background: transparent;
  border: none;
  width: 100%;
  padding: 9px 10px;
  min-height: 44px;
  line-height: 1.4;
  border-radius: 11px;
  text-decoration: none;
  cursor: pointer;
  overflow-wrap: anywhere;
}
.sf-group { font-weight: 600; }
.sf-group[aria-expanded=true] { background: var(--nova-sky); }
.sf-group[aria-expanded=true] small { color: var(--sf-accent); }
@media (prefers-reduced-motion: no-preference) and (hover: hover) {
  .sf-group .sf-station { transition: transform .18s; }
  .sf-group:hover .sf-station { transform: translateY(-1px) rotate(-5deg); }
}
.sf-tool-link .n-icon, .sf-chevron { flex-shrink: 0; color: var(--sf-muted); }
.sf-group small { margin-inline-start: auto; font-size: .78rem; color: var(--sf-muted); font-variant-numeric: tabular-nums; }
.sf-chevron { transition: transform .2s ease; }
.sf-group[aria-expanded=true] .sf-chevron { transform: rotate(180deg); }
.sf-group:hover, .sf-tool-link:hover, .sf-tool-link.router-link-exact-active { background: var(--sf-soft); color: var(--sf-accent); }
.sf-group.current, .sf-tool-link.router-link-exact-active .n-icon { color: var(--sf-accent); }
.sf-children { margin: 3px 0 9px 21px; padding-left: 8px; border-left: 2px solid var(--sf-line); }
.sf-tool-link.router-link-exact-active { font-weight: 700; box-shadow: inset 3px 0 var(--sf-accent); }
.sf-tool-link { font-size: .875rem; color: var(--sf-muted); gap: 8px; padding: 8px 9px; min-height: 38px; }
.sf-new { flex-shrink: 0; width: 6px; height: 6px; border-radius: 50%; background: var(--sf-mint); }
@media (pointer: coarse) { .sf-tool-link { min-height: 44px; } }
</style>
