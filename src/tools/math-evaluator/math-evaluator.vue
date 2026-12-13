<script setup lang="ts">
import { evaluate, format } from 'mathjs';

import { useCopy } from '@/composable/copy';

const expression = ref('');

const { locale } = useI18n();
const result = computed(() => {
  try {
    const value = evaluate(expression.value);
    return value == null ? '' : format(value);
  }
  catch {
    return null;
  }
});
const { copy } = useCopy({ source: () => result.value ?? '' });
</script>

<template>
  <div>
    <c-input-text
      v-model:value="expression"
      rows="1"

      placeholder="Your math expression (ex: 2*sqrt(6) )..."

      raw-text autofocus autosize multiline monospace
    />

    <p v-if="result === null" role="status">
      {{ locale.startsWith('zh') ? '无法计算，请检查表达式。' : 'Check the expression and try again.' }}
    </p>
    <c-card v-else-if="result !== ''" title="Result " mt-5>
      <div data-test-id="math-result" style="overflow-wrap: anywhere; white-space: pre-wrap">
        {{ result }}
      </div>
      <c-button mt-3 @click="copy()">
        {{ locale.startsWith('zh') ? '复制' : 'Copy' }}
      </c-button>
    </c-card>
  </div>
</template>
