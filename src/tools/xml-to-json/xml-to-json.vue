<script setup lang="ts">
import { isValidXML } from '../xml-formatter/xml-formatter.service';
import { xmlToJson } from './xml-conversion';
import { withDefaultOnError } from '@/utils/defaults';
import type { UseValidationRule } from '@/composable/validation';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const ordered = ref(false);
const ignoreComment = ref(false);
const defaultValue = '<a x="1.234" y="It\'s"/>';
function transformer(value: string) {
  return withDefaultOnError(() => {
    return xmlToJson(value, ordered.value, ignoreComment.value);
  }, '');
}

const rules: UseValidationRule<string>[] = [
  {
    validator: isValidXML,
    message: 'Provided XML is not valid.',
  },
];
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-4" style="flex: 0 0 100%">
    <label><input v-model="ordered" type="checkbox"> {{ zh ? '保留节点顺序（elements 数组）' : 'Preserve node order (elements array)' }}</label>
    <label><input v-model="ignoreComment" type="checkbox"> {{ zh ? '跳过注释' : 'Skip comments' }}</label>
  </div>
  <format-transformer
    input-label="Your XML content"
    :input-default="defaultValue"
    input-placeholder="Paste your XML content here..."
    output-label="Converted JSON"
    output-language="json"
    :transformer="transformer"
    :input-validation-rules="rules"
  />
</template>
