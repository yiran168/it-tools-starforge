<script setup lang="ts">
import { abbreviateWords, generateNumeronym } from './numeronym-generator.service';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const word = ref('');
const perWord = ref(false);
const numeronym = computed(() => perWord.value ? abbreviateWords(word.value) : generateNumeronym(word.value));
</script>

<template>
  <div flex flex-col items-center gap-4>
    <c-input-text v-model:value="word" :label="zh ? '原文' : 'Original text'" :placeholder="zh ? '例如 internationalization' : 'Enter a word, e.g. internationalization'" raw-text clearable test-id="word-input" />
    <n-checkbox v-model:checked="perWord">
      {{ zh ? '逐词缩写，保留标点' : 'Abbreviate each word and keep punctuation' }}
    </n-checkbox>
    <icon-mdi-arrow-down aria-hidden="true" text-30px />
    <input-copyable :value="numeronym" :label="zh ? '数字缩写' : 'Numeronym'" raw-text readonly :placeholder="zh ? '例如 i18n' : 'Example: i18n'" test-id="numeronym" />
  </div>
</template>
