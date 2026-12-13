<script setup lang="ts">
import { base64FromHex, decodeUtf8, formatHex, readBase64Bytes } from './base64-bytes';
import { useCopy } from '@/composable/copy';
import { textToBase64 } from '@/utils/base64';

const { t, locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const encodeMode = ref<'text' | 'hex'>('text');
const decodeMode = ref<'text' | 'hex'>('text');
const encodeUrlSafe = useStorage('base64-string-converter--encode-url-safe', false);
const decodeUrlSafe = useStorage('base64-string-converter--decode-url-safe', false);
const encodeField = ref<{ focus: () => void }>();
const decodeField = ref<{ focus: () => void }>();

const textInput = ref('');
const hexadecimalOutput = computed(() => base64FromHex(textInput.value, encodeUrlSafe.value));
const base64Output = computed(() => encodeMode.value === 'hex'
  ? hexadecimalOutput.value ?? ''
  : textToBase64(textInput.value, { makeUrlSafe: encodeUrlSafe.value }));
const byteCount = computed(() => Math.floor(base64Output.value.replace(/=+$/, '').length * 3 / 4));
const { copy: copyTextBase64 } = useCopy({ source: base64Output, text: 'Base64 string copied to the clipboard' });

const base64Input = ref('');
const decodedBytes = computed(() => readBase64Bytes(base64Input.value, decodeUrlSafe.value));
const decodedText = computed(() => {
  const bytes = decodedBytes.value;
  if (!bytes) {
    return undefined;
  }
  return decodeMode.value === 'hex' ? formatHex(bytes) : decodeUtf8(bytes);
});
const textOutput = computed(() => decodedText.value ?? '');
const { copy: copyText } = useCopy({ source: textOutput, text: 'String copied to the clipboard' });
const b64ValidationRules = [{
  message: '{0}',
  getErrorMessage: () => zh.value ? 'Base64 无效。请检查字符、补位和 URL 安全模式。' : 'Invalid Base64. Check the alphabet, padding and URL-safe mode.',
  validator: () => decodedBytes.value !== undefined,
}];
const b64ValidationWatch = [decodeUrlSafe, locale];

async function useForDecoding() {
  decodeMode.value = encodeMode.value;
  decodeUrlSafe.value = encodeUrlSafe.value;
  base64Input.value = base64Output.value;
  await nextTick();
  decodeField.value?.focus();
}

async function useForEncoding() {
  encodeMode.value = decodeMode.value;
  encodeUrlSafe.value = decodeUrlSafe.value;
  textInput.value = textOutput.value;
  await nextTick();
  encodeField.value?.focus();
}
</script>

<template>
  <c-card :title="zh ? '编码为 Base64' : 'String to base64'">
    <n-form-item :label="$t('toolInterface.base64.encodeUrlSafe')" label-placement="left">
      <n-switch v-model:value="encodeUrlSafe" :aria-label="$t('toolInterface.base64.encodeUrlSafe')" />
    </n-form-item>
    <label class="byte-format">
      {{ t('toolInterface.byteMode.input') }}
      <select v-model="encodeMode" data-test-id="base64-encode-mode">
        <option value="text">UTF-8</option>
        <option value="hex">{{ t('toolInterface.byteMode.hex') }}</option>
      </select>
    </label>
    <p v-if="encodeMode === 'hex' && hexadecimalOutput === undefined" role="alert">
      {{ t('toolInterface.byteMode.invalid') }}
    </p>
    <c-input-text
      ref="encodeField"
      v-model:value="textInput"
      :placeholder="encodeMode === 'hex' ? '00 ff fe' : zh ? '输入文本…' : 'Put your string here...'"
      rows="5"
      :label="encodeMode === 'hex' ? t('toolInterface.byteMode.hex') : zh ? '待编码文本 · String to encode' : 'String to encode'"
      raw-text multiline mb-5
    />
    <c-input-text
      :label="zh ? '编码结果 · Base64 of string' : 'Base64 of string'"
      :value="base64Output"
      multiline raw-text readonly
      :placeholder="zh ? '编码结果将显示在此处' : 'The base64 encoding of your string will be here'"
      rows="5"
    />
    <div class="byte-count" data-test-id="base64-encoded-size">
      {{ byteCount }} {{ zh ? '字节' : 'bytes' }} → {{ base64Output.length }} {{ zh ? '字符' : 'characters' }}
    </div>
    <div class="byte-actions">
      <c-button :disabled="!base64Output" @click="copyTextBase64()">
        {{ zh ? '复制 Base64' : 'Copy base64' }}
      </c-button>
      <c-button :disabled="!base64Output" data-test-id="base64-use-decoding" @click="useForDecoding">
        {{ zh ? '送入解码' : 'Use for decoding' }}
      </c-button>
    </div>
  </c-card>

  <c-card :title="zh ? '解码 Base64' : 'Base64 to string'">
    <n-form-item :label="$t('toolInterface.base64.decodeUrlSafe')" label-placement="left">
      <n-switch v-model:value="decodeUrlSafe" :aria-label="$t('toolInterface.base64.decodeUrlSafe')" />
    </n-form-item>
    <label class="byte-format">
      {{ t('toolInterface.byteMode.output') }}
      <select v-model="decodeMode" data-test-id="base64-decode-mode">
        <option value="text">UTF-8</option>
        <option value="hex">{{ t('toolInterface.byteMode.hex') }}</option>
      </select>
    </label>
    <c-input-text
      ref="decodeField"
      v-model:value="base64Input"
      multiline raw-text
      :placeholder="zh ? '粘贴 Base64 字符串…' : 'Your base64 string...'"
      rows="5"
      :validation-rules="b64ValidationRules"
      :validation-watch="b64ValidationWatch"
      :label="zh ? '待解码的 Base64' : 'Base64 string to decode'"
      mb-5
    />
    <div v-if="decodedBytes && decodedText === undefined" class="byte-warning" role="alert">
      {{ zh ? '字节有效，但不是 UTF-8 文本。请用十六进制查看原始字节。' : 'Valid bytes, but not UTF-8 text. Inspect the original bytes in hex instead.' }}
      <c-button size="small" data-test-id="base64-inspect" @click="decodeMode = 'hex'">
        {{ zh ? '查看字节' : 'Show bytes' }}
      </c-button>
    </div>
    <c-input-text
      :value="textOutput"
      :label="decodeMode === 'hex' ? t('toolInterface.byteMode.hex') : zh ? '解码文本' : 'Decoded string'"
      :placeholder="zh ? '解码结果将显示在此处' : 'The decoded string will be here'"
      multiline raw-text
      rows="5"
      readonly
    />
    <div v-if="decodedBytes" class="byte-count" data-test-id="base64-decoded-size">
      {{ decodedBytes.length }} {{ zh ? '字节' : 'bytes' }}
    </div>
    <div class="byte-actions">
      <c-button :disabled="!textOutput" @click="copyText()">
        {{ zh ? '复制结果' : 'Copy decoded string' }}
      </c-button>
      <c-button :disabled="!textOutput" data-test-id="base64-use-encoding" @click="useForEncoding">
        {{ zh ? '送入编码' : 'Use for encoding' }}
      </c-button>
    </div>
  </c-card>
</template>

<style scoped>
.byte-format, .byte-actions, .byte-warning { display: flex; flex-wrap: wrap; align-items: center; gap: .6rem; }
.byte-format { margin-bottom: .6rem; }
.byte-format select { background: var(--sf-panel); color: var(--sf-text); border: 1px solid var(--sf-muted); border-radius: .5rem; font: inherit; padding: .3rem .55rem; }
.byte-actions { justify-content: center; margin-top: .75rem; }
.byte-count { margin-block: .4rem; text-align: right; font-variant-numeric: tabular-nums; color: var(--sf-muted); }
.byte-warning { padding: .8rem; margin-bottom: .75rem; background: var(--sf-soft); color: var(--sf-text); border-radius: .6rem; }
</style>
