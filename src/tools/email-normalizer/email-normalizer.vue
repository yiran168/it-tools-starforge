<script setup lang="ts">
import WorkbenchOutput from '../workbench-output.vue';
import { normalizeList } from './email-normalizer.service';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const emails = ref('');
const unique = ref(false);
const parsedOnly = ref(false);
const result = computed(() => normalizeList(emails.value, unique.value, parsedOnly.value, zh.value));
</script>

<template>
  <c-card>
    <c-input-text
      v-model:value="emails" :label="zh ? '每行一个邮箱' : 'Raw emails to normalize (one per line)'"
      rows="6" autocomplete="off" autocorrect="off" autocapitalize="off"
      spellcheck="false" multiline raw-text autofocus monospace test-id="email-input"
    />
    <div class="my-4 flex flex-wrap gap-4">
      <label><input v-model="unique" type="checkbox"> {{ zh ? '规范化后去重' : 'Remove normalized duplicates' }}</label>
      <label><input v-model="parsedOnly" type="checkbox"> {{ zh ? '排除无法解析的行' : 'Skip unparsed lines' }}</label>
    </div>
    <p role="status">
      {{ zh ? '不同地址' : 'Distinct' }}: {{ result.distinct }} ·
      {{ zh ? '重复' : 'Duplicates' }}: {{ result.duplicates }} ·
      {{ zh ? '无法解析' : 'Unparsed' }}: {{ result.errors.length }}
    </p>
    <p v-if="result.errors.length">
      {{ zh ? '请检查行号' : 'Check lines' }}: {{ result.errors.slice(0, 10).join(', ') }}{{ result.errors.length > 10 ? '…' : '' }}
    </p>
    <c-button :disabled="!emails" @click="emails = ''">
      {{ zh ? '清空' : 'Clear emails' }}
    </c-button>
  </c-card>
  <WorkbenchOutput :value="result.output" :label="zh ? '规范化结果' : 'Normalized emails'" filename="emails.txt" />
</template>
