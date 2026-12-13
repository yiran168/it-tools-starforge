<script setup lang="ts">
import { parse as parseToml } from 'iarna-toml-esm';
import { withDefaultOnError } from '../../utils/defaults';
import { isValidToml } from './toml.services';
import type { UseValidationRule } from '@/composable/validation';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const compact = ref(false);

function transformer(value: string) {
  return value.trim() === ''
    ? ''
    : withDefaultOnError(() => JSON.stringify(parseToml(value), (_, item) => {
      if (typeof item === 'bigint' || (typeof item === 'number' && !Number.isFinite(item))) {
        return String(item);
      }
      return item;
    }, compact.value ? 0 : 3), '');
}

const rules: UseValidationRule<string>[] = [
  {
    validator: isValidToml,
    message: 'Provided TOML is not valid.',
  },
];
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-3" style="flex: 0 0 100%">
    <label><input v-model="compact" type="checkbox"> {{ zh ? '压缩 JSON' : 'Compact JSON' }}</label>
    <span class="text-sm">{{ zh ? '大整数与非有限数字以字符串输出。' : 'Large integers and non-finite numbers are exported as strings.' }}</span>
  </div>
  <format-transformer
    input-label="Your TOML"
    input-placeholder="Paste your TOML here..."
    output-label="JSON from your TOML"
    output-language="json"
    :input-validation-rules="rules"
    :transformer="transformer"
  />
</template>
