<script setup lang="ts">
const { locale } = useI18n();

function calculation(fn: (x: number, y: number) => number) {
  const x = ref<number | null>(null);
  const y = ref<number | null>(null);
  const result = computed(() => {
    if (x.value == null || y.value == null) {
      return '';
    }
    const value = fn(x.value, y.value);
    return Number.isFinite(value) ? String(value) : '';
  });
  return { x, y, result };
}

const { x: percentageX, y: percentageY, result: percentageResult } = calculation((x, y) => x / 100 * y);
const { x: numberX, y: numberY, result: numberResult } = calculation((x, y) => 100 * x / y);
const { x: numberFrom, y: numberTo, result: percentageIncreaseDecrease } = calculation((x, y) => (y - x) / x * 100);
const { x: part, y: rate, result: whole } = calculation((x, y) => x / y * 100);
</script>

<template>
  <div style="flex: 0 0 100%">
    <div style="margin: 0 auto; max-width: 600px">
      <c-card mb-3>
        <div mb-3 sm:hidden>
          What is
        </div>
        <div flex gap-2>
          <div hidden pt-1 sm:block style="min-width: 48px;">
            What is
          </div>
          <n-input-number v-model:value="percentageX" data-test-id="percentageX" placeholder="X" />
          <div min-w-fit pt-1>
            % of
          </div>
          <n-input-number v-model:value="percentageY" data-test-id="percentageY" placeholder="Y" />
          <input-copyable :value="percentageResult" data-test-id="percentageResult" readonly placeholder="Result" style="max-width: 150px;" />
        </div>
      </c-card>

      <c-card mb-3>
        <div mb-3 sm:hidden>
          X is what percent of Y
        </div>
        <div flex gap-2>
          <n-input-number v-model:value="numberX" data-test-id="numberX" placeholder="X" />
          <div hidden min-w-fit pt-1 sm:block>
            is what percent of
          </div>
          <n-input-number v-model:value="numberY" data-test-id="numberY" placeholder="Y" />
          <input-copyable :value="numberResult" data-test-id="numberResult" readonly placeholder="Result" style="max-width: 150px;" />
        </div>
      </c-card>

      <c-card mb-3>
        <div mb-3>
          What is the percentage increase/decrease
        </div>
        <div flex gap-2>
          <n-input-number v-model:value="numberFrom" data-test-id="numberFrom" placeholder="From" />
          <n-input-number v-model:value="numberTo" data-test-id="numberTo" placeholder="To" />
          <input-copyable :value="percentageIncreaseDecrease" data-test-id="percentageIncreaseDecrease" readonly placeholder="Result" style="max-width: 150px;" />
        </div>
      </c-card>

      <c-card mb-3>
        <div mb-3>
          {{ locale.startsWith('zh') ? '已知 X 占总数的 Y%，求总数' : 'X is Y% of what number?' }}
        </div>
        <div flex gap-2>
          <n-input-number v-model:value="part" data-test-id="part" placeholder="X" />
          <n-input-number v-model:value="rate" data-test-id="rate" placeholder="Y%" />
          <input-copyable :value="whole" data-test-id="whole" readonly placeholder="Result" style="max-width: 150px;" />
        </div>
      </c-card>
    </div>
  </div>
</template>
