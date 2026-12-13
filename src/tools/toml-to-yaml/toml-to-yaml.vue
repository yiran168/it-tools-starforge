<script setup lang="ts">
import { parse as parseToml } from 'iarna-toml-esm';
import { stringify as stringifyToYaml } from 'yaml';
import { withDefaultOnError } from '../../utils/defaults';
import { isValidToml } from '../toml-to-json/toml.services';
import type { UseValidationRule } from '@/composable/validation';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const sort = ref(false);
const wide = ref(false);

const transformer = (value: string) => value.trim() === '' ? '' : withDefaultOnError(() => stringifyToYaml(parseToml(value), { sortMapEntries: sort.value, indent: wide.value ? 4 : 2 }), '');

const rules: UseValidationRule<string>[] = [
  {
    validator: isValidToml,
    message: 'Provided TOML is not valid.',
  },
];
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-3" style="flex: 0 0 100%">
    <label><input v-model="sort" type="checkbox"> {{ zh ? '递归排序键名' : 'Sort keys in each table' }}</label>
    <label><input v-model="wide" type="checkbox"> {{ zh ? '四空格缩进' : 'Four-space indentation' }}</label>
  </div>
  <format-transformer
    input-label="Your TOML"
    input-placeholder="Paste your TOML here..."
    output-label="YAML from your TOML"
    output-language="yaml"
    :input-validation-rules="rules"
    :transformer="transformer"
  />
</template>
