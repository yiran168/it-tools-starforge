<script setup lang="ts">
import {
  IconArrowRight, IconArrowUp, IconChevronDown, IconClock, IconHeart, IconLayoutGrid, IconList,
  IconPlayerPauseFilled, IconPlayerPlayFilled, IconSparkles, IconStars, IconTicket, IconTrash, IconX,
} from '@tabler/icons-vue';
import { usePreferredReducedMotion, useStorage } from '@vueuse/core';
import { useHead } from '@vueuse/head';
import { computed, nextTick, ref, shallowRef, watch } from 'vue';
import type { Component } from 'vue';
import CatalogSearch from './CatalogSearch.vue';
import HomeStation from './HomeStation.vue';
import { homeLabels } from './Home.labels';
import { byPath, filterCatalog, orderedCatalog } from './catalog';
import { catalogCopy } from './catalog.copy';
import ToolCard from '@/components/ToolCard.vue';
import { useToolStore } from '@/tools/tools.store';

import { useSiteLinks } from '@/use-site-links';

const siteLinks = useSiteLinks();
const store = useToolStore();
const { t, locale } = useI18n();
const labels = computed(() => homeLabels(locale.value));
const copy = computed(() => catalogCopy(locale.value));
const brand = computed(() => locale.value.startsWith('zh') ? '星轨工坊' : 'Starforge');
useHead(computed(() => ({
  title: `IT Tools · ${brand.value}`,
  meta: [{ name: 'description', content: t('home.subtitle') }],
})));

const hero = ref<HTMLElement>();
const paused = useStorage('sf-station-paused', false);
const results = ref<HTMLElement>();
const tabBar = ref<HTMLElement>();
const resetButton = ref<HTMLButtonElement>();
const reducedMotion = usePreferredReducedMotion();
const search = ref('');
const selection = ref<'all' | 'favorites' | 'recent' | 'new'>('all');
const category = ref('');
const compact = useStorage('sf-compact-catalog', false);
const recentPaths = useStorage<string[]>('sf-recent-tools', []);
const recent = computed(() => byPath(store.tools, Array.isArray(recentPaths.value) ? recentPaths.value : []));
const all = computed(() => orderedCatalog(store.tools));
const tabs = computed(() => [
  { key: 'all', label: t('home.categories.allTools'), icon: IconLayoutGrid, tools: all.value },
  { key: 'favorites', label: t('home.categories.favoriteTools'), icon: IconHeart, tools: store.favoriteTools },
  { key: 'recent', label: copy.value.recent, icon: IconClock, tools: recent.value },
  { key: 'new', label: t('home.categories.newestTools'), icon: IconSparkles, tools: store.newTools },
] as const);
const active = computed(() => tabs.value.find(tab => tab.key === selection.value) ?? tabs.value[0]);
const visible = computed(() => filterCatalog(active.value.tools, search.value, category.value));
const filtered = computed(() => search.value.trim().length > 0 || category.value !== '');
const canReorder = computed(() => selection.value === 'favorites' && !filtered.value && visible.value.length > 1);
const categories = computed(() => store.toolsByCategory.map(group => group.name));
const emptyMessage = computed(() => {
  if (!filtered.value && selection.value === 'favorites') {
    return copy.value.noFavorites;
  }
  if (!filtered.value && selection.value === 'recent') {
    return copy.value.noHistory;
  }
  return copy.value.empty;
});
watch(locale, () => {
  category.value = '';
});

// A removed favorite (or the switch from draggable to plain cards) destroys
// the focused DOM node. Keep keyboard users near their old position instead
// of falling back to <body>. Never take focus from the search or filters.
watch(visible, async (next, previous) => {
  if (selection.value !== 'favorites' || next.length >= previous.length || !results.value) {
    return;
  }
  const cards = Array.from(results.value.querySelectorAll('.sf-tool'));
  const index = cards.findIndex(card => card.contains(document.activeElement));
  if (index < 0) {
    return;
  }
  await nextTick();
  if (document.activeElement === document.body) {
    const links = results.value?.querySelectorAll<HTMLAnchorElement>('.sf-tool-link');
    (links?.[Math.min(index, next.length - 1)] ?? resetButton.value)?.focus();
  }
});

// The catalogue is usable before the optional pointer-drag chunk arrives,
// including keyboard reordering. A slow connection must not steal focus.
const Draggable = shallowRef<Component>();
watch(canReorder, async (enabled, _, onCleanup) => {
  if (!enabled || Draggable.value) {
    return;
  }
  let active = true;
  onCleanup(() => {
    active = false;
  });
  const drag = await import('vuedraggable').catch(() => null);
  if (!drag || !active) {
    return;
  }
  const controls = () => Array.from(results.value?.querySelectorAll<HTMLElement>('a, button, .sf-grip') ?? []);
  const index = controls().findIndex(el => el === document.activeElement);
  Draggable.value = drag.default;
  await nextTick();
  if (index >= 0 && active && document.activeElement === document.body) {
    controls()[index]?.focus({ preventScroll: true });
  }
});

function moveFavorite(from: number, to: number) {
  const order = [...store.favoriteTools];
  if (!canReorder.value || from === to || !order[from] || !order[to]) {
    return;
  }
  const [tool] = order.splice(from, 1);
  order.splice(to, 0, tool);
  store.updateFavoriteTools(order);
}

function reset() {
  category.value = '';
  search.value = '';
  selection.value = 'all';
  tabBar.value?.querySelector('button')?.focus();
}
async function clearHistory() {
  recentPaths.value = [];
  await nextTick();
  resetButton.value?.focus();
}

// Draw only from the current results. Never auto-open a tool (some ask
// for device permissions), and don't repeat until the deck is exhausted.
const drawButton = ref<HTMLButtonElement>();
const deck = ref<string[]>([]);
const pick = ref('');
const ticket = computed(() => visible.value.find(tool => tool.path === pick.value));
watch(visible, () => {
  deck.value = [];
  pick.value = '';
});

function draw() {
  if (visible.value.length < 2) {
    return;
  }
  if (!deck.value.length) {
    deck.value = visible.value.map(tool => tool.path);
  }
  const options = deck.value.filter(path => path !== pick.value);
  pick.value = options[Math.floor(Math.random() * options.length)];
  deck.value = deck.value.filter(path => path !== pick.value);
}

function dismiss() {
  pick.value = '';
  drawButton.value?.focus();
}

function backToTop() {
  hero.value?.focus({ preventScroll: true });
  hero.value?.scrollIntoView({ block: 'start', behavior: reducedMotion.value === 'reduce' ? 'instant' : 'smooth' });
}
</script>

<template>
  <div class="sf-catalog">
    <section ref="hero" class="sf-hero" aria-labelledby="sf-hero-title" tabindex="-1">
      <div class="scene-wrap" :class="{ 'is-still': paused }">
        <HomeStation />
      </div>
      <div class="sf-intro">
        <div class="sf-eyebrow">
          <svg width="48" height="20" viewBox="0 0 48 20" aria-hidden="true">
            <path d="M1 5H47L44 8H4ZM6 10H42L39 13H9ZM11 15H37L35 17H13Z" fill="currentColor" />
            <path d="M24 1L27 7L34 8L29 12L30 19L24 16L18 19L19 12L14 8L21 7Z" fill="#ffc54e" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
          </svg>
          IT TOOLS
        </div>
        <h1 id="sf-hero-title">
          {{ brand }}
        </h1>
        <p><span><strong>{{ store.tools.length }}</strong> {{ copy.tools }}</span><span><strong>{{ categories.length }}</strong> {{ copy.groups }}</span></p>
      </div>
      <div class="catalog-field">
        <CatalogSearch v-model="search" :tools="visible" />
      </div>
      <button
        v-if="reducedMotion !== 'reduce'" type="button" class="sf-motion"
        :aria-label="paused ? labels.play : labels.pause" :title="paused ? labels.play : labels.pause"
        @click="paused = !paused"
      >
        <component :is="paused ? IconPlayerPlayFilled : IconPlayerPauseFilled" :width="16" :height="16" aria-hidden="true" />
      </button>
    </section>

    <div class="sf-toolbar">
      <div ref="tabBar" class="sf-tabs" role="group" :aria-label="t('home.categories.allTools')">
        <template v-for="tab in tabs" :key="tab.key">
          <button
            v-if="tab.key !== 'new' || tab.tools.length" type="button"
            :aria-pressed="selection === tab.key" @click="selection = tab.key"
          >
            <component :is="tab.icon" :width="18" :height="18" aria-hidden="true" />
            <span>{{ tab.label }}</span>
            <span v-if="tab.key === selection" class="sf-count" aria-live="polite">{{ visible.length }}</span>
          </button>
        </template>
      </div>
      <div class="sf-filters">
        <div class="sf-select">
          <select v-model="category" :aria-label="copy.categories">
            <option value="">
              {{ copy.categories }}
            </option>
            <option v-for="name in categories" :key="name" :value="name">
              {{ name }}
            </option>
          </select>
          <IconChevronDown :width="16" :height="16" aria-hidden="true" />
        </div>
        <button
          ref="drawButton" type="button" class="sf-draw" :disabled="visible.length < 2"
          :aria-label="ticket ? labels.again : labels.draw" :title="ticket ? labels.again : labels.draw"
          :aria-expanded="!!ticket" aria-controls="sf-ticket" @click="draw" @keydown.esc="dismiss"
        >
          <IconTicket :width="20" :height="20" aria-hidden="true" />
          <span>{{ ticket ? labels.again : labels.draw }}</span>
        </button>
        <div class="sf-layout">
          <button type="button" :aria-pressed="!compact" :aria-label="copy.grid" :title="copy.grid" @click="compact = false">
            <IconLayoutGrid :width="19" :height="19" aria-hidden="true" />
          </button>
          <button type="button" :aria-pressed="compact" :aria-label="copy.list" :title="copy.list" @click="compact = true">
            <IconList :width="20" :height="20" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>

    <div id="sf-ticket" aria-live="polite" aria-atomic="true" @keydown.esc="dismiss">
      <div v-if="ticket" :key="ticket.path" class="ticket">
        <RouterLink :to="ticket.path" class="ticket-link">
          <span class="ticket-stamp" aria-hidden="true">
            <IconTicket :width="32" :height="32" />
          </span>
          <span class="ticket-content">
            <strong>{{ ticket.name }}</strong>
            <span>{{ ticket.description }}</span>
          </span>
          <IconArrowRight :width="22" :height="22" aria-hidden="true" />
        </RouterLink>
        <button type="button" :aria-label="labels.dismiss" :title="labels.dismiss" @click="dismiss">
          <IconX :width="20" :height="20" aria-hidden="true" />
        </button>
      </div>
    </div>

    <div v-if="canReorder || (recent.length && selection === 'recent')" class="sf-options">
      <span v-if="canReorder">{{ t('home.categories.favoritesDndToolTip') }} <span id="sf-reorder-help">{{ copy.reorder }}</span></span>
      <button v-else type="button" @click="clearHistory">
        <IconTrash :width="16" :height="16" aria-hidden="true" /> {{ copy.clear }}
      </button>
    </div>
    <div id="sf-results" ref="results">
      <Draggable
        v-if="canReorder && Draggable" :model-value="visible" :class="{ 'sf-list': compact }" class="sf-grid"
        item-key="path" handle=".sf-grip" ghost-class="sf-ghost" :animation="reducedMotion === 'reduce' ? 0 : 120"
        @update:model-value="store.updateFavoriteTools"
      >
        <template #item="{ element: tool, index }">
          <ToolCard
            :tool="tool" :compact="compact" :tone="categories.indexOf(tool.category) % 5"
            :reorder="{ index, total: visible.length }" @move="moveFavorite(index, $event)"
          />
        </template>
      </Draggable>
      <div v-else-if="visible.length" class="sf-grid" :class="{ 'sf-list': compact }">
        <ToolCard
          v-for="(tool, index) in visible" :key="tool.path" :tool="tool" :compact="compact"
          :tone="categories.indexOf(tool.category) % 5"
          :reorder="canReorder ? { index, total: visible.length } : undefined" @move="moveFavorite(index, $event)"
        />
      </div>
      <div v-else class="sf-empty">
        <IconStars :width="36" :height="36" aria-hidden="true" />
        <p role="status">
          {{ emptyMessage }}
        </p>
        <button ref="resetButton" type="button" @click="reset">
          {{ copy.reset }}
        </button>
      </div>
    </div>

    <div v-if="visible.length > 12" class="catalog-tail">
      <button type="button" @click="backToTop">
        <IconArrowUp :width="18" :height="18" aria-hidden="true" />{{ labels.top }}
      </button>
    </div>

    <p v-if="siteLinks.github || siteLinks.sponsor || siteLinks.x" class="sf-support">
      <a v-if="siteLinks.github" :href="siteLinks.github" :aria-label="t('home.follow.githubRepository')" target="_blank" rel="noopener noreferrer">GitHub</a>
      <a v-if="siteLinks.sponsor" :href="siteLinks.sponsor" target="_blank" rel="noopener noreferrer">{{ t('home.support') }}</a>
      <a v-if="siteLinks.x" :href="siteLinks.x" :aria-label="t('home.follow.twitterXAccount')" target="_blank" rel="noopener noreferrer">X</a>
    </p>
  </div>
</template>

<style scoped>
.sf-catalog {
  --home-ink: var(--nova-ink, #192c4b);
  --home-active: var(--nova-teal, #095f69);
  --home-caption: var(--nova-muted, #455e78);
  --home-border: var(--nova-rim, #bdcdd7);
  --home-tint: var(--nova-tint, #e4f5f4);
  --home-paper: #fff9ea;
  --home-shadow: #ffcf61;
  --home-dots: #c3964042;
  container: catalog / inline-size;
  color: var(--home-ink);
  padding-block-end: 2.5rem;
  min-width: 0;
}
:global(.dark .sf-catalog) {
  --home-ink: var(--nova-ink, #f4f8ff);
  --home-active: var(--nova-teal, #7ddfd7);
  --home-caption: var(--nova-muted, #c1d2e5);
  --home-border: var(--nova-rim, #425877);
  --home-tint: var(--nova-tint, #23455b);
  --home-paper: #192d4c;
  --home-shadow: #155562;
  --home-dots: #86d5f22e;
}
.sf-catalog button, .sf-catalog select {
  cursor: pointer;
  color: inherit;
  font: inherit;
  border: 0;
  margin: 0;
  background: none;
  min-width: 0;
  box-sizing: border-box;
}
.sf-catalog button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .4rem;
  padding: 0 .7rem;
  min-height: 44px;
  border-radius: .67rem;
}
.sf-catalog :is(button, select, a):focus-visible {
  outline: 3px solid var(--home-active);
  outline-offset: 2px;
}
.sf-hero {
  position: relative;
  isolation: isolate;
  color: var(--home-ink);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  gap: clamp(1rem, 1.9cqw, 1.55rem);
  padding: clamp(1.45rem, 3cqw, 2.55rem) clamp(1.4rem, 4cqw, 4rem);
  min-height: clamp(15rem, 26cqw, 20.5rem);
  border: 2px solid #243e5a;
  background: var(--home-paper);
  border-radius: 1.4rem;
  box-shadow: 0 4px 0 #243e5a;
  scroll-margin-block-start: .8rem;
}
:global(.dark .sf-hero) { border-color: #526e88; box-shadow: 0 4px 0 #0c182a; }
.scene-wrap {
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: calc(1.4rem - 2px);
  overflow: hidden;
  background: radial-gradient(circle, var(--home-dots) 1px, transparent 1.3px) right top / 6px 6px;
}
.scene-wrap::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(115deg, var(--home-paper) 0% 23%, transparent 52%);
}
.scene-wrap.is-still :deep(*) { animation: none; }
.sf-intro { max-width: 45%; }
.sf-eyebrow {
  display: flex;
  gap: .4rem;
  align-items: center;
  font: 800 .85rem/1.2 ui-monospace, monospace;
  letter-spacing: .19em;
  color: var(--home-active);
}
.sf-intro h1 {
  margin: .55rem 0 .65rem;
  color: var(--home-ink);
  letter-spacing: -.035em;
  font-size: clamp(2.5rem, 5.15cqw, 4.8rem);
  line-height: 1.1;
  font-weight: 900;
  transform: skew(-6deg);
  text-shadow: .045em .047em 0 var(--home-shadow);
  overflow-wrap: anywhere;
}
.sf-intro h1:lang(zh) { letter-spacing: .055em; }
.sf-intro p {
  display: flex;
  flex-wrap: wrap;
  gap: .1rem 1.1rem;
  color: var(--home-caption);
  font-size: .98rem;
  margin: 0;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.sf-intro p strong { color: var(--home-ink); font-weight: 750; }
.catalog-field { width: min(48%, 38rem); }
.sf-hero .sf-motion {
  position: absolute;
  top: .82rem;
  right: .82rem;
  color: #1e3956;
  background: #fff9e9;
  border: 1.5px solid #1e3956;
  width: 2.2rem;
  min-height: 2.2rem;
  border-radius: 50%;
  padding: 0;
}
.sf-hero .sf-motion:hover { background: #ffce64; }
.sf-hero .sf-motion:focus-visible { outline-color: #fff; box-shadow: 0 0 0 5px #153956; }
.sf-toolbar, .sf-tabs, .sf-filters, .sf-layout, .sf-select, .sf-options, .ticket, .ticket-link {
  display: flex;
  align-items: center;
}
.sf-toolbar {
  justify-content: space-between;
  flex-wrap: wrap;
  gap: .8rem;
  margin: 1.6rem 0 1rem;
}
.sf-tabs { flex-wrap: wrap; gap: .2rem; }
.sf-tabs button {
  position: relative;
  color: var(--home-caption);
  font-weight: 600;
  font-size: .93rem;
  padding: .25rem .75rem;
  overflow-wrap: anywhere;
}
.sf-toolbar svg, .ticket svg { flex-shrink: 0; }
.sf-tabs button:hover, .sf-layout button:hover {
  color: var(--home-active);
  background: var(--home-tint);
}
.sf-tabs button[aria-pressed="true"] {
  background: #163d57;
  color: #fff9ea;
  font-weight: 650;
}
:global(.dark .sf-tabs button[aria-pressed="true"]) {
  background: #a0e1df;
  color: #152c47;
}
.sf-count {
  flex: none;
  white-space: nowrap;
  font: 700 .82rem/1.5 ui-monospace, monospace;
  font-variant-numeric: tabular-nums;
  padding-inline: .34rem;
  border-radius: .32rem;
  background: #ffcf64;
  color: #192c4b;
}
.sf-filters { gap: .6rem; min-width: 0; max-width: 100%; }
.sf-select, .sf-layout {
  border: 1px solid var(--home-border);
  border-radius: .75rem;
  background: var(--sf-panel);
  min-height: 44px;
  color: var(--home-caption);
  box-sizing: border-box;
}
.sf-select { position: relative; min-width: 0; max-width: 13.5rem; }
.sf-select select {
  appearance: none;
  padding: 0 2rem 0 .8rem;
  height: 44px;
  width: 100%;
  font-size: .93rem;
  border-radius: inherit;
  text-overflow: ellipsis;
}
.sf-select option { color: var(--sf-text); background: var(--sf-panel); }
.sf-select svg { pointer-events: none; position: absolute; right: .7rem; }
.sf-layout { padding: .15rem; gap: .1rem; }
.sf-layout button { width: 2.5rem; min-height: 2.45rem; padding: 0; border-radius: .55rem; }
.sf-layout button[aria-pressed="true"] { background: var(--home-tint); color: var(--home-active); }
.sf-filters .sf-draw {
  flex: none;
  border: 1px solid var(--home-border);
  background: var(--home-paper);
  color: var(--home-ink);
  font-size: .9rem;
  font-weight: 600;
  gap: .36rem;
}
.sf-draw svg { color: var(--nova-red, var(--home-active)); transform: rotate(-13deg); }
.sf-filters .sf-draw:not(:disabled):hover, .sf-filters .sf-draw[aria-expanded="true"] {
  background: #ffcf64;
  color: #142c45;
  border-color: #192c4b;
}
.sf-filters .sf-draw:is(:not(:disabled):hover, [aria-expanded="true"]) svg { color: inherit; }
.sf-filters .sf-draw:disabled { cursor: default; opacity: .55; }
.ticket {
  margin-block: .3rem 1rem;
  border: 1.5px solid var(--home-border);
  border-radius: .9rem;
  background: var(--home-paper);
  box-shadow: 0 3px 0 var(--home-border);
  padding-inline-end: .48rem;
}
.ticket-link {
  gap: 1rem;
  flex: 1;
  padding: .9rem 1rem;
  border-radius: inherit;
  min-width: 0;
  color: var(--home-ink);
  text-decoration: none;
}
.ticket-link:hover strong { text-decoration: underline; text-underline-offset: .22em; }
.ticket-stamp {
  display: inline-flex;
  color: var(--nova-red, var(--home-active));
  padding: .3rem 1rem .3rem .15rem;
  border-right: 2px dashed var(--home-border);
}
.ticket-stamp svg { transform: rotate(-18deg); }
.ticket-content { display: grid; gap: .12rem; flex: 1; overflow-wrap: anywhere; min-width: 0; }
.ticket-content strong { font-size: 1.05rem; }
.ticket-content span { color: var(--home-caption); line-height: 1.5; }
.ticket button { flex: none; }
.ticket button:hover { background: var(--home-tint); }
.sf-options { color: var(--home-caption); font-size: .92rem; margin: .35rem 0 .95rem; }
.sf-options button { padding: 0; color: var(--home-active); }
.sf-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 16.4rem), 1fr));
  gap: 1rem;
}
.sf-grid.sf-list { grid-template-columns: 1fr; gap: .65rem; }
.sf-ghost { opacity: .42; }
.sf-empty {
  display: grid;
  justify-items: center;
  text-align: center;
  padding: 3.7rem 1rem;
  color: var(--home-caption);
  background: var(--sf-panel);
  border: 1.5px dashed var(--home-border);
  border-radius: 1.2rem;
}
.sf-empty svg { color: var(--home-active); }
.sf-empty button, .sf-support a { color: var(--home-active); }
.sf-empty button, .catalog-tail button { background: var(--home-tint); padding: 0 1rem; }
.sf-support, .catalog-tail { text-align: center; margin-top: 2rem; color: var(--home-caption); }
.sf-support { display: flex; flex-wrap: wrap; justify-content: center; gap: .75rem; }
.catalog-tail button { color: var(--home-active); font-weight: 600; }

@container catalog (max-width: 53rem) {
  .sf-filters { flex: 1; }
  .sf-layout { margin-left: auto; }
  .sf-select { flex: 1; }
  .sf-toolbar { margin-top: 1.3rem; flex-direction: column; align-items: stretch; }
}
@container catalog (max-width: 45rem) {
  .sf-hero { gap: .85rem; }
  .sf-intro h1 { font-size: clamp(2.05rem, 6.4cqw, 2.85rem); }
  .sf-intro p { font-size: .93rem; gap: .08rem .65rem; }
  .catalog-field { width: 53%; }
  .sf-tabs button { padding-inline: .62rem; }
}
@container catalog (max-width: 35rem) {
  .sf-hero {
    border-radius: 1rem;
    padding: 1.2rem 1rem 1rem;
    gap: 1.2rem;
    min-height: 13rem;
    justify-content: space-between;
  }
  .scene-wrap { bottom: 3rem; border-radius: calc(1rem - 2px) calc(1rem - 2px) 0 0; }
  .sf-hero .sf-motion {
    top: .55rem;
    right: .55rem;
    width: 1.95rem;
    min-height: 1.95rem;
  }
  .sf-intro { max-width: 49%; }
  .sf-intro h1 { font-size: clamp(1.5rem, 7.9cqw, 2.5rem); margin-block: .55rem; }
  .sf-eyebrow { font-size: .75rem; letter-spacing: .13em; gap: .28rem; }
  .sf-eyebrow svg { width: 2rem; }
  .sf-intro p { font-size: .84rem; gap: .04rem .6rem; }
  .catalog-field { width: 100%; }
  .sf-toolbar { gap: .65rem; margin-block: 1.1rem .9rem; }
  .sf-tabs { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: .15rem; }
  .sf-tabs button { font-size: .87rem; min-height: 42px; padding: .2rem; gap: .32rem; }
  .sf-tabs:lang(zh), .sf-tabs:lang(en) { grid-template-columns: repeat(4, minmax(0,1fr)); }
  .sf-tabs:is(:lang(zh), :lang(en)) button { flex-wrap: wrap; padding: .45rem .15rem; gap: .3rem; line-height: 1.28; }
  .sf-tabs:is(:lang(zh), :lang(en)) button span:first-of-type { order: 1; width: 100%; }
  .sf-tabs .sf-count { font-size: .73rem; padding-inline: .27rem; }
  .sf-filters { gap: .45rem; }
  .sf-filters .sf-draw { padding-inline: .55rem; font-size: .85rem; }
  .sf-select { max-width: none; }
  .sf-select select { font-size: .9rem; padding-left: .63rem; padding-right: 1.5rem; }
  .sf-select svg { right: .35rem; }
  .sf-grid { grid-template-columns: 1fr; gap: .8rem; }
  .ticket-link { padding: .9rem .65rem .9rem .9rem; gap: .35rem; }
  .ticket-stamp { display: none; }
  .ticket-content span { font-size: .88rem; }
}
@container catalog (max-width: 21rem) {
  .sf-filters .sf-draw span { display: none; }
  .sf-filters .sf-draw { width: 44px; padding-inline: 0; }
}
@container catalog (max-width: 19rem) {
  .sf-intro p { display: grid; }
  .sf-tabs:is(:lang(zh), :lang(en)) button { font-size: .8rem; }
}
@container catalog (max-width: 16rem) {
  .scene-wrap { display: none; }
  .sf-hero .sf-motion { display: none; }
  .sf-intro { max-width: 100%; }
  .sf-intro p { display: flex; }
  .sf-tabs:lang(zh), .sf-tabs:lang(en) { grid-template-columns: repeat(2, minmax(0,1fr)); }
  .sf-filters { flex-wrap: wrap; }
  .sf-select { flex-basis: 100%; }
}
@media (prefers-reduced-motion: no-preference) {
  .sf-toolbar button, .sf-draw svg, .sf-motion { transition: background-color .15s, transform .16s, color .15s; }
  .sf-tabs button[aria-pressed="true"] svg { animation: badge .27s ease-out; }
  .sf-draw:not(:disabled):hover svg { transform: rotate(5deg) translateY(-1px); }
  .sf-toolbar button:not(:disabled):active, .sf-motion:active { transform: translateY(2px); }
  .ticket { animation: issue .23s ease-out; }
  .sf-hero:has(.catalog-field:focus-within) .scene-wrap:not(.is-still) :deep(.conductor-face) {
    transform-origin: 180px 209px;
    animation: greet .5s ease-in-out;
  }
  @keyframes greet {
    50% { transform: translateY(4px) rotate(-3deg); }
  }
  @keyframes issue {
    from { opacity: .25; transform: translateY(-6px); }
  }
  @keyframes badge {
    40% { transform: scale(1.15) rotate(-7deg); }
  }
}
@media (forced-colors: active) {
  .sf-catalog button, .sf-tabs button[aria-pressed="true"] { border: 1px solid ButtonText; }
  .sf-tabs button[aria-pressed="true"], .sf-layout button[aria-pressed="true"] { border-color: Highlight; }
  .sf-hero .sf-motion { display: none; }
}
</style>
