<script setup lang="ts">
import LocalDataFile from '../json-viewer/LocalDataFile.vue';
import WorkbenchOutput from '../workbench-output.vue';
import { jsonToTypescript } from './json-to-typescript.service';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const raw = ref('');
const name = ref('Root');
const immutable = ref(false);
const literals = ref(false);
const itemType = ref(false);
const sample = JSON.stringify([
  { id: 1, label: 'Tokyo', tags: ['express'], open: true },
  { id: 2, label: 'Kyoto', tags: [], note: null },
], null, 2);

const result = computed(() => {
  if (!raw.value.trim()) {
    return { value: '', error: '' };
  }
  try {
    const value = jsonToTypescript(raw.value, { name: name.value, readonly: immutable.value, literals: literals.value, itemType: itemType.value });
    return { value, error: '' };
  }
  catch (error) {
    if (error instanceof Error && error.message === 'name') {
      return { value: '', error: zh.value ? '请使用大写字母、_ 或 $ 开头的类型名（最多 80 个英文字母、数字、_、$），并避免使用 Array、Object 等内置类型名。' : 'Use up to 80 letters, digits, _ or $, starting with A–Z, _ or $. Avoid built-in names such as Array and Object.' };
    }
    if (error instanceof Error && error.message === 'items') {
      return { value: '', error: zh.value ? '要推断单条记录，请提供非空数组或关闭该选项。' : 'For an item type, use a nonempty array or disable this option.' };
    }
    const issue = error instanceof SyntaxError
      ? (zh.value ? 'JSON 格式无效，请检查双引号、逗号和括号。' : 'Invalid JSON. Check double quotes, commas and brackets.')
      : (zh.value ? '请缩小示例，最多 20 万字符、36 层嵌套。' : 'Use a smaller sample: up to 200,000 characters and 36 levels.');
    return { value: '', error: issue };
  }
});
</script>

<template>
  <c-card style="min-width: 0; box-sizing: border-box">
    <c-input-text
      v-model:value="raw" :label="zh ? 'JSON 示例数据' : 'JSON sample'"
      :placeholder="zh ? '粘贴对象、数组或任意 JSON 数据…' : 'Paste an object, an array or any JSON value…'"
      test-id="typescript-input" multiline raw-text monospace rows="12"
    />
    <div class="mt-4 flex flex-wrap items-center justify-between gap-2">
      <LocalDataFile :value="raw" :limit="200000" accept=".json,.txt,application/json" @load="raw = $event" />
      <c-button @click="raw = sample">
        {{ zh ? '加载示例' : 'Load example' }}
      </c-button>
      <c-button variant="text" :aria-disabled="!raw" :tabindex="raw ? 0 : -1" :disabled="!raw" @click="raw = ''">
        {{ zh ? '清空' : 'Clear' }}
      </c-button>
    </div>
    <div class="mt-4 flex flex-wrap items-center gap-3">
      <c-input-text
        v-model:value="name" :label="zh ? '类型名称' : 'Type name'" placeholder="Root"
        style="flex: 1 1 135px; max-width: 230px; min-width: 0" raw-text monospace test-id="type-name"
      />
      <label><input v-model="itemType" type="checkbox"> {{ zh ? '推断数组元素类型' : 'Infer array item type' }}</label>
      <label><input v-model="immutable" type="checkbox"> {{ zh ? '深度只读' : 'Deep readonly' }}</label>
      <label><input v-model="literals" type="checkbox"> {{ zh ? '保留字符串字面量' : 'Use string literals' }}</label>
    </div>
    <p v-if="literals" class="text-sm">
      {{ zh ? '短字符串的原文会进入生成的代码；每个字段超过 12 个不同值或含超过 80 字符的值则回退为 string。' : 'Short strings appear verbatim in generated code. More than 12 distinct values or a value over 80 characters falls back to string.' }}
    </p>
    <p class="mb-0 text-sm">
      {{ zh ? '在同一数组的部分对象中缺失的字段会标记为可选。' : 'Properties missing in some objects in the same array are marked optional.' }}
    </p>
  </c-card>
  <WorkbenchOutput :value="result.value" :error="result.error" label="TypeScript" filename="types.ts" />
</template>
