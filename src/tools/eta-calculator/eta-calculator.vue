<script setup lang="ts">
import { format } from 'date-fns';
import { estimate, formatMsDuration } from './eta-calculator.service';
import { useCopy } from '@/composable/copy';

const total = ref<number | null>(186);
const completed = ref<number | null>(0);
const rate = ref<number | null>(3);
const interval = ref<number | null>(5);
const multiplier = ref(60000);
const start = ref<number | null>(Date.now());

const result = computed(() => estimate({
  total: total.value,
  completed: completed.value,
  rate: rate.value,
  interval: interval.value,
  multiplier: multiplier.value,
  start: start.value,
}));
const finish = computed(() => result.value ? format(result.value.end, 'yyyy-MM-dd HH:mm:ss.SSS XXX') : '');
const { copy } = useCopy({ source: finish });
</script>

<template>
  <div>
    <p>Enter the progress at your chosen start time. Only unfinished work counts toward the estimate.</p>
    <div grid gap-x-3 sm:grid-cols-2>
      <n-form-item label="Total units">
        <n-input-number v-model:value="total" :min="0" />
      </n-form-item>
      <n-form-item label="Already completed">
        <n-input-number v-model:value="completed" :min="0" />
      </n-form-item>
      <n-form-item label="Units processed">
        <n-input-number v-model:value="rate" :min="0" />
      </n-form-item>
      <n-form-item label="Per interval">
        <div class="interval">
          <n-input-number v-model:value="interval" :min="0" :show-button="false" />
          <c-select
            v-model:value="multiplier"
            aria-label="Interval unit"
            :options="[
              { label: 'milliseconds', value: 1 },
              { label: 'seconds', value: 1000 },
              { label: 'minutes', value: 60000 },
              { label: 'hours', value: 3600000 },
              { label: 'days', value: 86400000 },
            ]"
          />
        </div>
      </n-form-item>
    </div>
    <n-form-item label="Estimate from (local time)">
      <n-date-picker v-model:value="start" type="datetime" />
      <c-button ml-2 @click="start = Date.now()">
        Now
      </c-button>
    </n-form-item>
    <div aria-live="polite">
      <template v-if="result">
        <c-card mb-2>
          <n-statistic :label="`Time for ${Number(result.remaining.toPrecision(12))} remaining units`">
            {{ formatMsDuration(result.duration) }}
          </n-statistic>
        </c-card>
        <c-card>
          <div>{{ result.remaining === 0 ? 'Already complete at' : 'Estimated finish (local time)' }}</div>
          <div flex flex-wrap items-center gap-2>
            <code>{{ finish }}</code>
            <c-button @click="copy()">
              Copy finish time
            </c-button>
          </div>
        </c-card>
      </template>
      <p v-else>
        Use positive totals, rates and intervals, a completed amount between zero and the total, and a valid date range.
      </p>
    </div>
  </div>
</template>

<style scoped>
.n-input-number, .n-date-picker {
  width: 100%;
  min-width: 0;
}

.interval {
  display: grid;
  width: 100%;
  gap: 8px;
  grid-template-columns: minmax(0, 1fr) minmax(135px, 1fr);
}
</style>
