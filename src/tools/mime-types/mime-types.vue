<script setup lang="ts">
import { types as extensionToMimeType, extensions as mimeTypeToExtension } from 'mime-types';

import { lookupMime } from './mime-types.service';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const query = ref('');
const page = ref(1);
const pageSize = 40;
const lookup = computed(() => lookupMime(query.value));
const filtered = computed(() => lookup.value.entries);
const preferred = computed(() => lookup.value.preferred);
const total = computed(() => Math.ceil(filtered.value.length / pageSize));
const visible = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize));
watch(query, () => {
  page.value = 1;
});

const mimeToExtensionsOptions = Object.keys(mimeTypeToExtension).map(label => ({ label, value: label }));
const selectedMimeType = ref<string>();

const extensionsFound = computed(() => (selectedMimeType.value ? mimeTypeToExtension[selectedMimeType.value] : []));

const extensionToMimeTypeOptions = Object.keys(extensionToMimeType).map((label) => {
  const extension = `.${label}`;

  return { label: extension, value: label };
});
const selectedExtension = ref<string>();

const mimeTypeFound = computed(() => (selectedExtension.value ? extensionToMimeType[selectedExtension.value] : ''));
</script>

<template>
  <c-card>
    <n-h2 style="margin-bottom: 0">
      {{ zh ? 'MIME 类型转扩展名' : 'MIME type to extension' }}
    </n-h2>
    <div style="opacity: 0.8">
      {{ zh ? '查询对应的所有扩展名' : 'Find all extensions associated with a MIME type' }}
    </div>
    <c-select
      v-model:value="selectedMimeType"
      searchable
      my-4
      :options="mimeToExtensionsOptions"
      :placeholder="zh ? '选择 MIME 类型，例如 application/pdf' : 'Select a MIME type, e.g. application/pdf'"
    />

    <div v-if="extensionsFound.length > 0">
      <n-tag round :bordered="false">
        {{ selectedMimeType }}
      </n-tag> {{ zh ? '对应的扩展名：' : 'extensions:' }}
      <div style="margin-top: 10px">
        <n-tag
          v-for="extension of extensionsFound"
          :key="extension"
          round
          :bordered="false"
          type="primary"
          style="margin-right: 10px"
        >
          .{{ extension }}
        </n-tag>
      </div>
    </div>
  </c-card>

  <c-card>
    <n-h2 style="margin-bottom: 0">
      {{ zh ? '文件扩展名转 MIME 类型' : 'File extension to MIME type' }}
    </n-h2>
    <div style="opacity: 0.8">
      {{ zh ? '查询对应的首选 MIME 类型' : 'Find the preferred MIME type for a file extension' }}
    </div>
    <c-select
      v-model:value="selectedExtension"
      searchable
      my-4
      :options="extensionToMimeTypeOptions"
      placeholder=".pdf, .png, .html…"
    />

    <div v-if="selectedExtension">
      <n-tag round :bordered="false">
        .{{ selectedExtension }}
      </n-tag> {{ zh ? '对应的 MIME 类型：' : 'MIME type:' }}
      <div style="margin-top: 10px">
        <n-tag round :bordered="false" type="primary" style="margin-right: 10px">
          {{ mimeTypeFound }}
        </n-tag>
      </div>
    </div>
  </c-card>

  <div style="min-width: 0">
    <c-input-text
      v-model:value="query" clearable raw-text test-id="mime-filter"
      :label="zh ? '筛选 MIME 表（按文件名、扩展名或 Content-Type）' : 'Filter table by filename, extension or Content-Type'"
      placeholder="report.pdf · .jpg · text/html; charset=utf-8"
    />
    <p role="status">
      {{ zh ? '匹配数量' : 'Matches' }}: {{ filtered.length }}
      <span v-if="preferred"> · {{ zh ? '首选类型' : 'Preferred type' }}: {{ preferred }}</span>
    </p>
    <div v-if="total > 1" class="my-3 flex flex-wrap items-center gap-3">
      <c-button :disabled="page === 1" @click="page--">
        {{ zh ? '上一页' : 'Previous' }}
      </c-button>
      {{ page }} / {{ total }}
      <c-button :disabled="page === total" @click="page++">
        {{ zh ? '下一页' : 'Next' }}
      </c-button>
    </div>
    <n-table v-if="filtered.length" style="table-layout: fixed; overflow-wrap: anywhere">
      <thead>
        <tr>
          <th>{{ zh ? 'MIME 类型' : 'MIME types' }}</th>
          <th>{{ zh ? '扩展名' : 'Extensions' }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="{ mimeType, extensions } of visible" :key="mimeType">
          <td>{{ mimeType }}</td>
          <td>
            <n-tag v-for="extension of extensions" :key="extension" round :bordered="false" style="margin-right: 10px">
              .{{ extension }}
            </n-tag>
          </td>
        </tr>
      </tbody>
    </n-table>
  </div>
</template>
