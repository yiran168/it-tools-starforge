<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core';
import InputCopyable from '../../components/InputCopyable.vue';
import type { QueryRow } from './query-preview';
import { extraQueryRow, previewUrl, queryRows } from './query-preview';
import { isNotThrowing } from '@/utils/boolean';
import { withDefaultOnError } from '@/utils/defaults';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const narrow = useMediaQuery('(max-width: 600px)');
const urlToParse = ref('https://me:pwd@it-tools.tech:3000/url-parser?key1=value&key2=value2#the-hash');
const urlParsed = computed(() => withDefaultOnError(() => new URL(urlToParse.value), undefined));
const urlValidationRules = [
  {
    validator: (value: string) => isNotThrowing(() => new URL(value)),
    message: '{0}',
    getErrorMessage: () => zh.value ? '请输入完整的网址，例如 https://example.com' : 'Enter a full URL, such as https://example.com',
  },
];
const properties = [
  ['protocol', 'Protocol', '协议'],
  ['username', 'Username', '用户名'],
  ['password', 'Password', '密码'],
  ['hostname', 'Hostname', '主机名'],
  ['port', 'Port', '端口'],
  ['pathname', 'Path', '路径'],
  ['search', 'Params', '查询参数'],
  ['hash', 'Fragment', '片段'],
  ['origin', 'Origin', '源'],
] as const;

const rows = ref<QueryRow[]>([]);
const includeCredentials = ref(false);
const includeFragment = ref(true);
const newName = ref('');
const newValue = ref('');
const firstRow = ref(0);
const pageSize = 25;
const visibleRows = computed(() => rows.value.slice(firstRow.value, firstRow.value + pageSize));
const editable = computed(() => urlParsed.value && ['https:', 'http:'].includes(urlParsed.value.protocol));
const trackerCount = computed(() => rows.value.filter(row => row.keep && row.tracking).length);
const preview = computed(() => urlParsed.value
  ? previewUrl(urlParsed.value, rows.value, { credentials: includeCredentials.value, fragment: includeFragment.value })
  : '');

function reset() {
  rows.value = urlParsed.value ? queryRows(urlParsed.value) : [];
  includeCredentials.value = false;
  includeFragment.value = true;
  newName.value = '';
  newValue.value = '';
  firstRow.value = 0;
}

function excludeTrackers() {
  for (const row of rows.value) {
    if (row.tracking) {
      row.keep = false;
    }
  }
}

function appendPair() {
  if (!newName.value) {
    return;
  }
  rows.value.push(extraQueryRow(newName.value, newValue.value));
  firstRow.value = Math.floor((rows.value.length - 1) / pageSize) * pageSize;
  newName.value = '';
  newValue.value = '';
}

watch(urlParsed, reset, { immediate: true });
</script>

<template>
  <c-card>
    <c-input-text
      v-model:value="urlToParse"
      :label="zh ? '要解析的网址' : 'URL to parse'"
      :placeholder="zh ? '粘贴完整网址' : 'Paste a URL'"
      raw-text clearable test-id="url-source"
      :validation-rules="urlValidationRules"
    />
    <div v-if="editable && urlParsed" class="url-preview">
      <InputCopyable :label="zh ? '编辑后的网址' : 'Edited URL'" :value="preview" readonly raw-text test-id="url-preview" />
      <div class="url-actions">
        <label v-if="urlParsed.username || urlParsed.password">
          <input v-model="includeCredentials" type="checkbox">
          {{ zh ? '保留用户名与密码' : 'Include username and password' }}
        </label>
        <label v-if="urlParsed.hash">
          <input v-model="includeFragment" type="checkbox">
          {{ zh ? '保留片段（#）' : 'Keep fragment (#)' }}
        </label>
        <c-button v-if="trackerCount" size="small" data-test-id="url-remove-tracking" @click="excludeTrackers">
          {{ zh ? '移除跟踪参数' : 'Exclude trackers' }} ({{ trackerCount }})
        </c-button>
        <c-button size="small" data-test-id="url-reset" @click="reset">
          {{ zh ? '重置编辑' : 'Reset edits' }}
        </c-button>
      </div>
      <small>{{ zh ? '只更改预览，不访问网址。修改参数可能使签名链接失效。' : 'Preview only. No requests are sent. Editing query parameters can invalidate signed links.' }}</small>
    </div>
    <n-divider />
    <InputCopyable
      v-for="[key, title, translation] in properties"
      :key="key"
      :label="zh ? translation : title"
      :value="urlParsed?.[key] ?? ''"
      readonly raw-text
      :label-position="narrow ? 'top' : 'left'"
      :label-width="narrow ? 'auto' : '104px'"
      mb-2
      placeholder=" "
    />
  </c-card>

  <c-card v-if="editable || rows.length" :title="zh ? '查询参数' : 'Query parameters'">
    <p v-if="editable && rows.length" class="url-tip">
      {{ zh ? '取消勾选即可从预览中移除某一项，重复参数可分别保留。' : 'Uncheck any entry to remove it from the preview, including individual duplicates.' }}
    </p>
    <div
      v-for="(row, index) in visibleRows"
      :key="firstRow + index"
      class="url-parameter"
    >
      <label v-if="editable">
        <input v-model="row.keep" type="checkbox" :aria-label="zh ? `保留第 ${firstRow + index + 1} 项` : `Keep entry ${firstRow + index + 1}`">
        {{ firstRow + index + 1 }}
      </label>
      <span v-else>{{ firstRow + index + 1 }}</span>
      <InputCopyable :value="row.name" :label="zh ? '参数名' : 'Parameter name'" raw-text readonly placeholder=" " />
      <InputCopyable :value="row.value" :label="zh ? '参数值' : 'Parameter value'" raw-text readonly placeholder=" " />
    </div>
    <div v-if="rows.length > pageSize" class="url-actions">
      <c-button size="small" :disabled="!firstRow" @click="firstRow -= pageSize">
        {{ zh ? '上一页' : 'Previous' }}
      </c-button>
      <span role="status">{{ firstRow + 1 }}–{{ firstRow + visibleRows.length }} / {{ rows.length }}</span>
      <c-button size="small" :disabled="firstRow + pageSize >= rows.length" @click="firstRow += pageSize">
        {{ zh ? '下一页' : 'Next' }}
      </c-button>
    </div>
    <div v-if="editable" class="url-add">
      <c-input-text v-model:value="newName" :label="zh ? '新参数名' : 'New name'" placeholder="lang" test-id="url-new-name" raw-text />
      <c-input-text v-model:value="newValue" :label="zh ? '新参数值' : 'New value'" placeholder="zh" test-id="url-new-value" raw-text />
      <c-button :disabled="!newName" data-test-id="url-add" @click="appendPair">
        {{ zh ? '添加参数' : 'Add entry' }}
      </c-button>
    </div>
    <InputCopyable v-if="editable" class="mt-4" :label="zh ? '编辑结果' : 'Edited link'" :value="preview" readonly raw-text />
  </c-card>
</template>

<style scoped>
.url-preview {
  background: var(--sf-bg);
  border-inline-start: 3px solid var(--sf-accent);
  border-radius: .6rem;
  padding: .85rem;
  margin-top: 1rem;
  color: var(--sf-text);
}
.url-actions,
.url-actions label,
.url-parameter label {
  display: flex;
  align-items: center;
  gap: .45rem;
  flex-wrap: wrap;
}
.url-actions { margin: .6rem 0; gap: .8rem; }
.url-actions label, .url-parameter label { cursor: pointer; min-height: 2rem; }
input[type="checkbox"] { accent-color: var(--sf-accent); }
.url-tip { margin: 0 0 .75rem; }
.url-parameter, .url-add {
  display: grid;
  grid-template-columns: minmax(3rem, auto) repeat(2, minmax(0, 1fr));
  gap: .75rem;
  align-items: end;
  margin-bottom: .65rem;
}
.url-add {
  grid-template-columns: repeat(2, minmax(0, 1fr)) auto;
  margin-top: 1rem;
  border-top: 1px solid var(--sf-line);
  padding-top: .85rem;
}
@media (max-width: 580px) {
  .url-parameter { grid-template-columns: auto minmax(0, 1fr); gap: .3rem .55rem; }
  .url-parameter > :last-child { grid-column: 2; }
  .url-add { grid-template-columns: minmax(0, 1fr); }
}
</style>
