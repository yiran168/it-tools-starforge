<script setup lang="ts">
import { hasUnchangedText, useObfuscateString } from './string-obfuscator.model';
import { useCopy } from '@/composable/copy';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const str = ref('Lorem ipsum dolor sit amet');
const keepFirst = ref<number | null>(4);
const keepLast = ref<number | null>(4);
const keepSpace = ref(true);
const perLine = ref(false);
const obfuscatedString = useObfuscateString(str, { keepFirst, keepLast, keepSpace, perLine });
const { copy } = useCopy({ source: obfuscatedString });
const visibleLines = computed(() => hasUnchangedText(str.value, obfuscatedString.value, perLine.value));
</script>

<template>
  <div>
    <c-input-text
      v-model:value="str" raw-text :placeholder="zh ? '输入需要遮盖的文本' : 'Enter text to mask'"
      :label="zh ? '原文' : 'Text to mask'" clearable multiline test-id="mask-input"
    />
    <div class="counts" mt-4>
      <label>
        {{ zh ? '保留开头字符数' : 'Keep first' }}
        <n-input-number v-model:value="keepFirst" :min="0" :precision="0" placeholder="0" />
      </label>
      <label>
        {{ zh ? '保留结尾字符数' : 'Keep last' }}
        <n-input-number v-model:value="keepLast" :min="0" :precision="0" placeholder="0" />
      </label>
    </div>
    <div mt-4 flex flex-wrap gap-4>
      <n-checkbox v-model:checked="keepSpace">
        {{ zh ? '保留空格' : 'Keep spaces' }}
      </n-checkbox>
      <n-checkbox v-model:checked="perLine">
        {{ zh ? '分别遮盖每一行' : 'Mask each line separately' }}
      </n-checkbox>
    </div>
    <p v-if="visibleLines" role="status">
      {{ zh ? '至少有一行没有变化。复制前请检查保留的字符数。' : 'At least one line is unchanged. Check the visible character counts before copying.' }}
    </p>
    <c-input-text
      :value="obfuscatedString" :label="zh ? '遮盖结果' : 'Masked text'"
      raw-text readonly multiline mt-4 placeholder="****" test-id="mask-output"
    />
    <div mt-3 flex justify-center>
      <c-button :disabled="!obfuscatedString" @click="copy()">
        {{ zh ? '复制遮盖结果' : 'Copy masked text' }}
      </c-button>
    </div>
  </div>
</template>

<style scoped>
.counts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr));
  gap: 1rem;
}
</style>
