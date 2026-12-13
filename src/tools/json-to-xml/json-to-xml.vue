<script setup lang="ts">
import { jsonToXml } from '../xml-to-json/xml-conversion';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const ordered = ref(false);
const pretty = ref(false);
const fullTags = ref(false);

const defaultValue = '{"a":{"_attributes":{"x":"1.234","y":"It\'s"}}}';
const input = ref(defaultValue);
const result = computed(() => {
  try {
    return input.value.trim() ? jsonToXml(input.value, ordered.value, pretty.value, fullTags.value) : '';
  }
  catch {
    return '';
  }
});
const error = computed(() => !input.value.trim() || result.value
  ? ''
  : ordered.value
    ? (zh.value ? '请输入包含 elements 数组的 JSON 对象。' : 'Enter a JSON object with an elements array.')
    : (zh.value ? '请输入包含根元素的 JSON 对象。' : 'Enter a JSON object with a root element.'));
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-4" style="flex: 0 0 100%">
    <label><input v-model="ordered" type="checkbox"> {{ zh ? '按节点顺序读取（elements 数组）' : 'Ordered input (elements array)' }}</label>
    <label><input v-model="pretty" type="checkbox"> {{ zh ? '缩进排版' : 'Pretty print' }}</label>
    <label><input v-model="fullTags" type="checkbox"> {{ zh ? '展开空标签' : 'Expand empty tags' }}</label>
  </div>
  <div style="min-width: 0">
    <c-input-text
      v-model:value="input" :label="zh ? 'JSON 内容' : 'Your JSON content'" test-id="input"
      :placeholder="zh ? '粘贴 JSON…' : 'Paste your JSON content here...'" raw-text multiline monospace rows="20"
    />
    <p v-if="error" role="alert">
      {{ error }}
    </p>
  </div>
  <div style="min-width: 0">
    <div>{{ zh ? '转换后的 XML' : 'Converted XML' }}</div>
    <textarea-copyable :value="result" language="xml" />
  </div>
</template>
