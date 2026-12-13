<script setup lang="ts">
import type { FormatOptionsWithLanguage } from 'sql-formatter';
import { formatQuery } from './sql-prettify.service';
import TextareaCopyable from '@/components/TextareaCopyable.vue';
import { useStyleStore } from '@/stores/style.store';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const inputElement = ref<HTMLElement>();
const styleStore = useStyleStore();
const config = reactive<FormatOptionsWithLanguage>({
  keywordCase: 'upper',
  useTabs: false,
  language: 'sql',
  indentStyle: 'standard',
  tabulateAlias: true,
});

const rawSQL = ref('select field1,field2,field3 from my_table where my_condition;');
const result = computed(() => formatQuery(rawSQL.value, config));
const message = computed(() => {
  const location = result.value.location;
  if (zh.value) {
    return `无法格式化 SQL${location ? `（第 ${location.line} 行，第 ${location.column} 列）` : ''}。请检查输入内容和 SQL 方言。`;
  }
  return `Cannot format SQL${location ? ` at line ${location.line}, column ${location.column}` : ''}. Check your query and dialect.`;
});
</script>

<template>
  <div style="flex: 0 0 100%">
    <div style="max-width: 600px" :class="{ 'flex-col': styleStore.isSmallScreen }" mx-auto mb-5 flex gap-2>
      <c-select
        v-model:value="config.language"
        flex-1
        :label="zh ? 'SQL 方言' : 'Dialect'"
        :options="[
          { label: 'GCP BigQuery', value: 'bigquery' },
          { label: 'IBM DB2', value: 'db2' },
          { label: 'Apache Hive', value: 'hive' },
          { label: 'MariaDB', value: 'mariadb' },
          { label: 'MySQL', value: 'mysql' },
          { label: 'Couchbase N1QL', value: 'n1ql' },
          { label: 'Oracle PL/SQL', value: 'plsql' },
          { label: 'PostgreSQL', value: 'postgresql' },
          { label: 'Amazon Redshift', value: 'redshift' },
          { label: 'Spark', value: 'spark' },
          { label: 'Standard SQL', value: 'sql' },
          { label: 'sqlite', value: 'sqlite' },
          { label: 'SQL Server Transact-SQL', value: 'tsql' },
        ]"
      />
      <c-select
        v-model:value="config.keywordCase" :label="zh ? '关键字大小写' : 'Keyword case'"
        flex-1
        :options="[
          { label: 'UPPERCASE', value: 'upper' },
          { label: 'lowercase', value: 'lower' },
          { label: zh ? '保留原样' : 'Preserve', value: 'preserve' },
        ]"
      />
      <c-select
        v-model:value="config.indentStyle" :label="zh ? '缩进方式' : 'Indent style'"
        flex-1
        :options="[
          { label: zh ? '标准' : 'Standard', value: 'standard' },
          { label: zh ? '左对齐' : 'Tabular left', value: 'tabularLeft' },
          { label: zh ? '右对齐' : 'Tabular right', value: 'tabularRight' },
        ]"
      />
    </div>
  </div>

  <c-input-text
    ref="inputElement" v-model:value="rawSQL" test-id="sql-input"
    :label="zh ? 'SQL 查询' : 'Your SQL query'"
    :placeholder="zh ? '在此粘贴 SQL…' : 'Paste your SQL query…'"
    rows="20" multiline raw-text monospace
  />
  <div v-if="result.error" role="alert" mt-3>
    <c-alert>{{ message }}</c-alert>
  </div>
  <n-form-item v-else-if="result.output" :label="zh ? '格式化结果' : 'Formatted SQL'" mt-3>
    <TextareaCopyable :value="result.output" language="sql" :follow-height-of="inputElement" />
  </n-form-item>
</template>
