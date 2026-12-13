<script setup lang="ts">
defineProps<{ station: string }>();
</script>

<template>
  <!-- Ticket-sheet pictograms: use the same small ink and paint palette as the conductor. -->
  <svg class="sf-station" viewBox="0 0 28 28" width="23" height="23" fill="none" stroke="#192c4b" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <g v-if="station === 'favorite'">
      <path fill="#ff9586" d="M14 24C9 20 2 15 2 9Q3 1 10 4L14 7L18 4Q25 1 26 9C26 15 19 20 14 24Z" />
      <path d="M6 9Q7 7 9 8" stroke="#fff3d5" />
    </g>
    <g v-else-if="station === 'Crypto'">
      <path d="M7 12V9a7 7 0 1 1 14 0v3" stroke-width="3" />
      <rect x="4" y="10" width="20" height="15" rx="4" fill="#ffd371" />
      <path d="M8 13H12" stroke="#fff9e9" />
      <circle cx="14" cy="17" r="1.5" fill="#192c4b" />
      <path d="M14 18V21" />
    </g>
    <g v-else-if="station === 'Converter'">
      <path d="M3 7H17V2L25 9L17 16V11H3Z" fill="#6ad4d4" />
      <path d="M25 17H11V12L3 19L11 26V21H25Z" fill="#ffc681" />
    </g>
    <g v-else-if="station === 'Web'">
      <circle cx="14" cy="14" r="10" fill="#80d0ec" />
      <path d="M6 9Q14 13 22 9M6 19Q14 15 22 19M13 4Q6 14 13 24M15 4Q22 14 15 24" stroke-width="1.2" />
      <path d="M21 1L22 5L26 6L22 8L21 12L19 8L15 6L19 5Z" fill="#ffd371" stroke-width="1.4" />
    </g>
    <g v-else-if="station === 'Images and videos'">
      <rect x="2" y="4" width="24" height="20" rx="3" fill="#abdef4" />
      <circle cx="19" cy="10" r="3" fill="#ffd371" stroke-width="1.4" />
      <path d="M3 19L10 11L16 18L20 14L25 19V22H3Z" fill="#5aba99" />
    </g>
    <g v-else-if="station === 'Development'">
      <rect x="2" y="4" width="24" height="20" rx="3" fill="#acbafa" />
      <path d="M3 10H25M7 14L11 17L7 20M15 20H21M6 7H7" />
    </g>
    <g v-else-if="station === 'Network'">
      <path d="M14 9V15M6 21V15H22V21" stroke="currentColor" stroke-width="2.5" />
      <rect x="9" y="2" width="10" height="8" rx="2" fill="#83cdf0" />
      <rect x="1" y="18" width="10" height="8" rx="2" fill="#6ad4d4" />
      <rect x="17" y="18" width="10" height="8" rx="2" fill="#6ad4d4" />
    </g>
    <g v-else-if="station === 'Math'">
      <rect x="4" y="2" width="20" height="24" rx="3" fill="#ffc084" />
      <path d="M8 6H20V11H8Z" fill="#fff9e9" />
      <path d="M8 15H9M14 15H15M8 20H9M14 20H15M20 15V20" stroke-width="2.3" />
    </g>
    <g v-else-if="station === 'Measurement'">
      <path d="M2 19L19 2L26 9L9 26Z" fill="#ffd371" />
      <path d="M7 14L9 16M11 10L15 14M15 6L17 8" />
    </g>
    <g v-else-if="station === 'Text'">
      <path d="M4 2H17L24 9V25H4Z" fill="#faebc2" />
      <path d="M17 2V9H24" fill="#ff8c83" />
      <path d="M8 9H12M8 14H20M8 19H16" />
    </g>
    <g v-else-if="station === 'Data'">
      <path d="M4 7V21A10 4 0 0 0 24 21V7" fill="#c0b8f5" />
      <ellipse cx="14" cy="7" rx="10" ry="4" fill="#eadffc" />
      <path d="M4 14A10 4 0 0 0 24 14" />
    </g>
    <path v-else d="M14 2L18 10L26 12L20 17L21 25L14 21L7 25L8 17L2 12L10 10Z" fill="#ffd371" />
  </svg>
</template>

<style scoped>
.sf-station { flex-shrink: 0; color: var(--sf-text); }
:global(.dark .sf-station) { filter: drop-shadow(0 0 1px #cee9fa); }
@media (forced-colors: active) {
  .sf-station { stroke: ButtonText; }
  .sf-station * { fill: Canvas; }
}
</style>
