<script setup lang="ts">
import { convertAsciiBinaryToText, convertTextToAsciiBinary, decodeUtf8Binary, encodeUtf8Binary } from './text-to-binary.models';
import { withDefaultOnError } from '@/utils/defaults';
import { useCopy } from '@/composable/copy';
import { isNotThrowing } from '@/utils/boolean';

const { t } = useI18n();
const encoding = ref<'utf8' | 'legacy'>('utf8');
const inputText = ref('');
const binaryFromText = computed(() => encoding.value === 'utf8' ? encodeUtf8Binary(inputText.value) : convertTextToAsciiBinary(inputText.value));
const { copy: copyBinary } = useCopy({ source: binaryFromText });

const inputBinary = ref('');
function decode(value: string) {
  return encoding.value === 'utf8' ? decodeUtf8Binary(value) : convertAsciiBinaryToText(value);
}
const textFromBinary = computed(() => withDefaultOnError(() => decode(inputBinary.value), ''));
const inputBinaryValidationRules = computed(() => [
  {
    validator: (value: string) => isNotThrowing(() => decode(value)),
    message: t(encoding.value === 'utf8' ? 'toolInterface.binary.invalidUtf8' : 'toolInterface.binary.invalidLegacy'),
  },
]);
const { locale } = useI18n();
const validationWatch = [encoding, locale];
const { copy: copyText } = useCopy({ source: textFromBinary });
</script>

<template>
  <c-card>
    <label class="binary-mode">
      {{ t('toolInterface.binary.mode') }}
      <select v-model="encoding" data-test-id="binary-encoding">
        <option value="utf8">UTF-8</option>
        <option value="legacy">{{ t('toolInterface.binary.legacy') }}</option>
      </select>
    </label>
  </c-card>
  <c-card :title="t('toolInterface.binary.encode')">
    <c-input-text v-model:value="inputText" placeholder="e.g. 'Hello world'" label="Enter text to convert to binary" autofocus autosize raw-text multiline test-id="text-to-binary-input" />
    <c-input-text v-model:value="binaryFromText" label="Binary from your text" multiline raw-text readonly mt-2 placeholder="The binary representation of your text will be here" test-id="text-to-binary-output" />
    <div mt-2 flex justify-center>
      <c-button :disabled="!binaryFromText" @click="copyBinary()">
        Copy binary to clipboard
      </c-button>
    </div>
  </c-card>

  <c-card :title="t('toolInterface.binary.decode')">
    <c-input-text v-model:value="inputBinary" multiline placeholder="e.g. '01001000 01100101 01101100 01101100 01101111'" label="Enter binary to convert to text" autosize raw-text :validation-rules="inputBinaryValidationRules" :validation-watch="validationWatch" test-id="binary-to-text-input" />
    <c-input-text v-model:value="textFromBinary" label="Text from your binary" multiline raw-text readonly mt-2 placeholder="The text representation of your binary will be here" test-id="binary-to-text-output" />
    <div mt-2 flex justify-center>
      <c-button :disabled="!textFromBinary" @click="copyText()">
        Copy text to clipboard
      </c-button>
    </div>
  </c-card>
</template>

<style scoped>
.binary-mode { display: flex; flex-wrap: wrap; align-items: center; gap: .6rem; }
.binary-mode select {
  background: var(--sf-panel);
  color: var(--sf-text);
  font: inherit;
  border: 1px solid var(--sf-muted);
  border-radius: .5rem;
  padding: .3rem .55rem;
}
</style>
