<script setup lang="ts">
import { useWorkbenchCopy } from '../workbench-copy';
import { transformUrlText } from './url-batch';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const form = ref(false);
const strict = ref(false);
const lines = ref(false);
const mode = computed(() => ({ form: form.value, strict: strict.value, lines: lines.value }));
const encodeInput = ref('Hello world :)');
const decodeInput = ref('Hello%20world%20%3A)');
const encoding = computed(() => transformUrlText(encodeInput.value, 'encode', mode.value));
const decoding = computed(() => transformUrlText(decodeInput.value, 'decode', mode.value));
const encodeOutput = computed(() => encoding.value.output);
const decodeOutput = computed(() => decoding.value.output);
const { copy: copyEncoded, isJustCopied: encodedCopied, failed: encodeFailed } = useWorkbenchCopy(encodeOutput);
const { copy: copyDecoded, isJustCopied: decodedCopied, failed: decodeFailed } = useWorkbenchCopy(decodeOutput);

function lineHint(errors: number[]) {
  if (!lines.value) {
    return '';
  }
  const positions = errors.slice(0, 6).join(', ') + (errors.length > 6 ? '…' : '');
  return zh.value ? `出错行：${positions}。` : `Invalid rows: ${positions}. `;
}
</script>

<template>
  <div class="url-modes">
    <label>
      <input v-model="form" type="checkbox">
      {{ zh ? '表单字段模式：空格转为 +，加号转为 %2B' : 'Form field mode: space becomes +, literal + becomes %2B' }}
    </label>
    <label v-if="!form">
      <input v-model="strict" type="checkbox" data-test-id="url-strict">
      {{ zh ? '严格编码（RFC 3986）：同时转义' : 'Strict encoding (RFC 3986): also escape' }} <code>!'()*</code>
    </label>
    <label>
      <input v-model="lines" type="checkbox" data-test-id="url-lines">
      {{ zh ? '逐行转换，保留空行' : 'Convert each line separately and keep blank lines' }}
    </label>
  </div>
  <c-card :title="zh ? '编码' : 'Encode'">
    <c-input-text
      v-model:value="encodeInput" :label="zh ? '原文' : 'Your string'"
      :rows="lines ? 5 : 2" raw-text autosize multiline mb-3 test-id="encode-input"
    />
    <p v-if="encoding.errors.length" role="alert">
      {{ lineHint(encoding.errors) }}{{ zh ? '包含无效 Unicode 字符。' : 'Invalid Unicode character.' }}
    </p>
    <c-input-text
      :label="zh ? '编码结果' : 'Your string encoded'" :value="encodeOutput"
      :rows="lines ? 5 : 2" multiline autosize raw-text readonly mb-3 test-id="encode-output"
    />
    <div class="flex flex-wrap justify-center gap-2">
      <c-button :disabled="!encodeOutput" @click="decodeInput = encodeOutput">
        {{ zh ? '送入解码' : 'Use for decoding' }}
      </c-button>
      <c-button :disabled="!encodeOutput" @click="copyEncoded">
        {{ encodedCopied ? (zh ? '已复制' : 'Copied') : (zh ? '复制' : 'Copy') }}
      </c-button>
    </div>
    <p v-if="encodeFailed" role="alert">
      {{ zh ? '请手动复制。' : 'Please copy manually.' }}
    </p>
  </c-card>
  <c-card :title="zh ? '解码' : 'Decode'">
    <c-input-text
      v-model:value="decodeInput" :label="zh ? '已编码的文本' : 'Your encoded string'" raw-text
      multiline autosize :rows="lines ? 5 : 2" mb-3 test-id="decode-input"
    />
    <p v-if="decoding.errors.length" role="alert">
      {{ lineHint(decoding.errors) }}{{ zh ? '请检查 % 后的十六进制数字和 UTF-8 编码。' : 'Check percent escapes and UTF-8 encoding.' }}
    </p>
    <c-input-text
      :label="zh ? '解码结果' : 'Your string decoded'" :value="decodeOutput"
      :rows="lines ? 5 : 2" multiline autosize readonly raw-text mb-3 test-id="decode-output"
    />
    <div class="flex flex-wrap justify-center gap-2">
      <c-button :disabled="!decodeOutput" @click="encodeInput = decodeOutput">
        {{ zh ? '送入编码' : 'Use for encoding' }}
      </c-button>
      <c-button :disabled="!decodeOutput" @click="copyDecoded">
        {{ decodedCopied ? (zh ? '已复制' : 'Copied') : (zh ? '复制' : 'Copy') }}
      </c-button>
    </div>
    <p v-if="decodeFailed" role="alert">
      {{ zh ? '请手动复制。' : 'Please copy manually.' }}
    </p>
  </c-card>
</template>

<style scoped>
.url-modes {
  display: grid;
  gap: .45rem;
}
.url-modes label {
  display: flex;
  gap: .55rem;
  align-items: center;
  min-height: 2rem;
  cursor: pointer;
}
.url-modes input {
  flex-shrink: 0;
  accent-color: var(--sf-accent);
}
.c-card :deep(.input-wrapper) { max-height: 20rem; }
</style>
