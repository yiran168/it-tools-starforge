<script setup lang="ts">
import { convertTextToUnicode, convertUnicodeToText } from './text-to-unicode.service';
import { useCopy } from '@/composable/copy';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const inputText = ref('');
const unicodeFromText = computed(() => convertTextToUnicode(inputText.value));
const { copy: copyUnicode } = useCopy({ source: unicodeFromText });
const inputUnicode = ref('');
const textFromUnicode = computed(() => convertUnicodeToText(inputUnicode.value));
const { copy: copyText } = useCopy({ source: textFromUnicode });
</script>

<template>
  <c-card :title="zh ? '文本转数字字符引用' : 'Text to numeric character references'">
    <c-input-text v-model:value="inputText" multiline :placeholder="zh ? '例如：你好 😀' : 'Example: Hello 😀'" :label="zh ? '原文' : 'Text'" autofocus raw-text test-id="text-to-unicode-input" />
    <c-input-text :value="unicodeFromText" :label="zh ? '十进制字符引用' : 'Decimal references'" multiline raw-text readonly mt-2 placeholder="&amp;#65;" test-id="text-to-unicode-output" />
    <div mt-2 flex justify-center>
      <c-button :disabled="!unicodeFromText" @click="copyUnicode()">
        {{ zh ? '复制字符引用' : 'Copy references' }}
      </c-button>
    </div>
  </c-card>

  <c-card :title="zh ? '数字字符引用转文本' : 'Numeric character references to text'">
    <c-input-text v-model:value="inputUnicode" multiline placeholder="&amp;#65; &amp;#x1F600;" :label="zh ? '十进制或十六进制字符引用' : 'Decimal or hexadecimal references'" raw-text test-id="unicode-to-text-input" />
    <c-input-text :value="textFromUnicode" :label="zh ? '还原文本' : 'Decoded text'" multiline raw-text readonly mt-2 placeholder="A 😀" test-id="unicode-to-text-output" />
    <div mt-2 flex justify-center>
      <c-button :disabled="!textFromUnicode" @click="copyText()">
        {{ zh ? '复制文本' : 'Copy text' }}
      </c-button>
    </div>
  </c-card>
</template>
