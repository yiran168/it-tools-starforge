<script setup lang="ts">
import { format } from 'prettier';
import htmlParser from 'prettier/plugins/html';
import { useStorage } from '@vueuse/core';
import Editor from './editor/editor.vue';
import TextareaCopyable from '@/components/TextareaCopyable.vue';

const { t } = useI18n();
const plainText = ref('');
const outputMode = ref<'html' | 'text'>('html');
const downloadFailed = ref(false);
const html = useStorage('html-wysiwyg-editor--html', '<h1>Hey!</h1><p>Welcome to this html wysiwyg editor</p>');

const formattedHtml = asyncComputed(() => format(html.value, { parser: 'html', plugins: [htmlParser] }), '');
const output = computed(() => outputMode.value === 'html' ? formattedHtml.value : plainText.value);
watch(output, () => {
  downloadFailed.value = false;
});

function download() {
  downloadFailed.value = false;
  try {
    const blob = new Blob([output.value], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = outputMode.value === 'html' ? 'editor.html.txt' : 'editor.txt';
      link.click();
    }
    finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }
  catch {
    downloadFailed.value = true;
  }
}
</script>

<template>
  <Editor v-model:html="html" @update:plain-text="plainText = $event" />
  <c-card>
    <label class="editor-output">
      {{ t('toolInterface.editor.output') }}
      <select v-model="outputMode" data-test-id="editor-output-mode">
        <option value="html">{{ t('toolInterface.editor.source') }}</option>
        <option value="text">{{ t('toolInterface.editor.text') }}</option>
      </select>
    </label>
    <c-button :disabled="!output" @click="download">
      {{ t('toolInterface.editor.download') }}
    </c-button>
    <p v-if="downloadFailed" role="alert">
      {{ t('toolInterface.editor.failed') }}
    </p>
  </c-card>
  <TextareaCopyable :value="output" :language="outputMode === 'html' ? 'html' : 'txt'" />
</template>

<style scoped>
.editor-output { display: flex; align-items: center; flex-wrap: wrap; gap: .6rem; margin-bottom: .6rem; }
.editor-output select { background: var(--sf-panel); color: var(--sf-text); border: 1px solid var(--sf-muted); border-radius: .5rem; font: inherit; padding: .3rem .55rem; }
</style>
