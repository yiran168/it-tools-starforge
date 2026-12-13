<script setup lang="ts">
import { createRenderer } from './markdown-to-html.service';
import TextareaCopyable from '@/components/TextareaCopyable.vue';

const inputMarkdown = ref('');
const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const breaks = ref(false);
const linkify = ref(false);
const showPreview = ref(false);
const renderer = computed(() => createRenderer(breaks.value, linkify.value));
const outputHtml = computed(() => renderer.value.html(inputMarkdown.value));
const preview = computed(() => renderer.value.preview(inputMarkdown.value));
const printBlocked = ref(false);

function printHtml() {
  const w = window.open();
  printBlocked.value = w === null;
  if (w === null) {
    return;
  }
  w.document.body.innerHTML = outputHtml.value;
  w.print();
}
</script>

<template>
  <div>
    <c-input-text
      v-model:value="inputMarkdown"
      multiline raw-text
      :placeholder="zh ? '输入 Markdown…' : 'Your Markdown content...'"
      rows="8"
      autofocus
      :label="zh ? '待转换的 Markdown' : 'Your Markdown to convert:'" test-id="md-input"
    />

    <div class="my-3 flex flex-wrap gap-4">
      <label><input v-model="breaks" type="checkbox"> {{ zh ? '保留单换行' : 'Keep single line breaks' }}</label>
      <label><input v-model="linkify" type="checkbox"> {{ zh ? '自动识别网址' : 'Auto-link URLs' }}</label>
      <label><input v-model="showPreview" type="checkbox"> {{ zh ? '实时预览' : 'Live preview' }}</label>
    </div>
    <template v-if="showPreview">
      <p>{{ zh ? '预览仅显示图片说明和链接文字。' : 'Preview shows image descriptions and link text only.' }}</p>
      <iframe
        sandbox="" :srcdoc="preview" :title="zh ? '排版预览' : 'Rendered preview'"
        style="width: 100%; height: 18rem; background: white; border: none; border-radius: .5rem"
      />
    </template>
    <n-divider />

    <n-form-item :label="zh ? '输出 HTML' : 'Output HTML:'">
      <TextareaCopyable :value="outputHtml" :word-wrap="true" language="html" />
    </n-form-item>

    <div flex justify-center>
      <n-button :disabled="!outputHtml" @click="printHtml">
        {{ zh ? '打印为 PDF' : 'Print as PDF' }}
      </n-button>
    </div>
    <p v-if="printBlocked" role="alert">
      {{ zh ? '请允许打开打印窗口。' : 'Allow pop-ups to open the print window.' }}
    </p>
  </div>
</template>
