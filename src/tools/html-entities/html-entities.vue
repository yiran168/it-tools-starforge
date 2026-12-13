<script setup lang="ts">
import { decodeEntities, encodeEntities } from './html-entities.service';
import { useCopy } from '@/composable/copy';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const escapeInput = ref('<title>IT Tool</title>');
const escapeOutput = computed(() => encodeEntities(escapeInput.value));
const { copy: copyEscaped } = useCopy({ source: escapeOutput });
const unescapeInput = ref('&lt;title&gt;IT Tool&lt;/title&gt;');
const unescapeOutput = computed(() => decodeEntities(unescapeInput.value));
const { copy: copyUnescaped } = useCopy({ source: unescapeOutput });
</script>

<template>
  <c-card :title="zh ? 'HTML 实体编码' : 'Encode HTML entities'">
    <c-input-text
      v-model:value="escapeInput" :label="zh ? '原文' : 'Plain text'"
      multiline raw-text test-id="entities-source" :placeholder="zh ? '在此输入文本' : 'Enter text'"
    />
    <c-input-text
      :value="escapeOutput" :label="zh ? '编码结果' : 'Encoded text'"
      multiline raw-text readonly mt-3 test-id="entities-encoded" placeholder="&amp;lt;title&amp;gt;"
    />
    <div mt-3 flex justify-center>
      <c-button :disabled="!escapeOutput" @click="copyEscaped()">
        {{ zh ? '复制编码结果' : 'Copy encoded text' }}
      </c-button>
    </div>
  </c-card>
  <c-card :title="zh ? 'HTML 实体解码' : 'Decode HTML entities'">
    <c-input-text
      v-model:value="unescapeInput" :label="zh ? '命名或数字实体（以分号结尾）' : 'Named or numeric entities ending in a semicolon'"
      multiline raw-text test-id="entities-input" placeholder="&amp;copy; &amp;#169; &amp;#x1F600;"
    />
    <c-input-text
      :value="unescapeOutput" :label="zh ? '解码结果（纯文本）' : 'Decoded plain text'"
      multiline raw-text readonly mt-3 test-id="entities-decoded" placeholder="© © 😀"
    />
    <div mt-3 flex justify-center>
      <c-button :disabled="!unescapeOutput" @click="copyUnescaped()">
        {{ zh ? '复制解码结果' : 'Copy decoded text' }}
      </c-button>
    </div>
  </c-card>
</template>
