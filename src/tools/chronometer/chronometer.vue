<script setup lang="ts">
import { useRafFn } from '@vueuse/core';

import { formatMs } from './chronometer.service';

const { t } = useI18n();
const isRunning = ref(false);
const counter = ref(0);
const actionLabel = computed(() => isRunning.value
  ? t('toolInterface.stopwatch.pause')
  : counter.value > 0 ? t('toolInterface.stopwatch.resume') : t('toolInterface.stopwatch.start'));

let total = 0;
let startedAt = 0;
const { pause: pauseRaf, resume: resumeRaf } = useRafFn(
  () => {
    counter.value = Math.floor(total + performance.now() - startedAt);
  },
  { immediate: false },
);

function toggle() {
  if (isRunning.value) {
    total += performance.now() - startedAt;
    counter.value = Math.floor(total);
    pauseRaf();
  }
  else {
    startedAt = performance.now();
    resumeRaf();
  }
  isRunning.value = !isRunning.value;
}

function reset() {
  const now = performance.now();
  startedAt = now;
  total = 0;
  counter.value = 0;
}
</script>

<template>
  <div>
    <c-card>
      <div class="duration" role="timer" :aria-label="$t('toolInterface.stopwatch.elapsed')">
        {{ formatMs(counter) }}
      </div>
    </c-card>
    <div mt-5 flex flex-wrap justify-center gap-3>
      <c-button :type="isRunning ? 'warning' : 'primary'" @click="toggle">
        {{ actionLabel }}
      </c-button>
      <c-button @click="reset">
        {{ $t('toolInterface.stopwatch.reset') }}
      </c-button>
    </div>
  </div>
</template>

<style lang="less" scoped>
.duration {
  text-align: center;
  font-size: clamp(24px, 8vw, 40px);
  font-family: monospace;
  margin: 20px 0;
}
</style>
