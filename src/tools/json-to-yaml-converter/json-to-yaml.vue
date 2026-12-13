<script setup lang="ts">
import { jsonToYaml } from './json-to-yaml.service';
import type { UseValidationRule } from '@/composable/validation';
import { isNotThrowing } from '@/utils/boolean';
import { withDefaultOnError } from '@/utils/defaults';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const splitArray = ref(false);
const transformer = (value: string) => withDefaultOnError(() => jsonToYaml(value, splitArray.value), '');

const rules: UseValidationRule<string>[] = [
  {
    validator: value => isNotThrowing(() => jsonToYaml(value, splitArray.value)),
    message: 'Provided JSON is not valid.',
  },
];
</script>

<template>
  <div class="flex justify-center" style="flex: 0 0 100%">
    <label>
      <input v-model="splitArray" type="checkbox">
      {{ zh ? '非空数组的每个元素输出为独立 YAML 文档（---）' : 'Split nonempty arrays into YAML documents (---)' }}
    </label>
  </div>
  <format-transformer
    :input-label="zh ? 'JSON 输入' : 'Your JSON'"
    :input-placeholder="zh ? '在此粘贴 JSON…' : 'Paste your JSON here...'"
    :output-label="zh ? '转换后的 YAML' : 'YAML from your JSON'"
    output-language="yaml"
    :input-validation-rules="rules"
    :transformer="transformer"
  />
</template>
