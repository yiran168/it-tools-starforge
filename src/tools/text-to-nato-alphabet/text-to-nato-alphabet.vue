<script setup lang="ts">
import { textToNatoAlphabet } from './text-to-nato-alphabet.service';
import { useCopy } from '@/composable/copy';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const input = ref('');
const spellDigits = ref(false);
const natoText = computed(() => textToNatoAlphabet({ text: input.value, spellDigits: spellDigits.value }));
const { copy } = useCopy({ source: natoText });
</script>

<template>
  <div>
    <c-input-text
      v-model:value="input"
      :label="zh ? '要拼读的文本' : 'Text to spell out'"
      :placeholder="zh ? '例如 AB-123' : 'Example: AB-123'"
      test-id="nato-input" raw-text clearable mb-3
    />
    <n-checkbox v-model:checked="spellDigits">
      {{ zh ? '用英文单词拼读数字' : 'Spell out digits in English' }}
    </n-checkbox>
    <div v-if="natoText" mt-4>
      <c-input-text :label="zh ? '北约音标字母表拼读' : 'NATO phonetic spelling'" :value="natoText" raw-text multiline readonly test-id="nato-output" />
      <div mt-3 flex justify-center>
        <c-button @click="copy()">
          {{ zh ? '复制结果' : 'Copy NATO string' }}
        </c-button>
      </div>
    </div>
  </div>
</template>
