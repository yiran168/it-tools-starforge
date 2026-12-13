<script setup lang="ts">
import { IconArrowBack, IconSearch, IconX } from '@tabler/icons-vue';
import { useElementBounding, useEventListener } from '@vueuse/core';
import { computed, nextTick, ref, watch } from 'vue';
import { catalogCopy } from './catalog.copy';
import { isImeKey } from '@/modules/command-palette/composition';
import type { ToolWithCategory } from '@/tools/tools.types';

const props = defineProps<{ modelValue: string; tools: ToolWithCategory[] }>();
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>();
const { t, locale } = useI18n();
const copy = computed(() => catalogCopy(locale.value));
const router = useRouter();
const field = ref<HTMLElement>();
const input = ref<HTMLInputElement>();
const list = ref<HTMLElement>();
const selected = ref(0);
const expanded = ref(false);
const composing = ref(false);
const query = computed({
  get: () => props.modelValue,
  set(value: string) {
    emit('update:modelValue', value);
    expanded.value = !!value.trim();
  },
});

const { left, top, bottom, width, update } = useElementBounding(field);
const placeholder = computed(() => {
  const examples = locale.value.startsWith('zh') ? 'JSON、二维码' : 'JSON, QR';
  return `${t('search.label')} ${examples}${width.value > 350 ? (locale.value.startsWith('zh') ? '、UUID' : ', UUID') : ''}…`;
});
const viewport = window.visualViewport;
const viewportTop = ref(viewport?.offsetTop ?? 0);
const viewportBottom = ref(viewportTop.value + (viewport?.height ?? window.innerHeight));
function measure() {
  viewportTop.value = viewport?.offsetTop ?? 0;
  viewportBottom.value = viewportTop.value + (viewport?.height ?? window.innerHeight);
  update();
}
useEventListener(viewport ?? window, 'resize', measure);
useEventListener(viewport ?? window, 'scroll', measure, { passive: true });
const placement = computed(() => {
  const above = top.value - viewportTop.value - 16;
  const below = viewportBottom.value - bottom.value - 16;
  const flip = below < 160 && above > below;
  const available = Math.max(0, flip ? above : below);
  // Reserve the gutter, then show up to five complete two-line rows.
  const rows = Math.max(1, Math.min(5, Math.floor((available - 12) / 56)));
  return {
    left: `${left.value}px`,
    width: `${width.value}px`,
    top: `${flip ? top.value - 6 : bottom.value + 6}px`,
    transform: flip ? 'translateY(-100%)' : undefined,
    maxHeight: `${Math.min(available, 12 + rows * 56)}px`,
  };
});

function clear() {
  query.value = '';
  input.value?.focus();
  expanded.value = false;
}

function close() {
  expanded.value = false;
  selected.value = 0;
}

function onBlur(event: FocusEvent) {
  if (event.relatedTarget !== input.value && event.relatedTarget !== list.value) {
    close();
  }
}

function activate(tool?: ToolWithCategory) {
  if (!tool || composing.value) {
    return;
  }
  close();
  router.push(tool.path);
}

function handleKeydown(event: KeyboardEvent) {
  if (composing.value || isImeKey(event) || event.defaultPrevented || event.ctrlKey || event.metaKey) {
    return;
  }
  if (event.altKey) {
    if (event.key === 'ArrowDown' && props.tools.length) {
      event.preventDefault();
      expanded.value = true;
      nextTick(() => list.value?.focus({ preventScroll: true }));
    }
    else if (event.key === 'ArrowUp' && event.target === list.value) {
      event.preventDefault();
      input.value?.focus({ preventScroll: true });
    }
    return;
  }
  if (event.key === 'Escape') {
    event.preventDefault();
    clear();
  }
  else if (event.key === 'Enter') {
    event.preventDefault();
    if (query.value.trim() || expanded.value) {
      activate(props.tools[selected.value]);
    }
  }
  else if (expanded.value && props.tools.length && (event.key === 'PageUp' || event.key === 'PageDown')) {
    event.preventDefault();
    const jump = Math.max(1, Math.floor((list.value?.clientHeight ?? 0) / 56));
    const step = event.key === 'PageUp' ? -jump : jump;
    selected.value = Math.min(props.tools.length - 1, Math.max(0, selected.value + step));
  }
  else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault();
    const delta = event.key === 'ArrowUp' ? -1 : 1;
    const count = props.tools.length;
    if (count) {
      selected.value = expanded.value ? (selected.value + count + delta) % count : delta > 0 ? 0 : count - 1;
    }
    expanded.value = true;
  }
}

watch(() => props.tools, () => (selected.value = 0));
watch([expanded, selected, () => props.tools], async () => {
  if (expanded.value) {
    measure();
    await nextTick();
    list.value?.querySelector('[aria-selected=true]')?.scrollIntoView?.({ block: 'nearest' });
  }
});
useEventListener('keydown', (event: KeyboardEvent) => {
  if (event.key !== '/' || isImeKey(event) || event.ctrlKey || event.altKey || event.metaKey
    || event.defaultPrevented || (event.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable], [role="dialog"]')) {
    return;
  }
  event.preventDefault();
  input.value?.focus();
  input.value?.select();
});
</script>

<template>
  <div ref="field" class="sf-search" role="search">
    <IconSearch :width="21" :height="21" aria-hidden="true" />
    <input
      ref="input" v-model="query" type="search" role="combobox" autocomplete="off" autocapitalize="off" spellcheck="false"
      :aria-label="t('search.label')" :placeholder="placeholder" maxlength="160"
      aria-keyshortcuts="/ Alt+ArrowDown" aria-autocomplete="list" :aria-expanded="expanded"
      :aria-controls="expanded ? 'sf-suggestions' : undefined"
      :aria-activedescendant="expanded && tools[selected] ? `sf-suggestion-${selected}` : undefined"
      @compositionstart="composing = true" @compositionend="composing = false"
      @focus="expanded = !!query.trim()" @blur="onBlur" @keydown="handleKeydown"
    >
    <button v-if="query" type="button" :aria-label="copy.clearSearch" @mousedown.prevent @click="clear">
      <IconX :width="18" :height="18" aria-hidden="true" />
    </button>
    <kbd v-else aria-hidden="true">/</kbd>
    <Teleport to="body">
      <div v-if="expanded" class="sf-search-pop" :style="placement" @mousedown.prevent>
        <div
          id="sf-suggestions" ref="list" role="listbox" tabindex="0" :aria-label="t('commandPalette.bannerSearch')"
          :aria-activedescendant="tools[selected] ? `sf-suggestion-${selected}` : undefined"
          @keydown="handleKeydown" @blur="onBlur"
        >
          <div
            v-for="(tool, index) in tools" :id="`sf-suggestion-${index}`" :key="tool.path"
            class="sf-suggestion" role="option" :aria-selected="index === selected"
            @click="activate(tool)"
          >
            <span class="sf-track" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
            <div class="sf-destination">
              <strong>{{ tool.name }}</strong>
              <small>{{ tool.category }}</small>
            </div>
            <IconArrowBack v-if="index === selected" :width="18" :height="18" aria-hidden="true" />
          </div>
        </div>
        <p v-if="!tools.length" role="status">
          {{ copy.empty }}
        </p>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.sf-search {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: .68rem;
  background: var(--sf-panel);
  color: var(--sf-text);
  width: 100%;
  min-width: 0;
  min-height: 3.3rem;
  border: 1.5px solid #344d67;
  border-radius: .85rem;
  padding: 0 .55rem 0 .94rem;
  box-shadow: 0 3px 0 #192c4b2b;
}
.sf-search > svg { flex: none; color: var(--sf-mint); }
.sf-search:focus-within {
  outline: 2px solid var(--sf-mint);
  outline-offset: 2px;
  border-color: var(--sf-mint);
  box-shadow: 0 3px 0 #192c4b1a;
}
.sf-search input, .sf-search button {
  box-sizing: border-box;
  font: inherit;
  background: transparent;
  border: 0;
  color: inherit;
  margin: 0;
  padding: 0;
  min-width: 0;
}
.sf-search input { flex: 1; min-height: 44px; outline: none; font-size: 1rem; }
.sf-search input::-webkit-search-cancel-button { display: none; }
.sf-search input::placeholder { color: var(--sf-muted); opacity: 1; }
.sf-search button {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  cursor: pointer;
  border-radius: .6rem;
}
.sf-search button:hover { color: var(--sf-accent); background: var(--sf-soft); }
.sf-search kbd {
  padding: .2rem .54rem;
  margin-inline-end: .2rem;
  background: var(--sf-bg);
  color: var(--sf-muted);
  border: 1px solid var(--sf-line);
  border-bottom-width: 3px;
  border-radius: .4rem;
  font: 600 .88rem/1.35 ui-monospace, monospace;
}
.sf-search-pop {
  position: fixed;
  box-sizing: border-box;
  z-index: 1200;
  background: var(--sf-panel);
  border: 1px solid var(--sf-line);
  border-radius: .85rem;
  font-family: var(--sf-font);
  color: var(--sf-text);
  padding: .28rem;
  box-shadow: 0 12px 36px #14283f30, 0 2px 5px #152c431a;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
#sf-suggestions {
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  border-radius: .6rem;
}
#sf-suggestions:focus-visible { outline: 2px solid var(--sf-accent); outline-offset: 1px; }
.sf-search-pop p { margin: 0; padding: .8rem; color: var(--sf-muted); }
.sf-suggestion {
  display: flex;
  align-items: center;
  gap: .7rem;
  min-height: 56px;
  padding: .5rem .75rem;
  border-radius: .62rem;
  cursor: pointer;
}
.sf-suggestion:hover { background: var(--sf-bg); }
.sf-suggestion[aria-selected=true] { background: var(--sf-soft); }
.sf-track { font: 600 .78rem/1.2 ui-monospace, monospace; color: var(--sf-muted); }
.sf-suggestion[aria-selected=true] :is(.sf-track, svg) { color: var(--sf-accent); }
.sf-destination { flex: 1; min-width: 0; }
.sf-destination strong, .sf-destination small { display: block; overflow-wrap: anywhere; }
.sf-destination strong { font-size: .96rem; line-height: 1.4; }
.sf-destination small { color: var(--sf-muted); font-size: .8rem; line-height: 1.45; }
@media (prefers-reduced-motion: no-preference) {
  .sf-search { transition: box-shadow .16s ease, border-color .16s ease; }
  .sf-search-pop { animation: sf-unfold .13s ease-out; }
  .sf-suggestion[aria-selected=true] > svg { animation: sf-arrive .15s ease-out; }
  @keyframes sf-unfold { from { opacity: .35; } }
  @keyframes sf-arrive { from { transform: translateX(-4px); } }
}
@media (max-width: 600px), (pointer: coarse) {
  .sf-search { gap: .48rem; min-height: 3rem; padding-inline: .72rem .25rem; }
  .sf-search kbd { display: none; }
}
@media (forced-colors: active) {
  .sf-suggestion[aria-selected=true] { outline: 2px solid Highlight; outline-offset: -2px; }
}
</style>
