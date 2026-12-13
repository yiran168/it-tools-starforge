<script setup lang="ts">
import type { Ref } from 'vue';
import { ExactNumber, JsonDataError, parseJsonData } from '../json-viewer/json-data';
import LocalDataFile from '../json-viewer/LocalDataFile.vue';
import DiffsViewer from './diff-viewer/diff-viewer.vue';
import { useValidation } from '@/composable/validation';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const rawLeftJson = ref('');
const rawRightJson = ref('');

function useDocument(raw: Ref<string>) {
  const parsed = computed(() => {
    if (!raw.value.trim()) {
      return { value: undefined, error: '' };
    }
    try {
      if (raw.value.length > 1_000_000) {
        throw new RangeError('size');
      }
      const value = parseJsonData(raw.value, { preserveSpelling: false });
      // The on-screen diff builds a clickable node for each field. Limit DOM
      // expansion and guard recursive comparisons on extremely deep documents.
      let nodes = 0;
      function visit(item: unknown, depth: number) {
        if (++nodes > 10000 || depth > 100) {
          throw new RangeError('size');
        }
        if (item && typeof item === 'object' && !(item instanceof ExactNumber)) {
          for (const child of Object.values(item)) {
            visit(child, depth + 1);
          }
        }
      }
      visit(value, 0);
      return { value, error: '' };
    }
    catch (error) {
      if (error instanceof RangeError) {
        return { value: undefined, error: zh.value ? '请分批对比，每份最多 100 万字符、1 万节点、100 层嵌套。' : 'Split this input: 1 million characters, 10,000 nodes and 100 levels per document.' };
      }
      if (error instanceof JsonDataError) {
        return { value: undefined, error: zh.value ? '大整数请使用标准 JSON，非有限数字请加引号。' : 'Use strict JSON for large integers and quote non-finite numbers.' };
      }
      return { value: undefined, error: zh.value ? '请输入有效的 JSON 或 JSON5。' : 'Invalid JSON format' };
    }
  });
  const validation = useValidation({
    source: raw,
    watch: [locale],
    rules: computed(() => [{ validator: () => !parsed.value.error, message: parsed.value.error }]),
  });
  return { data: computed(() => parsed.value.value), validation };
}

const { data: leftJson, validation: leftValidation } = useDocument(rawLeftJson);
const { data: rightJson, validation: rightValidation } = useDocument(rawRightJson);

function swap() {
  [rawLeftJson.value, rawRightJson.value] = [rawRightJson.value, rawLeftJson.value];
}
</script>

<template>
  <div class="compare-inputs">
    <div class="compare-side">
      <LocalDataFile :value="rawLeftJson" :label="zh ? '打开原文件' : 'Open original'" accept=".json,.json5,.txt" @load="rawLeftJson = $event" />
      <c-input-text
        v-model:value="rawLeftJson"
        :validation="leftValidation"
        :label="zh ? '原始 JSON' : 'Your first JSON'"
        :placeholder="zh ? '粘贴原始 JSON…' : 'Paste your first JSON here...'"
        rows="13" multiline test-id="leftJson" raw-text monospace
      />
    </div>
    <div class="compare-side">
      <LocalDataFile :value="rawRightJson" :label="zh ? '打开新文件' : 'Open revision'" accept=".json,.json5,.txt" @load="rawRightJson = $event" />
      <c-input-text
        v-model:value="rawRightJson"
        :validation="rightValidation"
        :label="zh ? '新 JSON' : 'Your JSON to compare'"
        :placeholder="zh ? '粘贴要对比的 JSON…' : 'Paste your JSON to compare here...'"
        rows="13" multiline test-id="rightJson" raw-text monospace
      />
    </div>
    <c-button class="swap-documents" @click="swap">
      ⇄ {{ zh ? '交换两份内容' : 'Swap inputs' }}
    </c-button>
  </div>
  <DiffsViewer :left-json="leftJson" :right-json="rightJson" />
</template>

<style scoped>
.compare-inputs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.compare-side { min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; align-content: start; }
.swap-documents { grid-column: 1 / -1; justify-self: center; }
@media (max-width: 680px) { .compare-inputs { grid-template-columns: minmax(0, 1fr); } }
</style>
