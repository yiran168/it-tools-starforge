<script setup lang="ts">
import { useStorage } from '@vueuse/core';
import { formatYaml } from './yaml-models';
import TextareaCopyable from '@/components/TextareaCopyable.vue';

const inputElement = ref<HTMLElement>();

const rawYaml = useStorage('yaml-prettify:raw-yaml', '');
const indentSize = useStorage('yaml-prettify:indent-size', 2);
const sortKeys = useStorage('yaml-prettify:sort-keys', false);

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const preserve = ref(false);
const result = computed(() => {
  try {
    return { value: formatYaml({ rawYaml, indentSize, sortKeys, preserve }), message: '' };
  }
  catch (error) {
    const line = (error as { linePos?: { line: number; col: number }[] }).linePos?.[0];
    const location = line ? ` (${line.line}:${line.col})` : '';
    return { value: '', message: (zh.value ? '无法解析 YAML' : 'Cannot parse YAML') + location };
  }
});
</script>

<template>
  <div style="flex: 0 0 100%">
    <div style="margin: 0 auto; max-width: 600px" class="flex flex-wrap items-center justify-center gap-3">
      <label><input v-model="preserve" type="checkbox"> {{ zh ? '保留注释和锚点' : 'Keep comments and anchors' }}</label>
      <n-form-item v-if="!preserve" label="Sort keys :" label-placement="left" label-width="100">
        <n-switch v-model:value="sortKeys" aria-label="Sort keys" />
      </n-form-item>
      <n-form-item label="Indent size :" label-placement="left" label-width="100" :show-feedback="false">
        <n-input-number v-model:value="indentSize" min="1" max="10" style="width: 100px" />
      </n-form-item>
    </div>
  </div>

  <n-form-item
    label="Your raw YAML"
    :feedback="result.message"
    :validation-status="result.message ? 'error' : undefined"
  >
    <c-input-text
      ref="inputElement"
      v-model:value="rawYaml"
      test-id="input"
      raw-text
      :placeholder="zh ? '粘贴 YAML，多份文档使用 --- 分隔' : 'Paste YAML, separating documents with ---'"
      rows="20"
      multiline
      autocomplete="off"
      autocorrect="off"
      autocapitalize="off"
      spellcheck="false"
      monospace
    />
  </n-form-item>
  <n-form-item label="Prettified version of your YAML">
    <TextareaCopyable :value="result.value" language="yaml" :follow-height-of="inputElement" />
  </n-form-item>
</template>
