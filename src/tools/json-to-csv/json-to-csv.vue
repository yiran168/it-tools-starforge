<script setup lang="ts">
import WorkbenchOutput from '../workbench-output.vue';
import { JsonLineError } from '../json-minify/json-lines';
import { JsonDataError } from '../json-viewer/json-data';
import { PointerError } from '../json-viewer/json.models';
import { displayKey } from '../json-viewer/json-navigation';
import LocalDataFile from '../json-viewer/LocalDataFile.vue';
import { convertArrayToCsv, readRecords } from './json-to-csv.service';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const input = ref('');
const tab = '\t';
const separator = ref(',');
const header = ref(true);
const crlf = ref(false);
const lines = ref(false);
const pointer = ref('');
const guard = ref(false);
const omitted = ref(new Set<string>());
const page = ref(0);
const perPage = 12;

function load(text: string, name: string) {
  input.value = text;
  pointer.value = '';
  lines.value = /\.(?:ndjson|jsonl)$/i.test(name);
}

function explain(error: unknown) {
  if (error instanceof JsonLineError) {
    return zh.value ? `第 ${error.line} 行不是标准 JSON。` : `Invalid JSON on line ${error.line}.`;
  }
  if (error instanceof PointerError) {
    return zh.value ? '请检查 JSON 指针。目标必须是对象数组。' : 'Check the JSON Pointer. Select an array of objects.';
  }
  if (error instanceof JsonDataError) {
    return zh.value ? '大整数请使用标准 JSON，非有限数字请加引号。' : 'Use strict JSON for large integers and quote non-finite numbers.';
  }
  if (error instanceof RangeError) {
    return zh.value ? '请分批转换，最多 100 万字符、10 万个单元格。' : 'Use smaller batches: up to 1,000,000 characters and 100,000 cells.';
  }
  return zh.value ? '请输入由对象组成的 JSON 数组，列名不能为空。' : 'Enter a JSON array of objects with nonempty column names.';
}

const source = computed(() => {
  if (!input.value.trim()) {
    return { array: [], headers: [], error: '' };
  }
  try {
    const data = readRecords(input.value, { lines: lines.value, pointer: pointer.value });
    const message = zh.value ? '数组中至少需要一个对象。' : 'Add at least one object to the array.';
    return { ...data, error: data.array.length ? '' : message };
  }
  catch (error) {
    return { array: [], headers: [], error: explain(error) };
  }
});

watch([input, lines, pointer], () => {
  page.value = 0;
  omitted.value.clear();
}, { flush: 'sync' });

const selected = computed(() => source.value.headers.filter(key => !omitted.value.has(key)));
const fields = computed(() => source.value.headers.slice(page.value * perPage, (page.value + 1) * perPage));
const pageCount = computed(() => Math.ceil(source.value.headers.length / perPage));

function toggle(key: string) {
  if (omitted.value.has(key)) {
    omitted.value.delete(key);
  }
  else {
    omitted.value.add(key);
  }
}

const result = computed(() => {
  const { array, error } = source.value;
  if (!array.length) {
    return { value: '', error };
  }
  if (!selected.value.length && source.value.headers.length) {
    return { value: '', error: zh.value ? '请至少选择一列。' : 'Select at least one column.' };
  }
  try {
    const value = convertArrayToCsv({
      array,
      columns: selected.value,
      separator: separator.value,
      header: header.value,
      crlf: crlf.value,
      guard: guard.value,
    });
    return { value, error: '' };
  }
  catch (error) {
    return { value: '', error: explain(error) };
  }
});
</script>

<template>
  <c-card style="min-width: 0; box-sizing: border-box">
    <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
      <LocalDataFile accept=".json,.json5,.jsonl,.ndjson,.txt" :value="input" @load="load" />
      <label><input v-model="lines" type="checkbox"> {{ zh ? '按行读取 JSON（JSONL）' : 'Read JSON Lines (JSONL)' }}</label>
    </div>
    <c-input-text
      v-model:value="input" :label="lines ? 'JSONL' : zh ? 'JSON 数组' : 'JSON array'"
      :placeholder="lines ? '{&quot;id&quot;:&quot;001&quot;}' : '[{&quot;id&quot;:&quot;001&quot;,&quot;name&quot;:&quot;京都&quot;}]'"
      test-id="input" raw-text monospace multiline rows="10"
    />
    <c-input-text
      v-if="!lines" v-model:value="pointer" class="mt-3"
      :label="zh ? '提取数组的 JSON 指针（可选）' : 'JSON Pointer to array (optional)'"
      :placeholder="zh ? '/data/items，留空读取顶层数组' : '/data/items or blank for a top-level array'" raw-text monospace clearable
    />
    <div class="mt-4 flex flex-wrap items-center gap-3">
      <label>
        {{ zh ? '分隔符' : 'Delimiter' }}
        <select v-model="separator">
          <option value=",">{{ zh ? '逗号' : 'Comma' }} (,)</option>
          <option value=";">{{ zh ? '分号' : 'Semicolon' }} (;)</option>
          <option :value="tab">Tab</option>
          <option value="|">{{ zh ? '竖线' : 'Pipe' }} (|)</option>
        </select>
      </label>
      <label><input v-model="header" type="checkbox"> {{ zh ? '包含列名' : 'Include header' }}</label>
      <label><input v-model="crlf" type="checkbox"> CRLF</label>
      <label><input v-model="guard" type="checkbox"> {{ zh ? '给疑似公式的文本加单引号' : 'Prefix formula-like text with an apostrophe' }}</label>
    </div>
    <details v-if="source.headers.length" class="columns">
      <summary>
        {{ zh ? '选择导出列' : 'Choose columns' }} · {{ selected.length }} / {{ source.headers.length }}
      </summary>
      <div class="column-grid">
        <label v-for="key in fields" :key="key">
          <input type="checkbox" :checked="!omitted.has(key)" @change="toggle(key)">
          <span :title="key">{{ displayKey(key) }}</span>
        </label>
      </div>
      <div class="mt-2 flex flex-wrap items-center gap-2">
        <c-button @click="omitted.clear()">
          {{ zh ? '全选' : 'Select all' }}
        </c-button>
        <c-button @click="omitted = new Set(source.headers)">
          {{ zh ? '全不选' : 'Select none' }}
        </c-button>
        <template v-if="pageCount > 1">
          <button type="button" :disabled="page === 0" :aria-label="zh ? '上一组列' : 'Previous columns'" @click="page--">
            ←
          </button>
          <span>{{ page + 1 }} / {{ pageCount }}</span>
          <button type="button" :disabled="page >= pageCount - 1" :aria-label="zh ? '下一组列' : 'Next columns'" @click="page++">
            →
          </button>
        </template>
      </div>
    </details>
    <p class="mb-0 text-sm">
      {{ zh ? '嵌套值会保留为 JSON 文本。导入电子表格时，请按纯文本导入，避免将数据识别为公式。' : 'Nested values are kept as JSON text. Import as plain text in spreadsheets to avoid interpreting values as formulas.' }}
    </p>
  </c-card>
  <WorkbenchOutput :value="result.value" :error="result.error" :label="separator === tab ? 'TSV' : 'CSV'" :filename="separator === tab ? 'records.tsv' : 'records.csv'" />
</template>

<style scoped>
select, .columns button { min-height: 38px; padding-inline: 10px; background: var(--sf-panel); color: inherit; border: 1px solid var(--sf-line); border-radius: 8px; font: inherit; }
option { color: CanvasText; background: Canvas; }
.columns { margin-top: 16px; border-top: 1px solid var(--sf-line); padding-top: 9px; }
.columns summary { cursor: pointer; font-weight: 600; padding-block: 8px; }
.column-grid { display: grid; gap: 4px 12px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr)); }
.column-grid label { display: flex; min-height: 36px; gap: 8px; align-items: center; min-width: 0; }
.column-grid span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: monospace; }
:where(select, summary, input, button):focus-visible { outline: 2px solid var(--sf-accent); outline-offset: 3px; }
</style>
