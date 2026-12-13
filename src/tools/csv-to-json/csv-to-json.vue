<script setup lang="ts">
import WorkbenchOutput from '../workbench-output.vue';
import LocalDataFile from '../json-viewer/LocalDataFile.vue';
import { CsvIssue, cellValue, csvToJson, detectDelimiter } from './csv-to-json.service';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const raw = ref('');
const separator = ref(',');
const header = ref(true);
const lines = ref(false);
const infer = ref(false);
const emptyAsNull = ref(false);
const ambiguous = ref(false);
watch([raw, separator], () => {
  ambiguous.value = false;
}, { flush: 'sync' });

function detect() {
  const found = detectDelimiter(raw.value);
  ambiguous.value = !found;
  if (found) {
    separator.value = found;
  }
}

function load(text: string, name: string) {
  raw.value = text;
  separator.value = detectDelimiter(text) || (/\.tsv$/i.test(name) ? '\t' : ',');
}

const tab = '\t';

function example() {
  separator.value = ',';
  header.value = true;
  raw.value = 'id,station,notes\n001,Tokyo,"start, 08:00"\n002,京都,"say ""hello"""';
}

const result = computed(() => {
  if (!raw.value) {
    return { value: '', error: '', count: 0 };
  }
  try {
    const parsed = csvToJson(raw.value, separator.value, header.value);
    const rows = !infer.value && !emptyAsNull.value
      ? parsed
      : parsed.map(row =>
        Object.fromEntries(Object.entries(row).map(([key, value]) => [key, cellValue(value, infer.value, emptyAsNull.value)])),
      );
    return { value: lines.value ? rows.map(row => JSON.stringify(row)).join('\n') : JSON.stringify(rows, null, 2), error: '', count: rows.length };
  }
  catch (error) {
    const messages: Record<string, string> = {
      quote: zh.value ? '请检查引号是否配对。字段内的双引号需要写成两个双引号。' : 'Check the quotes. Escape a double quote inside a field by doubling it.',
      header: zh.value ? '首行包含空白或重复列名。请修改列名或关闭首行标题。' : 'Column names must be distinct and nonempty. Edit the header or disable it.',
      columns: zh.value ? '每行的列数必须相同，请检查分隔符。' : 'Rows have different lengths. Check the delimiter.',
      size: zh.value ? '内容过大，请分成更小的表格后再试。' : 'Please split this table into smaller batches.',
    };
    if (error instanceof CsvIssue) {
      const prefix = zh.value ? `第 ${error.record} 条记录：` : `Record ${error.record}: `;
      return { value: '', count: 0, error: prefix + messages[error.message] };
    }
    return { value: '', count: 0, error: messages.size };
  }
});
</script>

<template>
  <c-card style="min-width: 0; box-sizing: border-box">
    <c-input-text
      v-model:value="raw" :label="zh ? '表格数据' : 'Delimited data'"
      :placeholder="zh ? '粘贴 CSV 或 TSV 数据…' : 'Paste CSV or TSV data…'"
      test-id="csv-input" raw-text monospace multiline rows="10"
    />
    <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
      <label class="flex items-center gap-2">
        {{ zh ? '分隔符' : 'Delimiter' }}
        <select v-model="separator" class="separator" data-test-id="csv-separator">
          <option value=",">{{ zh ? '逗号' : 'Comma' }} (,)</option>
          <option value=";">{{ zh ? '分号' : 'Semicolon' }} (;)</option>
          <option :value="tab">Tab</option>
          <option value="|">{{ zh ? '竖线' : 'Pipe' }} (|)</option>
        </select>
      </label>
      <c-button variant="text" @click="detect">
        {{ zh ? '识别分隔符' : 'Detect delimiter' }}
      </c-button>
      <label class="flex items-center gap-2">
        <input v-model="header" type="checkbox" data-test-id="csv-header">
        {{ zh ? '首行作为列名' : 'Header row' }}
      </label>
      <label class="flex items-center gap-2">
        <input v-model="lines" type="checkbox">
        {{ zh ? '每行一个对象 (JSONL)' : 'One object per line (JSONL)' }}
      </label>
      <label class="flex items-center gap-2">
        <input v-model="infer" type="checkbox">
        {{ zh ? '识别数字、布尔值和 null' : 'Infer numbers, booleans and null' }}
      </label>
      <label class="flex items-center gap-2">
        <input v-model="emptyAsNull" type="checkbox">
        {{ zh ? '空字段转为 null' : 'Empty fields as null' }}
      </label>
    </div>
    <p v-if="ambiguous" role="status">
      {{ zh ? '没有唯一匹配的分隔符，请手动选择。' : 'No single delimiter matched. Choose one manually.' }}
    </p>
    <p v-if="infer" class="text-sm">
      {{ zh ? '引号内的值也会识别；保留前导零、超长整数和格式化小数。' : 'Also checks quoted fields. Leading zeros, large IDs and formatted decimals stay as strings.' }}
    </p>
    <div class="mt-4 flex flex-wrap items-center justify-between gap-2">
      <LocalDataFile :value="raw" accept=".csv,.tsv,.txt,text/csv" @load="load" />
      <c-button @click="example">
        {{ zh ? '加载示例' : 'Load example' }}
      </c-button>
      <c-button variant="text" :aria-disabled="!raw" :tabindex="raw ? 0 : -1" :disabled="!raw" @click="raw = ''">
        {{ zh ? '清空' : 'Clear' }}
      </c-button>
    </div>
  </c-card>
  <WorkbenchOutput
    :value="result.value" :error="result.error" :filename="lines ? 'records.jsonl' : 'records.json'"
    :label="result.value ? (`${lines ? 'JSONL' : 'JSON'} · ${result.count}${zh ? ' 条记录' : ' records'}`) : 'JSON'"
  />
</template>

<style scoped>
.separator {
  border: 1px solid #988eae80;
  border-radius: .55rem;
  font: inherit;
  padding: .45rem .7rem;
  background: transparent;
  color: inherit;
}
input:focus-visible, .separator:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
.separator option { background-color: Canvas; color: CanvasText; }
</style>
