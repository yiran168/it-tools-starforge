<script setup lang="ts">
import { useEventListener } from '@vueuse/core';
import { getDeviceReport } from './device-information.service';
import { useCopy } from '@/composable/copy';

const report = shallowRef(getDeviceReport(window));
function refresh() {
  report.value = getDeviceReport(window);
}

useEventListener(window, 'resize', refresh);
useEventListener(window, 'languagechange', refresh);
if (typeof window.screen.orientation?.addEventListener === 'function') {
  useEventListener(window.screen.orientation, 'change', refresh);
}
if (window.visualViewport) {
  useEventListener(window.visualViewport, 'resize', refresh);
}

const { copy } = useCopy();
</script>

<template>
  <c-card>
    <div flex flex-wrap items-center gap-2>
      <c-button @click="refresh">
        Refresh
      </c-button>
      <c-button @click="copy(JSON.stringify(report.Screen, null, 2))">
        Copy screen JSON
      </c-button>
      <c-button @click="copy(JSON.stringify(report, null, 2))">
        Copy full JSON
      </c-button>
    </div>
    <p mb-0>
      The full report includes your browser, user agent and language preferences. Review it before sharing.
    </p>
  </c-card>
  <c-card v-for="(information, name) in report" :key="name" :title="name">
    <n-grid cols="1 400:2" x-gap="12" y-gap="12">
      <n-gi v-for="(value, label) in information" :key="label" class="information">
        <div class="label">
          {{ label }}
        </div>
        <div class="value">
          {{ value ?? 'Unavailable' }}
        </div>
      </n-gi>
    </n-grid>
  </c-card>
</template>

<style scoped>
.information {
  padding: 14px 16px;
  border-radius: 4px;
  background-color: #aaaaaa11;
  min-width: 0;
}

.label {
  font-size: 14px;
  opacity: 0.8;
  margin-bottom: 5px;
}

.value {
  font-size: 18px;
  overflow-wrap: anywhere;
}
</style>
