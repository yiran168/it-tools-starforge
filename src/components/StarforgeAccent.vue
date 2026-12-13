<script setup lang="ts">
import { IconFocus2, IconPhoto, IconSearch } from '@tabler/icons-vue';
import { stationCopy } from './station.copy';
import { useStyleStore } from '@/stores/style.store';

defineProps<{ mode: 'tool' | 'rail' }>();
const emit = defineEmits<{ openSearch: [origin: HTMLButtonElement] }>();
const { locale, t } = useI18n();
const style = useStyleStore();
const copy = computed(() => stationCopy(locale.value));
</script>

<template>
  <div
    class="sf-accent-strip" :class="[`sf-accent-strip--${mode}`, { 'sf-focus-strip': mode === 'tool' && style.toolFocus }]"
  >
    <div v-if="mode === 'tool'" class="sf-stamp">
      <button
        class="sf-banner-search" data-test-id="banner-search" type="button" aria-haspopup="dialog"
        @click="emit('openSearch', $event.currentTarget as HTMLButtonElement)"
      >
        <IconSearch aria-hidden="true" width="18" height="18" />
        <span>{{ t('commandPalette.bannerSearch') }}</span>
      </button>
      <button
        type="button" class="sf-focus-mode" data-test-id="tool-focus"
        :aria-pressed="style.toolFocus" @click="style.toolFocus = !style.toolFocus"
      >
        <IconPhoto v-if="style.toolFocus" aria-hidden="true" width="18" height="18" />
        <IconFocus2 v-else aria-hidden="true" width="18" height="18" />
        {{ style.toolFocus ? copy.restore : copy.focus }}
      </button>
    </div>
    <div v-if="mode === 'rail' || !style.toolFocus" class="sf-accent-art" aria-hidden="true">
      <img src="/images/nova-express.svg" width="136" height="44" alt="">
    </div>
  </div>
</template>

<style scoped>
.sf-accent-strip {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(3rem, 41%);
  border: 1px solid var(--sf-line);
  border-radius: 13px;
  overflow: hidden;
  background: var(--sf-panel);
}
.sf-stamp, .sf-banner-search, .sf-focus-mode {
  display: flex;
  align-items: center;
  gap: .55rem;
  min-width: 0;
}
.sf-stamp { padding: .55rem .7rem; }
.sf-banner-search, .sf-focus-mode {
  min-height: 42px;
  border: 1px solid transparent;
  border-radius: 9px;
  padding: .4rem .7rem;
  font: 600 .91rem/1.35 var(--sf-font);
  color: var(--sf-text);
  cursor: pointer;
  overflow-wrap: anywhere;
  transition: background-color .16s, border-color .16s;
}
.sf-banner-search { flex: 1; border-color: var(--sf-line); background: var(--sf-bg); text-align: start; }
.sf-banner-search svg, .sf-focus-mode svg { flex-shrink: 0; color: var(--sf-accent); }
.sf-focus-mode { background: transparent; }
.sf-focus-mode[aria-pressed=true] { background: var(--sf-soft); color: var(--sf-accent); }
.sf-banner-search:hover, .sf-focus-mode:hover { border-color: var(--sf-accent); }
.sf-accent-art {
  position: relative;
  overflow: hidden;
  background: #a0d8ee url('/images/nova-line.svg') center bottom / cover no-repeat;
}
.sf-accent-art img {
  position: absolute;
  left: 50%;
  bottom: 9%;
  width: auto;
  height: 51%;
  transform: translateX(-50%);
}
.sf-accent-strip--rail {
  min-height: 64px;
  margin: 0 2px 9px;
  grid-template-columns: 1fr;
  border-color: var(--sf-line);
}
.sf-focus-strip { grid-template-columns: 1fr; }
:global(.dark .sf-accent-art img) { filter: saturate(.9) brightness(.93); }
@media (prefers-reduced-motion: no-preference) {
  .sf-accent-strip:is(:hover,:focus-within) .sf-accent-art img { animation: arrive 1.3s ease-in-out; }
  @keyframes arrive {
    0%, 100% { transform: translateX(-50%); }
    45% { transform: translateX(200%); opacity: 1; }
    46% { transform: translateX(200%); opacity: 0; }
    47% { transform: translateX(-300%); opacity: 0; }
    48% { opacity: 1; }
  }
}
@media (max-width: 680px) {
  .sf-accent-strip--tool:not(.sf-focus-strip) { grid-template-columns: minmax(0, 1fr) 30%; }
  .sf-stamp { gap: .3rem; padding: .4rem; }
  .sf-banner-search, .sf-focus-mode { padding: .25rem .4rem; gap: .35rem; min-height: 44px; }
}
@media (max-width: 420px) {
  .sf-accent-strip--tool:not(.sf-focus-strip) { grid-template-columns: minmax(0, 1fr) 25%; }
  .sf-accent-strip--tool .sf-accent-art img { height: 39%; }
  .sf-focus-mode svg { display: none; }
  .sf-focus-mode { max-width: 44%; }
  .sf-banner-search, .sf-focus-mode { font-size: .85rem; }
}
@media (max-width: 19.9rem) {
  .sf-accent-strip--tool:not(.sf-focus-strip) { grid-template-columns: 1fr; }
  .sf-stamp { flex-wrap: wrap; }
  .sf-focus-mode, .sf-banner-search { max-width: 100%; min-width: min(100%, 6rem); }
  .sf-accent-strip--tool .sf-accent-art { min-height: 44px; }
}
@media (forced-colors: active) {
  .sf-banner-search, .sf-focus-mode { border-color: ButtonText; }
  .sf-focus-mode[aria-pressed=true] { outline: 1px dashed ButtonText; outline-offset: -4px; }
}
</style>
