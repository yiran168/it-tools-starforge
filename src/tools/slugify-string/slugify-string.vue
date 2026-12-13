<script setup lang="ts">
import { makeSlug } from './slugify-string.service';
import { useCopy } from '@/composable/copy';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const input = ref('');
const unicode = ref(false);
const underscore = ref(false);
const slug = computed(() => makeSlug(input.value, { unicode: unicode.value, underscore: underscore.value }));
const { copy } = useCopy({ source: slug });
</script>

<template>
  <div>
    <c-input-text v-model:value="input" :placeholder="zh ? '例如：我的文章 2026' : 'Example: My file path'" :label="zh ? '原文' : 'Text to slugify'" raw-text autofocus multiline mb-3 test-id="slug-input" />
    <div mb-4 flex flex-wrap gap-3>
      <n-checkbox v-model:checked="unicode">
        {{ zh ? '保留中文等 Unicode 字符' : 'Keep Unicode letters' }}
      </n-checkbox>
      <n-checkbox v-model:checked="underscore">
        {{ zh ? '用下划线分隔' : 'Use underscores' }}
      </n-checkbox>
    </div>
    <p v-if="input.trim() && !slug" role="status">
      {{ !unicode ? (zh ? '没有可用结果，请尝试保留 Unicode 字符。' : 'No slug. Try keeping Unicode letters.') : (zh ? '请输入字母、汉字或数字。' : 'Enter letters or numbers.') }}
    </p>
    <c-input-text :value="slug" multiline readonly raw-text :placeholder="zh ? '此处显示生成的短链接片段' : 'Your slug will appear here'" :label="zh ? '网址片段' : 'Your slug'" mb-5 test-id="slug-output" />
    <div flex justify-center>
      <c-button :disabled="!slug" @click="copy()">
        {{ zh ? '复制网址片段' : 'Copy slug' }}
      </c-button>
    </div>
  </div>
</template>
