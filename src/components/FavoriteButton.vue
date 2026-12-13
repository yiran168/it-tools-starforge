<script setup lang="ts">
import { useToolStore } from '@/tools/tools.store';
import type { Tool } from '@/tools/tools.types';

const props = defineProps<{ tool: Tool }>();

const toolStore = useToolStore();

const { tool } = toRefs(props);

const isFavorite = computed(() => toolStore.isToolFavorite({ tool }));
const justSaved = ref(false);
const buttonType = computed(() => (isFavorite.value ? 'primary' : 'default'));

function toggleFavorite(event: MouseEvent) {
  event.preventDefault();

  if (toolStore.isToolFavorite({ tool })) {
    justSaved.value = false;
    toolStore.removeToolFromFavorites({ tool });
    return;
  }

  justSaved.value = true;
  toolStore.addToolToFavorites({ tool });
}
</script>

<template>
  <c-tooltip :tooltip="isFavorite ? $t('favoriteButton.remove') : $t('favoriteButton.add') ">
    <c-button
      variant="text"
      circle
      :aria-label="`${isFavorite ? $t('favoriteButton.remove') : $t('favoriteButton.add')}: ${tool.name}`"
      :aria-pressed="isFavorite"
      :type="buttonType"
      class="sf-favorite-button" :class="{ 'sf-just-saved': justSaved && isFavorite }"
      @click="toggleFavorite"
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" class="sf-heart">
        <path
          d="M12 21C7 17 2 13.6 2 8.5C2 3.7 8 1.4 12 6C16 1.4 22 3.7 22 8.5C22 13.6 17 17 12 21Z"
          :fill="isFavorite ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linejoin="round"
        />
      </svg>
    </c-button>
  </c-tooltip>
</template>

<style scoped>
.sf-favorite-button.c-button { color: var(--sf-muted); min-width: 38px; min-height: 38px; }
.sf-favorite-button.c-button:is([aria-pressed=true],:hover) { color: var(--nova-red); }
.sf-favorite-button.c-button:hover { background: color-mix(in srgb, var(--nova-red) 8%, transparent); }
.sf-favorite-button:focus-visible { outline: 2px solid var(--sf-accent); outline-offset: 1px; }
@media (pointer: coarse) {
  .sf-favorite-button.c-button { min-width: 44px; min-height: 44px; }
}
@media (prefers-reduced-motion: no-preference) {
  .sf-just-saved .sf-heart { animation: heartbeat .38s ease-out; }
  @keyframes heartbeat {
    28% { transform: rotate(-9deg) scale(1.26); }
    58% { transform: rotate(4deg) scale(.94); }
  }
}
</style>
