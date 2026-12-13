<script setup lang="ts">
import InputCopyable from '../../components/InputCopyable.vue';
import { convertCases } from './case-converter.service';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const input = ref('lorem ipsum dolor sit amet');
const formats = computed(() => convertCases(input.value));
</script>

<template>
  <c-card>
    <c-input-text
      v-model:value="input"
      :label="zh ? '原文' : 'Your string'"
      :placeholder="zh ? '输入需要转换的文本…' : 'Enter text…'"
      raw-text test-id="case-input"
    />

    <div my-16px divider />

    <InputCopyable
      v-for="(value, key) in formats"
      :key="key"
      :value="value"
      :label="key"
      :test-id="`case-${key}`"

      label-position="left" label-width="110px" label-align="right"
      raw-text readonly mb-1
    />
  </c-card>
</template>
