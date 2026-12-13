<script setup lang="ts">
import { IconArrowUpRight, IconGripVertical } from '@tabler/icons-vue';
import { nextTick } from 'vue';
import FavoriteButton from './FavoriteButton.vue';
import ToolEmblem from './ToolEmblem.vue';
import type { ToolWithCategory } from '@/tools/tools.types';

const props = defineProps<{ tool: ToolWithCategory; compact?: boolean; reorder?: { index: number; total: number }; tone?: number }>();
const emit = defineEmits<{ move: [index: number] }>();

async function onGripKey(event: KeyboardEvent) {
  if (!props.reorder || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) {
    return;
  }
  const { index, total } = props.reorder;
  const target: Record<string, number> = {
    ArrowLeft: index - 1,
    ArrowRight: index + 1,
    ArrowDown: index - 1,
    ArrowUp: index + 1,
    Home: 0,
    End: total - 1,
  };
  if (!Object.prototype.hasOwnProperty.call(target, event.key)) {
    return;
  }
  event.preventDefault();
  const grip = event.currentTarget as HTMLElement;
  emit('move', target[event.key]);
  // Moving the keyed node can drop focus; restore it for repeated key presses.
  await nextTick();
  grip.focus();
}
</script>

<template>
  <article class="sf-tool" :class="{ 'sf-tool--compact': compact }" :data-tone="tone">
    <router-link :to="tool.path" class="sf-tool-link">
      <span class="sf-tool-icon sf-anime-icon" aria-hidden="true"><ToolEmblem :tool="tool" /></span>
      <span class="sf-tool-body">
        <span class="sf-tool-title">{{ tool.name }}</span>
        <span class="sf-tool-description">{{ tool.description }}</span>
      </span>
      <span class="sf-tool-meta">
        <span>{{ tool.category }}</span>
        <span v-if="tool.isNew" class="sf-tool-new">{{ $t('toolCard.new') }}</span>
        <IconArrowUpRight class="sf-open" width="18" height="18" aria-hidden="true" />
      </span>
    </router-link>
    <div class="sf-tool-actions">
      <span
        v-if="reorder" class="sf-grip" :title="$t('home.categories.favoritesDndToolTip')"
        role="slider" tabindex="0" :aria-label="tool.name" aria-describedby="sf-reorder-help"
        :aria-valuemin="1" :aria-valuemax="reorder.total" :aria-valuenow="reorder.index + 1"
        :aria-valuetext="`${reorder.index + 1} / ${reorder.total}`" @keydown="onGripKey"
      >
        <IconGripVertical aria-hidden="true" :width="18" :height="18" />
      </span>
      <FavoriteButton :tool="tool" />
    </div>
  </article>
</template>

<style scoped>
.sf-tool {
  --ink: #2d5ba1;
  display: flex;
  min-width: 0;
  position: relative;
  border: 1px solid var(--sf-line);
  background: var(--sf-panel);
  border-radius: 15px;
  box-shadow: var(--sf-shadow);
  color: var(--sf-text);
  transition: border-color .18s, box-shadow .18s, transform .18s;
}
.sf-tool[data-tone="1"] { --ink: var(--sf-accent); }
.sf-tool[data-tone="2"] { --ink: #65409d; }
.sf-tool[data-tone="3"] { --ink: var(--nova-red); }
.sf-tool[data-tone="4"] { --ink: #8a5505; }
:global(.dark .sf-tool[data-tone="0"]) { --ink: #96c4ff; }
:global(.dark .sf-tool[data-tone="2"]) { --ink: #c6b4ff; }
:global(.dark .sf-tool[data-tone="4"]) { --ink: #ffd47d; }
.sf-tool-link {
  padding: 1.15rem 1.2rem;
  border-radius: inherit;
  color: inherit;
  text-decoration: none;
  display: grid;
  gap: .8rem;
  flex: 1;
  min-width: 0;
  grid-template-columns: minmax(0,1fr);
  grid-template-rows: auto 1fr auto;
  align-items: start;
}
.sf-tool-icon { width: 3rem; aspect-ratio: 1; color: var(--ink); }
.sf-tool-body { min-width: 0; }
.sf-tool-title, .sf-tool-description {
  display: block;
  overflow-wrap: anywhere;
}
.sf-tool-title {
  color: var(--sf-text);
  font-size: 1.09rem;
  line-height: 1.4;
  font-weight: 680;
  letter-spacing: -.015em;
}
.sf-tool-description {
  margin-top: .35rem;
  color: var(--sf-muted);
  font-size: .94rem;
  line-height: 1.55;
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.sf-tool-meta, .sf-tool-actions, .sf-grip {
  display: flex;
  align-items: center;
}
.sf-tool-meta {
  gap: .6rem;
  flex-wrap: wrap;
  overflow-wrap: anywhere;
  color: var(--ink);
  font-size: .875rem;
  font-weight: 550;
}
.sf-open { color: var(--sf-muted); margin-inline-start: auto; flex-shrink: 0; }
.sf-tool--compact .sf-open { display: none; }
.sf-tool-new {
  color: var(--sf-accent);
  border: 1px solid currentColor;
  border-radius: .44rem;
  padding: .1rem .38rem;
  font-size: .8rem;
  line-height: 1.3;
}
.sf-tool-actions {
  position: absolute;
  right: .64rem;
  top: .77rem;
  color: var(--sf-muted);
}
.sf-grip { cursor: grab; touch-action: none; padding: .6rem .3rem; }
.sf-tool--compact .sf-tool-link {
  grid-template-columns: auto 1fr auto;
  grid-template-rows: auto;
  align-items: center;
  padding: .9rem 5.4rem .9rem 1rem;
}
.sf-tool--compact .sf-tool-actions { top: 50%; transform: translateY(-50%); }
.sf-tool--compact:has(.sf-grip) .sf-tool-link { padding-right: 6.3rem; }
.sf-tool--compact .sf-tool-description { -webkit-line-clamp: 1; }
.sf-grip:focus-visible, .sf-tool-link:focus-visible { outline: 3px solid var(--sf-accent); outline-offset: 2px; }
@media (hover:hover) {
  .sf-tool:is(:hover,:focus-within) {
    border-color: var(--sf-accent);
    box-shadow: 0 4px 0 color-mix(in srgb, var(--sf-accent) 20%, transparent);
  }
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .sf-open, .sf-tool-icon { transition: transform .18s; }
  .sf-tool-link:hover .sf-open { transform: translate(2px, -2px); color: var(--ink); }
  .sf-tool-link:hover .sf-tool-icon { transform: rotate(-5deg) translateY(-1px); }
  .sf-tool:hover { transform: translateY(-2px); }
}
@container catalog (max-width: 40rem) {
  .sf-tool--compact .sf-tool-meta { display: none; }
  .sf-tool--compact .sf-tool-link { grid-template-columns: auto minmax(0,1fr); }
}
@container catalog (max-width: 32rem) {
  .sf-tool-link { padding: 1rem; gap: .5rem .85rem; grid-template-columns: auto minmax(0,1fr); grid-template-rows: auto auto; }
  .sf-tool-icon { grid-row: 1 / 3; width: 2.5rem; }
  .sf-tool-meta { grid-column: 2; }
  .sf-tool-title { padding-right: 3.25rem; }
  .sf-tool:where(:has(.sf-grip)) .sf-tool-title { padding-right: 4.5rem; }
  .sf-tool--compact .sf-tool-title { padding-right: 0; }
  .sf-tool--compact .sf-tool-icon { grid-row: auto; }
  .sf-tool--compact .sf-tool-description { display: none; }
  .sf-tool--compact .sf-tool-link { padding-block: .75rem; }
  .sf-tool-actions { right: .5rem; top: .5rem; }
  .sf-open { display: none; }
}
/* Text zoom can leave too little width for a title between the icon and controls. */
@container catalog (max-width: 16rem) {
  .sf-tool-link { grid-template-columns: minmax(0,1fr); grid-template-rows: auto 1fr auto; }
  .sf-tool-icon, .sf-tool-meta { grid-area: auto; }
  .sf-tool .sf-tool-title { padding-right: 0; }
  .sf-tool--compact .sf-tool-icon { display: none; }
  .sf-tool--compact .sf-tool-link { grid-template-columns: minmax(0,1fr); grid-template-rows: auto; }
}
@media (prefers-reduced-motion:reduce) {
  .sf-tool { transition: none; }
  .sf-tool:hover { transform: none; }
}
</style>
