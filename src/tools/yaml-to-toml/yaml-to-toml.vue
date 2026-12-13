<script setup lang="ts">
import { stringify as stringifyToml } from 'iarna-toml-esm';
import { parse as parseYaml } from 'yaml';
import { withDefaultOnError } from '../../utils/defaults';
import { prepareToml } from '../json-to-toml/toml-input';
import type { UseValidationRule } from '@/composable/validation';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const sort = ref(false);

function convert(value: string) {
  const table = prepareToml(parseYaml(value), sort.value);
  return [stringifyToml(table as Parameters<typeof stringifyToml>[0])].flat().join('\n').trim();
}

const transformer = (value: string) => !value.trim() ? '' : withDefaultOnError(() => convert(value), '');

const rules: UseValidationRule<string>[] = [
  {
    validator: value => !value.trim() || Boolean(convert(value)),
    message: '{0}',
    getErrorMessage: (value) => {
      try {
        convert(value);
        return zh.value ? '请至少添加一个字段。' : 'Add at least one field.';
      }
      catch (error) {
        if (error instanceof Error && error.message === 'null') {
          return zh.value ? 'TOML 不支持 null，请移除空值或替换为字符串。' : 'TOML has no null value. Remove it or use a string.';
        }
        return zh.value ? '请输入可转换为 TOML 的 YAML 对象。' : 'Enter a YAML mapping with TOML-compatible values.';
      }
    },
  },
];
</script>

<template>
  <div class="flex justify-center" style="flex: 0 0 100%">
    <label><input v-model="sort" type="checkbox"> {{ zh ? '递归排序键名' : 'Sort keys in each table' }}</label>
  </div>
  <format-transformer
    input-label="Your YAML"
    input-placeholder="Paste your YAML here..."
    output-label="TOML from your YAML"
    output-language="toml"
    :input-validation-rules="rules"
    :transformer="transformer"
  />
</template>
