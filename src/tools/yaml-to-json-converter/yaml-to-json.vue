<script setup lang="ts">
import { yamlToJson } from './yaml-to-json.service';
import type { UseValidationRule } from '@/composable/validation';
import { isNotThrowing } from '@/utils/boolean';
import { withDefaultOnError } from '@/utils/defaults';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const alwaysArray = ref(false);
const transformer = (value: string) => withDefaultOnError(() => yamlToJson(value, alwaysArray.value), '');

const rules: UseValidationRule<string>[] = [
  {
    validator: value => isNotThrowing(() => yamlToJson(value, alwaysArray.value)),
    message: '{0}',
    getErrorMessage: (value) => {
      try {
        yamlToJson(value);
      }
      catch (error) {
        const line = (error as { linePos?: { line: number; col: number }[] }).linePos?.[0];
        if (line) {
          return zh.value ? `请检查 YAML 第 ${line.line} 行，第 ${line.col} 列。` : `Check YAML at line ${line.line}, column ${line.col}.`;
        }
      }
      return zh.value ? '无法将此 YAML 转换为 JSON。' : 'Cannot convert this YAML to JSON.';
    },
  },
];
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-3" style="flex: 0 0 100%">
    <label>
      <input v-model="alwaysArray" type="checkbox">
      {{ zh ? '单个文档也输出为数组' : 'Wrap even a single document in an array' }}
    </label>
    <span class="text-sm">
      {{ zh ? '多份文档自动合并为数组。超出安全范围的整数和非有限数转为字符串。' : 'Multiple documents form an array. Unsafe integers and non-finite numbers become strings.' }}
    </span>
  </div>
  <format-transformer
    :input-label="zh ? 'YAML 输入' : 'Your YAML'"
    :input-placeholder="zh ? '粘贴 YAML，多份文档使用 --- 分隔' : 'Paste YAML, separating documents with ---'"
    :output-label="zh ? '转换后的 JSON' : 'JSON from your YAML'"
    output-language="json"
    :input-validation-rules="rules"
    :transformer="transformer"
  />
</template>
