<script lang="ts">
import type { Tool } from '@/tools/tools.types';

const customMarks = new Set([
  '/json-prettify', '/base64-string-converter', '/qrcode-generator', '/date-converter',
  '/csv-to-json', '/contrast-checker', '/json-to-typescript', '/uuid-generator',
  '/regex-tester', '/hash-text', '/text-diff', '/color-converter', '/url-encoder',
]);
</script>

<script setup lang="ts">
defineProps<{ tool: Tool }>();
</script>

<template>
  <!-- Hand-inked marks for frequently used routes. Other tools keep their
       recognizable diagram on the same outlined luggage-tag silhouette. -->
  <span class="nova-stamp" aria-hidden="true">
    <svg class="nova-stamp-card" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M5 9Q5 5 9 5H32L39 12V34Q39 38 35 38H9Q5 38 5 34V28Q10 24 5 20Z"
        fill="var(--ticket-paint)" stroke="var(--ticket-ink)" stroke-width="1.6" stroke-linejoin="round"
      />
      <path d="M32 5V12H39" stroke="var(--ticket-ink)" stroke-width="1.6" stroke-linejoin="round" />
      <path d="M9 10H16M9 34H20" stroke="var(--ticket-ink)" stroke-width="1.8" stroke-linecap="round" />
    </svg>
    <svg
      v-if="customMarks.has(tool.path)"
      class="nova-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
      stroke-linecap="round" stroke-linejoin="round"
    >
      <g v-if="tool.path === '/json-prettify'">
        <path d="M8 3Q5 3 5 6V9Q5 12 2 12Q5 12 5 15V18Q5 21 8 21M16 3Q19 3 19 6V9Q19 12 22 12Q19 12 19 15V18Q19 21 16 21" />
        <path fill="#ffb448" stroke-width="1.4" d="M12 8L13 11L16 12L13 13L12 16L11 13L8 12L11 11Z" />
      </g>
      <g v-else-if="tool.path === '/base64-string-converter'">
        <path d="M10 5C2 5 0 19 6 19C12 19 11 10 6 11L3 12M19 19V5L13 15H22" stroke-width="2.6" />
      </g>
      <g v-else-if="tool.path === '/qrcode-generator'">
        <path d="M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H17V17H20M21 13V14M14 19V21H16M20 21H21" />
      </g>
      <g v-else-if="tool.path === '/date-converter'">
        <rect x="2" y="4" width="20" height="17" rx="3" fill="#fff9e9" />
        <path d="M3 9H21V6H3Z" stroke-width="1.2" fill="#ff9776" />
        <path d="M7 2V6M17 2V6M11 12H14L11 18" />
      </g>
      <g v-else-if="tool.path === '/csv-to-json'">
        <rect x="2" y="4" width="20" height="16" rx="2" fill="#fff9e9" />
        <path d="M3 5H21V10H3Z" fill="#7fcbbd" stroke-width="1.5" />
        <path d="M8 11V20M15 11V20M2 15H22" stroke-width="1.6" />
      </g>
      <g v-else-if="tool.path === '/contrast-checker'">
        <circle cx="12" cy="12" r="9.5" fill="#fff9e9" />
        <path d="M12 3A9 9 0 0 1 12 21Z" fill="currentColor" />
      </g>
      <g v-else-if="tool.path === '/json-to-typescript'">
        <path d="M2 6H11M6.5 6V19M21 7C17 4 13 6 14 10C15 13 21 11 21 16C21 19 17 20 13.5 18" stroke-width="2.7" />
      </g>
      <g v-else-if="tool.path === '/uuid-generator'">
        <rect x="2" y="5" width="20" height="15" rx="2" fill="#fff9e9" />
        <path d="M6 9V16M9 9V16M13 9V16M14 9V16M18 9V16" stroke-width="1.7" />
      </g>
      <g v-else-if="tool.path === '/regex-tester'">
        <circle cx="5" cy="17" r="2" fill="currentColor" />
        <path d="M14 3V17M8 7L20 13M20 7L8 13" stroke-width="2.7" />
      </g>
      <g v-else-if="tool.path === '/hash-text'">
        <path d="M10 3L6 21M18 3L14 21M4 8H22M2 16H20" stroke-width="2.7" />
      </g>
      <g v-else-if="tool.path === '/text-diff'">
        <path d="M3 6H10M14 17H21M17.5 13.5V20.5" stroke-width="2.5" />
        <path d="M18 4H20V9M6 20H4V15" stroke-width="1.8" />
      </g>
      <g v-else-if="tool.path === '/color-converter'">
        <path d="M21 8C21 3 13 1 8 3C0 6 0 17 8 20C13 22 17 19 15 16C12 11 21 15 21 8Z" stroke-width="1.9" fill="#fffae8" />
        <circle cx="7" cy="10" r="1.8" stroke="none" fill="#eb6756" />
        <circle cx="12" cy="7" r="1.8" stroke="none" fill="#eeb43a" />
        <circle cx="17" cy="8" r="1.8" stroke="none" fill="#149c9a" />
        <circle cx="8" cy="15" r="1.8" stroke="none" fill="#305791" />
      </g>
      <g v-else>
        <path d="M8 11L5 14C0 19 5 24 10 19L13 16M11 8L14 5C19 0 24 5 19 10L16 13M8 16L16 8" stroke-width="2.4" />
      </g>
    </svg>
    <n-icon v-else class="nova-mark" :component="tool.icon" />
  </span>
</template>

<style scoped>
.nova-stamp {
  --ticket-ink: #203c57;
  --ticket-paint: #b1dbf5;
  display: grid;
  place-items: center;
  position: relative;
  width: 100%;
  height: 100%;
}
.nova-stamp-card { position: absolute; width: 100%; height: 100%; overflow: visible; }
.nova-mark {
  z-index: 1;
  width: 56%;
  height: 56%;
  color: var(--ticket-ink);
  font-size: 1.45rem;
}
.nova-mark.n-icon { display: grid; place-items: center; }
.nova-mark :deep(svg) { width: 100%; height: 100%; }
@supports (color: color-mix(in srgb, red, blue)) {
  .nova-stamp { --ticket-paint: color-mix(in srgb, currentColor 26%, #fffbe9); }
  :global(.dark .nova-stamp) { --ticket-ink: #172f4d; --ticket-paint: color-mix(in srgb, currentColor 62%, #fff8da); }
}
@media (forced-colors: active) {
  .nova-stamp .nova-mark { color: CanvasText; }
  .nova-stamp-card { display: none; }
}
</style>
