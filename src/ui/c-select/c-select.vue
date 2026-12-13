<script setup lang="ts" generic="T extends unknown">
import { useAppTheme } from '../theme/themes';
import type { CLabelProps } from '../c-label/c-label.types';
import type { CSelectOption } from './c-select.types';
import { useTheme } from './c-select.theme';
import { generateRandomId } from '@/utils/random';
import { useFuzzySearch } from '@/composable/fuzzySearch';

const props = withDefaults(
  defineProps<{
    options?: CSelectOption<T>[] | string[]
    value?: T
    placeholder?: string
    size?: 'small' | 'medium' | 'large'
    searchable?: boolean
    disabled?: boolean
  } & CLabelProps >(),
  {
    options: () => [],
    value: undefined,
    placeholder: undefined,
    size: 'medium',
    searchable: false,
    disabled: false,
  },
);

const emits = defineEmits(['update:value']);

const { placeholder, size: sizeName, searchable, disabled } = toRefs(props);
const label = computed(() => (props as CLabelProps).label);
const labelFor = computed(() => (props as CLabelProps).labelFor);

const options = computed<CSelectOption<T>[]>(() => {
  const rawOptions = (props.options ?? []) as (string | CSelectOption<T>)[];
  return rawOptions.map(option => typeof option === 'string'
    ? { label: option, value: option as T }
    : option);
});

const value = useVModel(props, 'value', emits);
const theme = useTheme();
const appTheme = useAppTheme();

const id = generateRandomId();
const listId = `${id}-options`;
const searchId = `${id}-query`;
const optionId = (index: number) => `${id}-option-${index}`;
const isOpen = ref(false);
const selectedOption = computed(() => options.value.find(option => option.value === value.value));
const focusIndex = ref(0);
const elementRef = ref<HTMLElement>();
const triggerRef = ref<HTMLElement>();
const searchInputRef = ref<HTMLInputElement>();

const size = computed(() => theme.value.sizes[sizeName.value as 'small' | 'medium' | 'large']);
const accessibleName = computed(() => label.value?.trim() || placeholder.value || 'Select an option');
const searchQuery = ref('');

const { searchResult: filteredOptions } = useFuzzySearch<CSelectOption<T>>({
  search: searchQuery,
  data: options,
  options: {
    keys: ['label'],
    shouldSort: false,
    threshold: 0.3,
    filterEmpty: false,
  },
});
const activeOption = computed(() => isOpen.value && filteredOptions.value[focusIndex.value] ? optionId(focusIndex.value) : undefined);

function close(restoreFocus = false) {
  if (!isOpen.value) {
    return;
  }
  isOpen.value = false;
  searchQuery.value = '';
  focusIndex.value = 0;
  if (restoreFocus && !disabled.value) {
    nextTick(() => triggerRef.value?.focus());
  }
}

function open() {
  if (isOpen.value || disabled.value) {
    return;
  }
  focusIndex.value = Math.max(0, options.value.findIndex(option => option.value === value.value));
  isOpen.value = true;
  if (searchable.value) {
    nextTick(() => searchInputRef.value?.focus());
  }
}

function toggleOpen() {
  if (isOpen.value) {
    close(true);
  }
  else {
    open();
  }
}

function selectOption(option: CSelectOption<T>) {
  // @ts-expect-error the generic value inferred from withDefaults can include string options.
  value.value = option.value;
  close(true);
}

function handleFocusout(event: FocusEvent) {
  if (event.relatedTarget instanceof Node && !elementRef.value?.contains(event.relatedTarget)) {
    close();
  }
}

onClickOutside(elementRef, () => close());
watch(disabled, (state) => {
  if (state) {
    close();
  }
});
watch(searchQuery, () => (focusIndex.value = 0));
watch(filteredOptions, current => (focusIndex.value = Math.min(focusIndex.value, Math.max(0, current.length - 1))));
watch(activeOption, (option) => {
  if (option) {
    nextTick(() => document.getElementById(option)?.scrollIntoView({ block: 'nearest' }));
  }
});

function handleKeydown(event: KeyboardEvent) {
  if (disabled.value || event.isComposing) {
    return;
  }

  const { key } = event;
  if (key === 'Escape' && isOpen.value) {
    event.preventDefault();
    event.stopPropagation();
    close(true);
  }
  else if (key === 'Enter' || (key === ' ' && event.target !== searchInputRef.value)) {
    event.preventDefault();
    if (!isOpen.value) {
      open();
    }
    else {
      const option = filteredOptions.value[focusIndex.value];
      if (option) {
        selectOption(option);
      }
    }
  }
  else if (key === 'ArrowUp' || key === 'ArrowDown') {
    event.preventDefault();
    if (!isOpen.value) {
      open();
    }
    else {
      const delta = key === 'ArrowDown' ? 1 : -1;
      focusIndex.value = Math.max(0, Math.min(focusIndex.value + delta, filteredOptions.value.length - 1));
    }
  }
}
</script>

<template>
  <c-label v-bind="props" :label-for="searchable && isOpen ? searchId : labelFor">
    <div ref="elementRef" relative class="c-select" w-full @focusout="handleFocusout">
      <div
        ref="triggerRef"
        flex flex-nowrap cursor-pointer items-center
        :class="{ 'is-open': isOpen, 'important:border-primary': isOpen, 'is-disabled': disabled }"
        class="c-select-input"
        :role="searchable && isOpen ? undefined : 'combobox'"
        :tabindex="disabled || (searchable && isOpen) ? -1 : 0"
        :aria-label="searchable && isOpen ? undefined : accessibleName"
        :aria-expanded="searchable && isOpen ? undefined : isOpen"
        :aria-controls="isOpen && !searchable ? listId : undefined"
        :aria-activedescendant="searchable && isOpen ? undefined : activeOption"
        :aria-disabled="disabled || undefined"
        hover:important:border-primary
        @click="toggleOpen"
        @keydown="handleKeydown"
      >
        <div flex-1 truncate>
          <input
            v-if="searchable && isOpen"
            :id="searchId"
            ref="searchInputRef"
            v-model="searchQuery"
            type="text"
            placeholder="Search..."
            class="search-input"
            role="combobox"
            :aria-label="accessibleName"
            aria-expanded="true"
            :aria-controls="listId"
            :aria-activedescendant="activeOption"
            aria-autocomplete="list"
            w-full color-current lh-normal
            @click.stop
          >
          <slot v-else name="displayed-value">
            <span v-if="selectedOption" lh-normal>
              {{ selectedOption.label }}
            </span>
            <span v-else class="placeholder" lh-normal>
              {{ placeholder ?? 'Select an option' }}
            </span>
          </slot>
        </div>

        <icon-mdi-chevron-down class="chevron" aria-hidden="true" />
      </div>

      <transition name="dropdown">
        <div v-if="isOpen" class="c-select-dropdown" absolute z-10 mt-1 max-h-312px w-full overflow-y-auto pretty-scrollbar>
          <div :id="listId" role="listbox" :aria-label="accessibleName">
            <div
              v-for="(option, index) in filteredOptions"
              :id="optionId(index)"
              :key="index"
              role="option"
              :aria-selected="selectedOption?.value === option.value"
              :class="{ active: selectedOption?.value === option.value, hover: focusIndex === index }"
              class="c-select-dropdown-option"
              cursor-pointer px-4 py-1
              @mousedown.prevent
              @click="selectOption(option)"
            >
              {{ option.label }}
            </div>
          </div>
          <div v-if="!filteredOptions.length" role="status">
            <slot name="empty">
              <div px-4 py-1 opacity-70>
                No results found
              </div>
            </slot>
          </div>
        </div>
      </transition>
    </div>
  </c-label>
</template>

<style lang="less" scoped>
.c-select {
  .search-input{
    all: unset;

    &::placeholder {
      color: v-bind('appTheme.text.mutedColor');
    }
  }

  .c-select-input {
    background-color: v-bind('theme.backgroundColor');
    border: 1px solid v-bind('theme.borderColor');
    border-radius: 4px;
    padding: 0 12px;
    font-family: inherit;
    font-size: v-bind('size.fontSize');
    height: v-bind('size.height');
    transition: border-color 0.2s ease-in-out;

    &:focus-visible, &:focus-within {
      outline: 2px solid var(--sf-accent, currentColor);
      outline-offset: 2px;
    }

    &.is-disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .placeholder, .chevron {
      color: v-bind('appTheme.text.mutedColor');
    }
  }

  .c-select-dropdown {
    background-color: v-bind('theme.backgroundColor');
    border-radius: 4px;
    // box-shadow: rgba(149, 157, 165, 0.2) 0px 8px 24px;
    box-shadow: v-bind('theme.dropdownShadow');
    font-family: inherit;
    font-size: inherit;
    line-height: 1;
    padding: 6px;

    .c-select-dropdown-option{
      border-radius: 4px;
      padding: 8px 12px;
      background-color: transparent;
      transition: background-color 0.2s ease-in-out;

      &.active {
        color: v-bind('theme.option.active.textColor');
      }

      &:hover, &.hover {
        background-color: v-bind('theme.option.hover.backgroundColor');
      }
    }
  }
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.dropdown-enter-to,
.dropdown-leave-from {
  opacity: 1;
  transform: translateY(0);
}
</style>
