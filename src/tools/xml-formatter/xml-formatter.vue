<script setup lang="ts">
import { formatXml, isValidXML, minifyXml } from './xml-formatter.service';
import type { UseValidationRule } from '@/composable/validation';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const compact = ref(false);
const tabs = ref(false);
const defaultValue = '<hello><world>foo</world><world>bar</world></hello>';
const indentSize = useStorage('xml-formatter:indent-size', 2);
const collapseContent = useStorage('xml-formatter:collapse-content', true);

function transformer(value: string) {
  if (compact.value) {
    return minifyXml(value);
  }
  return formatXml(value, {
    indentation: tabs.value ? '\t' : ' '.repeat(indentSize.value || 0),
    collapseContent: collapseContent.value,
    lineSeparator: '\n',
  });
}

const rules: UseValidationRule<string>[] = [
  {
    validator: isValidXML,
    message: 'Provided XML is not valid.',
  },
];
</script>

<template>
  <div important:flex-full important:flex-shrink-0 important:flex-grow-0>
    <div class="flex flex-wrap items-center justify-center gap-3">
      <label><input v-model="compact" type="checkbox"> {{ zh ? '压缩 XML' : 'Minify XML' }}</label>
      <label v-if="!compact"><input v-model="tabs" type="checkbox"> {{ zh ? '制表符缩进' : 'Indent with tabs' }}</label>
      <n-form-item v-if="!compact" label="Collapse content:" label-placement="left">
        <n-switch v-model:value="collapseContent" aria-label="Collapse content" />
      </n-form-item>
      <n-form-item v-if="!compact && !tabs" label="Indent size:" label-placement="left" label-width="100" :show-feedback="false">
        <n-input-number v-model:value="indentSize" min="0" max="10" w-100px />
      </n-form-item>
    </div>
  </div>

  <format-transformer
    input-label="Your XML"
    input-placeholder="Paste your XML here..."
    output-label="Formatted XML from your XML"
    output-language="xml"
    :input-validation-rules="rules"
    :transformer="transformer"
    :input-default="defaultValue"
  />
</template>
