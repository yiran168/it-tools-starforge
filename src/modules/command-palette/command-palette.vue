<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { IconCommand, IconHeart, IconSearch, IconX } from '@tabler/icons-vue';
import { isImeKey } from './composition';
import { useCommandPaletteStore } from './command-palette.store';
import type { PaletteOption } from './command-palette.types';
import { catalogCopy } from '@/pages/catalog.copy';
import { useStyleStore } from '@/stores/style.store';

const dialog = ref<HTMLDialogElement>();
const input = ref<HTMLInputElement>();
const closeButton = ref<HTMLButtonElement>();
const resultList = ref<HTMLElement>();
let previousFocus: HTMLElement | undefined;
const router = useRouter();
const style = useStyleStore();
const { t, locale } = useI18n();
const isMac = computed(() => /Mac|iPhone|iPad/i.test(window.navigator.userAgent));
const commandPaletteStore = useCommandPaletteStore();
const { searchPrompt, filteredSearchResult: options } = storeToRefs(commandPaletteStore);
const composing = ref(false);
const selected = ref(0);
const label = computed(() => t('commandPalette.label'));
const placeholder = computed(() => t('commandPalette.placeholder'));
const noResults = computed(() => searchPrompt.value.trim() === '@'
  ? catalogCopy(locale.value).noFavorites
  : t('commandPalette.noResults'));

function open(origin?: HTMLElement) {
  if (!dialog.value) {
    return;
  }
  if (!dialog.value.open) {
    previousFocus = origin ?? (document.activeElement instanceof HTMLElement ? document.activeElement : undefined);
    dialog.value.showModal();
  }
  input.value?.focus();
}
defineExpose({ open });

function resetPrompt() {
  // The native close event may arrive after a quick reopen.
  if (dialog.value?.open) {
    return;
  }
  composing.value = false;
  searchPrompt.value = '';
  selected.value = 0;
}

function close(restoreFocus = true) {
  if (!dialog.value?.open) {
    return;
  }
  dialog.value.close();
  if (restoreFocus && previousFocus?.isConnected) {
    previousFocus.focus({ preventScroll: true });
  }
  previousFocus = undefined;
  resetPrompt();
}

function cancel(event: Event) {
  event.preventDefault();
  close();
}

function keepFocusInside(event: KeyboardEvent) {
  if (event.key !== 'Tab') {
    return;
  }
  const boundary = event.shiftKey ? input.value : closeButton.value;
  if (event.target === boundary || event.target === resultList.value) {
    event.preventDefault();
    (event.shiftKey ? closeButton.value : input.value)?.focus();
  }
}

watch(() => router.currentRoute.value.path, () => close(false));
useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  const canOpen = !style.isSmallScreen || style.isMenuCollapsed;
  if (canOpen && !composing.value && !isImeKey(event) && !event.defaultPrevented && !event.altKey && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    open();
  }
});

watch([searchPrompt, options], () => (selected.value = 0));
watch([selected, options], () => {
  nextTick(() => dialog.value?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' }));
});

function activateOption(option?: PaletteOption) {
  if (!option) {
    return;
  }
  if (option.action) {
    option.action();
  }
  else if (option.to) {
    close(false);
    router.push(option.to);
  }
  else if (option.href) {
    window.open(option.href, '_blank', 'noopener,noreferrer');
  }
  if (option.closeOnSelect ?? !option.action) {
    close();
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (composing.value || isImeKey(event) || event.defaultPrevented) {
    return;
  }
  if (event.altKey) {
    if (event.key === 'ArrowDown' && options.value.length) {
      event.preventDefault();
      resultList.value?.focus({ preventScroll: true });
    }
    else if (event.key === 'ArrowUp' && event.target === resultList.value) {
      event.preventDefault();
      input.value?.focus({ preventScroll: true });
    }
    return;
  }
  if (event.key === 'Enter') {
    event.preventDefault();
    activateOption(options.value[selected.value]);
  }
  else if (options.value.length && (event.key === 'PageUp' || event.key === 'PageDown')) {
    event.preventDefault();
    const rowHeight = resultList.value?.firstElementChild?.clientHeight || 72;
    const jump = Math.max(1, Math.floor((resultList.value?.clientHeight ?? 0) / rowHeight));
    const step = event.key === 'PageUp' ? -jump : jump;
    selected.value = Math.min(options.value.length - 1, Math.max(0, selected.value + step));
  }
  else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault();
    const count = options.value.length;
    const delta = event.key === 'ArrowDown' ? 1 : -1;
    selected.value = count ? (selected.value + count + delta) % count : 0;
  }
}
</script>

<template>
  <div>
    <button type="button" class="sf-trigger" :aria-label="label" :title="label" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" @click="open()">
      <IconCommand width="20" height="20" />
      <span>{{ label }}</span>
      <kbd>{{ isMac ? '⌘ K' : 'Ctrl K' }}</kbd>
    </button>
    <dialog ref="dialog" class="sf-palette" :aria-label="label" @close="resetPrompt" @cancel="cancel" @click.self="close()" @keydown="keepFocusInside">
      <div class="sf-palette-inner">
        <div class="sf-input">
          <IconSearch width="21" height="21" />
          <input
            ref="input" v-model="searchPrompt" :placeholder="placeholder" :aria-label="placeholder"
            role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="sf-options"
            :aria-activedescendant="options.length ? `sf-option-${selected}` : undefined"
            autocomplete="off" maxlength="160" autocapitalize="off" spellcheck="false" aria-describedby="sf-command-help" aria-keyshortcuts="Alt+ArrowDown"
            @compositionstart="composing = true" @compositionend="composing = false" @keydown="handleKeydown"
          >
          <button ref="closeButton" type="button" class="sf-icon-action" :aria-label="t('commandPalette.close')" @click="close()">
            <IconX width="20" height="20" />
          </button>
        </div>
        <div class="sf-results">
          <div
            id="sf-options" ref="resultList" role="listbox" :aria-label="label" :tabindex="options.length ? 0 : -1"
            :aria-activedescendant="options.length ? `sf-option-${selected}` : undefined"
            aria-keyshortcuts="Alt+ArrowUp" @keydown="handleKeydown"
          >
            <div
              v-for="(option, index) in options" :id="`sf-option-${index}`" :key="index"
              role="option" :aria-selected="index === selected" class="sf-option" @mousedown.prevent @click="activateOption(option)"
            >
              <n-icon v-if="option.icon" aria-hidden="true" :component="option.icon" size="23" />
              <div>
                <strong>{{ option.name }}</strong>
                <small v-if="option.description">{{ option.description }}</small>
              </div>
              <IconHeart v-if="option.saved" class="sf-pin" :aria-label="t('home.categories.favoriteTools')" :width="17" :height="17" />
            </div>
          </div>
          <p v-if="!options.length && searchPrompt.trim()" role="status">
            {{ noResults }}
          </p>
        </div>
        <div id="sf-command-help" class="sf-command-help">
          <span><kbd>@</kbd>{{ t('home.categories.favoriteTools') }}</span>
          <span><kbd>&gt;</kbd>{{ label }}</span>
          <span class="sf-match-count">{{ options.length }}</span>
        </div>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.sf-trigger {
  display: flex;
  align-items: center;
  padding: 0 10px;
  min-height: 38px;
  gap: 7px;
  border: 1px solid var(--sf-line);
  background: var(--sf-bg);
  color: var(--sf-muted);
  border-radius: 11px;
  font: inherit;
  font-size: .885rem;
  cursor: pointer;
}
.sf-trigger:hover { color: var(--sf-accent); border-color: var(--sf-accent); }
.sf-trigger kbd { font: 500 .76rem var(--sf-font); border: 1px solid var(--sf-line); border-radius: 6px; padding: 1px 5px; background: var(--sf-panel); }
.sf-palette { width: min(610px, calc(100vw - 24px)); margin: 10vh auto auto; border: 1px solid var(--sf-line); overflow: hidden; background: var(--sf-panel); color: var(--sf-text); padding: 0; border-radius: 18px; box-shadow: 0 20px 88px #100b3536; }
.sf-palette::backdrop { background: rgb(16 13 38 / 52%); backdrop-filter: blur(3px); }
.sf-input, .sf-option { display: flex; align-items: center; gap: 12px; }
.sf-input { padding: 8px 10px 8px 18px; }
.sf-input input { min-width: 0; flex: 1; font: inherit; font-size: 1rem; color: var(--sf-text); background: transparent; border: none; outline: none; }
.sf-input input::placeholder, .sf-results p { color: var(--sf-muted); }
#sf-options { max-height: 54vh; max-height: min(54dvh, calc(85dvh - 9.5rem)); overflow-y: auto; overscroll-behavior: contain; }
#sf-options:focus-visible { outline: 2px solid var(--sf-accent); outline-offset: 2px; border-radius: .7rem; }
.sf-results:not(:empty) { padding: 8px; border-top: 1px solid var(--sf-line); }
.sf-results p { padding-inline: 10px; }
.sf-option { cursor: pointer; padding: 12px; border-radius: 12px; }
.sf-option[aria-selected=true], .sf-option:hover { background: var(--sf-soft); color: var(--sf-accent); }
.sf-option > div { flex: 1; min-width: 0; }
.sf-option .sf-pin { flex: none; color: var(--sf-accent); }
.sf-command-help {
  display: flex;
  flex-wrap: wrap;
  gap: .5rem 1.1rem;
  padding: .65rem 1rem;
  border-top: 1px solid var(--sf-line);
  background: var(--sf-bg);
  font: .8rem/1.4 var(--sf-font);
  color: var(--sf-muted);
}
.sf-command-help span { display: inline-flex; align-items: center; gap: .4rem; }
.sf-command-help kbd { font: 600 .83rem ui-monospace, monospace; color: var(--sf-accent); }
.sf-match-count { margin-inline-start: auto; font-variant-numeric: tabular-nums; }
.sf-input:focus-within { box-shadow: inset 0 -2px 0 var(--sf-mint); }
@media (prefers-reduced-motion: no-preference) {
  .sf-palette[open] { animation: sf-land .15s ease-out; }
  @keyframes sf-land { from { transform: translateY(-5px); opacity: .65; } }
}
@media (forced-colors: active) {
  .sf-option[aria-selected=true] { outline: 2px solid Highlight; outline-offset: -2px; }
}
@media (max-height: 450px) {
  .sf-palette { margin-top: .5rem; }
  #sf-options { max-height: calc(100dvh - 6.5rem); }
  .sf-command-help { display: none; }
}
.sf-option strong, .sf-option small { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sf-option small { font-size: .88rem; color: var(--sf-muted); }
@media (max-width: 960px) {
  .sf-trigger { min-height: 42px; padding-inline: 11px; background: transparent; color: var(--sf-text); border: 0; }
  .sf-trigger span, .sf-trigger kbd { display: none; }
}
</style>
