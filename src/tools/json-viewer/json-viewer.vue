<script setup lang="ts">
import { useStorage } from '@vueuse/core';
import { useWorkbenchCopy } from '../workbench-copy';
import WorkbenchOutput from '../workbench-output.vue';
import { PointerError, resolvePointer, sortObjectKeys } from './json.models';
import { ExactNumber, JsonDataError, parseJsonData, stringifyJson } from './json-data';
import { childPointer, displayKey, navigationKeys, parentPointer } from './json-navigation';
import LocalDataFile from './LocalDataFile.vue';
import { useValidation } from '@/composable/validation';
import TextareaCopyable from '@/components/TextareaCopyable.vue';
import CInputText from '@/ui/c-input-text/c-input-text.vue';

const { t, locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const inputElement = ref<InstanceType<typeof CInputText>>();
const draftKey = 'json-prettify:raw-json';
const example = '{"hello": "world", "foo": "bar"}';
const rawJson = ref(example);
const indentSize = useStorage('json-prettify:indent-size', 3);
const sortKeys = useStorage('json-prettify:sort-keys', true);
const pointer = ref('');
const { copy, isJustCopied, failed } = useWorkbenchCopy(pointer);

// Keep old drafts recoverable without persisting new input or silently deleting
// existing work. Never display a previous session's private data automatically.
const oldDraft = ref<string | null>(null);
const deleteFailed = ref(false);
onMounted(() => {
  try {
    const previous = localStorage.getItem(draftKey);
    if (previous && previous !== example) {
      oldDraft.value = previous;
    }
  }
  catch { /* Storage may be unavailable in private browsing. */ }
});

function discardDraft() {
  try {
    if (localStorage.getItem(draftKey) === oldDraft.value) {
      localStorage.removeItem(draftKey);
    }
    oldDraft.value = localStorage.getItem(draftKey);
    deleteFailed.value = false;
  }
  catch {
    deleteFailed.value = true;
  }
}

function load(text: string) {
  pointer.value = '';
  rawJson.value = text;
}

const data = computed(() => {
  if (!rawJson.value.trim()) {
    return { value: undefined, error: '' };
  }
  try {
    return { value: parseJsonData(rawJson.value), error: '' };
  }
  catch (err) {
    return { value: undefined, error: err instanceof JsonDataError ? 'number' : 'invalid' };
  }
});

const selected = computed(() => {
  if (data.value.value === undefined) {
    return { value: undefined, error: '' };
  }
  try {
    return { value: resolvePointer(data.value.value, pointer.value), error: '' };
  }
  catch (error) {
    return { value: undefined, error: error instanceof PointerError ? error.message : 'missing' };
  }
});
const formatted = computed(() => {
  if (selected.value.value === undefined) {
    return '';
  }
  try {
    const node = selected.value.value;
    return stringifyJson(sortKeys.value ? sortObjectKeys(node) : node, indentSize.value);
  }
  catch {
    return '';
  }
});
const pointerValidation = useValidation({
  source: pointer,
  watch: [rawJson, locale],
  rules: computed(() => [
    {
      validator: () => !selected.value.error,
      message: selected.value.error === 'syntax'
        ? (zh.value ? '路径须以 / 开头。用 ~1 表示 /，用 ~0 表示 ~。' : 'Start with /. Escape / as ~1 and ~ as ~0.')
        : (zh.value ? '未找到此路径。数组下标从 0 开始。' : 'Path not found. Array indexes start at 0.'),
    },
  ]),
});
const rawJsonValidation = useValidation<string>({
  source: rawJson,
  watch: [locale],
  rules: computed(() => [
    {
      validator: () => !data.value.error,
      message: data.value.error === 'number'
        ? (zh.value ? '请改用标准 JSON 保留大整数。JSON5 中的非有限数字请改为字符串。' : 'Use strict JSON for large integers. Quote non-finite JSON5 numbers.')
        : t('toolInterface.jsonFormatter.invalid'),
    },
  ]),
});

const keys = computed(() => navigationKeys(selected.value.value));
const page = ref(0);
const perPage = 6;
const visibleKeys = computed(() => keys.value.slice(page.value * perPage, (page.value + 1) * perPage));
const pageCount = computed(() => Math.ceil(keys.value.length / perPage));
watch([pointer, rawJson], () => {
  page.value = 0;
});
const selectionType = computed(() => {
  const node = selected.value.value;
  if (node === null) {
    return 'null';
  }
  if (Array.isArray(node)) {
    return zh.value ? '数组' : 'Array';
  }
  if (node instanceof ExactNumber || typeof node === 'number') {
    return zh.value ? '数字' : 'Number';
  }
  if (typeof node === 'object') {
    return zh.value ? '对象' : 'Object';
  }
  return typeof node === 'boolean' ? (zh.value ? '布尔值' : 'Boolean') : (zh.value ? '字符串' : 'String');
});

const downloadFailed = ref(false);
watch(formatted, () => {
  downloadFailed.value = false;
});
function download() {
  try {
    const url = URL.createObjectURL(new Blob([formatted.value], { type: 'application/json;charset=utf-8' }));
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = pointer.value ? 'selection.json' : 'formatted.json';
      link.click();
      downloadFailed.value = false;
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
  <div class="json-console">
    <div v-if="oldDraft" class="json-row">
      <span>{{ zh ? '旧版在本机留有一份草稿。新输入不会自动保存。' : 'A draft from the previous version exists on this device. New edits are not saved automatically.' }}</span>
      <button type="button" @click="load(oldDraft)">
        {{ zh ? '载入旧草稿' : 'Restore old draft' }}
      </button>
      <button type="button" @click="discardDraft">
        {{ zh ? '删除旧草稿' : 'Delete old draft' }}
      </button>
      <span v-if="deleteFailed" role="alert">{{ zh ? '浏览器未允许删除草稿。' : 'The browser could not delete the draft.' }}</span>
    </div>
    <div class="json-row">
      <LocalDataFile :value="rawJson" accept=".json,.json5,.txt,application/json" @load="load" />
      <label>
        {{ $t('toolInterface.jsonFormatter.sort') }}
        <n-switch v-model:value="sortKeys" :aria-label="$t('toolInterface.jsonFormatter.sort')" />
      </label>
      <label>
        {{ $t('toolInterface.jsonFormatter.indent') }}
        <select v-model.number="indentSize" :aria-label="$t('toolInterface.jsonFormatter.indent')">
          <option v-for="n in 11" :key="n" :value="n - 1">{{ n - 1 }}</option>
        </select>
      </label>
      <button v-if="formatted && formatted.length <= 32768" type="button" @click="download">
        {{ zh ? '下载 .json' : 'Download .json' }}
      </button>
    </div>
    <div class="json-row">
      <CInputText
        v-model:value="pointer" style="flex: 1 1 240px; min-width: 0"
        :label="zh ? 'JSON 指针（可选）' : 'JSON Pointer (optional)'"
        :placeholder="zh ? '/items/0/name，留空查看全部' : '/items/0/name or blank for all'"
        :validation="pointerValidation" raw-text clearable monospace
      />
      <template v-if="pointer">
        <button type="button" @click="pointer = ''">
          {{ zh ? '根节点' : 'Root' }}
        </button>
        <button type="button" @click="pointer = parentPointer(pointer)">
          {{ zh ? '上一级' : 'Parent' }}
        </button>
        <button v-if="formatted" type="button" aria-live="polite" @click="copy">
          {{ isJustCopied ? (zh ? '已复制' : 'Copied') : (zh ? '复制路径' : 'Copy path') }}
        </button>
      </template>
    </div>
    <div v-if="formatted" class="json-row json-keys">
      <span role="status">{{ selectionType }}{{ keys.length ? ` · ${keys.length}` : '' }}</span>
      <button
        v-for="key in visibleKeys" :key="key" class="json-key" type="button"
        :title="childPointer(pointer, key)" @click="pointer = childPointer(pointer, key)"
      >
        {{ Array.isArray(selected.value) ? `[${key}]` : displayKey(key) }}
      </button>
      <template v-if="pageCount > 1">
        <button type="button" :disabled="page === 0" :aria-label="zh ? '上一组字段' : 'Previous fields'" @click="page--">
          ←
        </button>
        <span>{{ page + 1 }} / {{ pageCount }}</span>
        <button type="button" :disabled="page >= pageCount - 1" :aria-label="zh ? '下一组字段' : 'Next fields'" @click="page++">
          →
        </button>
      </template>
    </div>
    <span v-if="failed" role="alert">{{ zh ? '无法复制，请手动选中路径。' : 'Clipboard unavailable. Select the path manually.' }}</span>
    <span v-if="downloadFailed" role="alert">{{ zh ? '下载失败，请尝试复制。' : 'Download failed. Try copying instead.' }}</span>
    <span v-if="selected.value !== undefined && !formatted" role="alert">
      {{ zh ? '嵌套过深，请选择较小的子节点。' : 'Too deeply nested. Select a smaller subtree.' }}
    </span>
  </div>
  <CInputText
    ref="inputElement"
    v-model:value="rawJson"
    :label="$t('toolInterface.jsonFormatter.input')"
    :placeholder="$t('toolInterface.jsonFormatter.placeholder')"
    :validation="rawJsonValidation" rows="14" raw-text monospace multiline
  />
  <WorkbenchOutput
    v-if="formatted.length > 32768" :value="formatted" :label="$t('toolInterface.jsonFormatter.output')"
    :filename="pointer ? 'selection.json' : 'formatted.json'"
  />
  <n-form-item v-else :label="$t('toolInterface.jsonFormatter.output')">
    <TextareaCopyable :value="formatted" language="json" :copy-message="$t('toolInterface.jsonFormatter.copy')" :follow-height-of="inputElement?.inputWrapperRef" />
  </n-form-item>
</template>

<style scoped>
.json-console { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
.json-row { display: flex; align-items: center; gap: 8px 12px; flex-wrap: wrap; }
.json-row > label { display: inline-flex; align-items: center; gap: 8px; }
.json-row button, .json-row select {
  color: inherit; background: var(--sf-panel); border: 1px solid var(--sf-line); border-radius: 9px;
  min-height: 38px; max-width: 100%; padding: 5px 12px; cursor: pointer; font: inherit;
}
.json-row button:focus-visible, .json-row select:focus-visible { outline: 2px solid var(--sf-accent); outline-offset: 3px; }
.json-row button:hover:not(:disabled) { background: var(--sf-soft); border-color: var(--sf-accent); }
.json-row button:disabled { cursor: default; opacity: .5; }
.json-row .json-key {
  color: var(--sf-accent); font-family: monospace; background: var(--sf-soft);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: min(100%, 16rem);
}
.json-keys { gap: 6px; }
.json-keys > span { font-size: .87rem; font-variant-numeric: tabular-nums; }
.json-keys > button { min-width: 38px; padding-inline: 10px; }
.json-row option { background: Canvas; color: CanvasText; }
@media (prefers-reduced-motion: no-preference) {
  .json-row button { transition: background-color .14s, border-color .14s, transform .14s; }
  .json-row button:active:not(:disabled) { transform: translateY(1px); }
}
</style>
