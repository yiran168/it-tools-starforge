<script setup lang="ts">
import WorkbenchOutput from '../workbench-output.vue';
import LocalDataFile from '../json-viewer/LocalDataFile.vue';
import { minifyJson } from './minify';
import { JsonLineError, arrayToLines, linesToArray } from './json-lines';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const raw = ref('{\n\t"hello": [\n\t\t"world"\n\t]\n}');
const strict = ref(false);
const mode = ref<'minify' | 'toLines' | 'fromLines'>('minify');
const encoder = new TextEncoder();

function load(text: string, name: string) {
  raw.value = text;
  if (/\.(?:jsonl|ndjson)$/i.test(name)) {
    mode.value = 'fromLines';
  }
  else if (mode.value === 'fromLines') {
    mode.value = 'minify';
  }
}

const result = computed(() => {
  if (!raw.value.trim()) {
    return { value: '', before: 0, after: 0, error: '' };
  }
  try {
    const value = mode.value === 'fromLines'
      ? linesToArray(raw.value)
      : mode.value === 'toLines' ? arrayToLines(raw.value) : minifyJson(raw.value, strict.value);
    const before = encoder.encode(raw.value).length;
    const after = encoder.encode(value).length;
    return { value, before, after, error: '' };
  }
  catch (error) {
    let issue = strict.value
      ? (zh.value ? '请输入标准 JSON。' : 'Enter valid strict JSON.')
      : (zh.value ? '请输入有效的 JSON 或 JSON5，数字须为有限值。' : 'Enter JSON or JSON5 with finite numbers.');
    if (error instanceof Error && error.message === 'number') {
      issue = zh.value ? '大整数请改用标准 JSON，非有限数字请加引号。' : 'Use strict JSON for large integers and quote non-finite numbers.';
    }
    else if (error instanceof JsonLineError) {
      issue = zh.value ? `第 ${error.line} 行不是标准 JSON。` : `Invalid JSON on line ${error.line}.`;
    }
    else if (mode.value === 'toLines') {
      issue = zh.value ? '请使用标准 JSON 数组，每个元素会输出为一行。' : 'Enter a strict JSON array. Each element becomes one line.';
    }
    return { value: '', before: 0, after: 0, error: issue };
  }
});
</script>

<template>
  <c-card style="min-width: 0; box-sizing: border-box">
    <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
      <label class="flex flex-wrap items-center gap-2">
        {{ zh ? '转换方式' : 'Conversion' }}
        <select v-model="mode" data-test-id="json-mode">
          <option value="minify">{{ zh ? '压缩 JSON' : 'Minify JSON' }}</option>
          <option value="toLines">{{ zh ? 'JSON 数组 → JSONL' : 'JSON array → JSONL' }}</option>
          <option value="fromLines">{{ zh ? 'JSONL → JSON 数组' : 'JSONL → JSON array' }}</option>
        </select>
      </label>
      <LocalDataFile :value="raw" accept=".json,.json5,.jsonl,.ndjson,.txt" @load="load" />
    </div>
    <c-input-text
      v-model:value="raw" :label="mode === 'fromLines' ? 'JSONL' : (zh ? '原始 JSON' : 'Your raw JSON')" test-id="input"
      :placeholder="zh ? '粘贴数据…' : 'Paste your data here…'" raw-text multiline monospace rows="12"
    />
    <label v-if="mode === 'minify'" class="mt-3 flex items-center gap-2">
      <input v-model="strict" type="checkbox">
      {{ zh ? '仅接受标准 JSON（保留数字原文）' : 'Strict JSON only (preserves number spelling)' }}
    </label>
    <p v-else>
      {{ zh ? '使用标准 JSON；每条记录一行，跳过空行。' : 'Strict JSON, one record per line. Blank lines are skipped.' }}
    </p>
    <p v-if="result.value" role="status">
      UTF-8 · {{ result.before }} → {{ result.after }} {{ zh ? '字节' : 'bytes' }}
      ({{ Math.round((result.after / result.before - 1) * 100) }}%)
    </p>
    <p v-else-if="mode === 'toLines' && !result.error && raw.trim()" role="status">
      {{ zh ? '空数组，没有记录。' : 'Empty array. No records to export.' }}
    </p>
  </c-card>
  <WorkbenchOutput
    :value="result.value" :error="result.error" :filename="mode === 'toLines' ? 'records.jsonl' : 'minified.json'"
    :label="mode === 'toLines' ? 'JSONL' : (zh ? '压缩后的 JSON' : 'Minified JSON')"
  />
</template>

<style scoped>
select { min-height: 40px; padding-inline: 10px; border: 1px solid var(--sf-line); border-radius: 8px; background: var(--sf-panel); color: inherit; font: inherit; }
select:focus-visible { outline: 2px solid var(--sf-accent); outline-offset: 3px; }
option { background: Canvas; color: CanvasText; }
</style>
