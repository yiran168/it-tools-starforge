<script setup lang="ts">
import { wordlist as chineseSimplifiedWordList } from '@scure/bip39/wordlists/simplified-chinese.js';
import { wordlist as chineseTraditionalWordList } from '@scure/bip39/wordlists/traditional-chinese.js';
import { wordlist as czechWordList } from '@scure/bip39/wordlists/czech.js';
import { wordlist as englishWordList } from '@scure/bip39/wordlists/english.js';
import { wordlist as frenchWordList } from '@scure/bip39/wordlists/french.js';
import { wordlist as italianWordList } from '@scure/bip39/wordlists/italian.js';
import { wordlist as japaneseWordList } from '@scure/bip39/wordlists/japanese.js';
import { wordlist as koreanWordList } from '@scure/bip39/wordlists/korean.js';
import { wordlist as portugueseWordList } from '@scure/bip39/wordlists/portuguese.js';
import { wordlist as spanishWordList } from '@scure/bip39/wordlists/spanish.js';
import { Copy, Refresh } from '@vicons/tabler';
import { hexFromMnemonic, mnemonicFromHex, newEntropyHex, validEntropyHex } from './bip39.models';
import { useCopy } from '@/composable/copy';

const languages = {
  'English': englishWordList,
  'Chinese simplified': chineseSimplifiedWordList,
  'Chinese traditional': chineseTraditionalWordList,
  'Czech': czechWordList,
  'French': frenchWordList,
  'Italian': italianWordList,
  'Japanese': japaneseWordList,
  'Korean': koreanWordList,
  'Portuguese': portugueseWordList,
  'Spanish': spanishWordList,
};

const { t } = useI18n();
const language = ref<keyof typeof languages>('English');
const wordList = computed(() => languages[language.value]);
const entropyInput = ref('');
const mnemonicInput = ref('');
const edited = ref<'entropy' | 'mnemonic'>('entropy');
const generationFailed = ref(false);

const entropy = computed({
  get: () => edited.value === 'entropy' ? entropyInput.value : hexFromMnemonic(mnemonicInput.value, wordList.value),
  set(value: string) {
    edited.value = 'entropy';
    entropyInput.value = value;
    mnemonicInput.value = '';
  },
});
const mnemonic = computed({
  get: () => edited.value === 'mnemonic' ? mnemonicInput.value : mnemonicFromHex(entropyInput.value, wordList.value),
  set(value: string) {
    edited.value = 'mnemonic';
    mnemonicInput.value = value;
    entropyInput.value = '';
  },
});
const entropyError = computed(() => edited.value === 'entropy' && entropy.value.trim() && !validEntropyHex(entropy.value)
  ? t('toolInterface.bip39.invalidEntropy')
  : undefined);
const mnemonicError = computed(() => edited.value === 'mnemonic' && mnemonic.value.trim() && !entropy.value
  ? t('toolInterface.bip39.invalidMnemonic')
  : undefined);

function refreshEntropy() {
  try {
    entropy.value = newEntropyHex(wordList.value);
    generationFailed.value = false;
  }
  catch {
    generationFailed.value = true;
  }
}
refreshEntropy();

const { copy: copyEntropy } = useCopy({ source: entropy });
const { copy: copyMnemonic } = useCopy({ source: mnemonic });
</script>

<template>
  <c-card>
    <p>{{ t('toolInterface.bip39.notice') }}</p>
    <n-grid cols="1 600:3" x-gap="12">
      <n-gi span="1">
        <c-select v-model:value="language" searchable :label="t('toolInterface.bip39.language')" :options="Object.keys(languages)" />
      </n-gi>
      <n-gi span="2">
        <c-input-text
          v-model:value="entropy" :label="t('toolInterface.bip39.entropy')" raw-text monospace
          :placeholder="t('toolInterface.bip39.entropy')" test-id="mnemonic-entropy"
        />
        <p v-if="entropyError" role="alert" class="mnemonic-feedback">
          {{ entropyError }}
        </p>
        <div class="mnemonic-actions">
          <c-button :aria-label="t('toolInterface.bip39.generate')" @click="refreshEntropy">
            <n-icon aria-hidden="true" size="20" :component="Refresh" />
          </c-button>
          <c-button :disabled="!entropy || !!entropyError" :aria-label="t('toolInterface.bip39.copyEntropy')" @click="copyEntropy(undefined, { notificationMessage: t('toolInterface.bip39.copiedEntropy') })">
            <n-icon aria-hidden="true" size="20" :component="Copy" />
          </c-button>
        </div>
      </n-gi>
    </n-grid>
    <p v-if="generationFailed" role="alert" class="mnemonic-feedback">
      {{ t('toolInterface.bip39.generationFailed') }}
    </p>
    <c-input-text
      v-model:value="mnemonic" :label="t('toolInterface.bip39.mnemonic')" multiline rows="3" raw-text
      :placeholder="t('toolInterface.bip39.mnemonic')" test-id="mnemonic-words"
    />
    <p v-if="mnemonicError" role="alert" class="mnemonic-feedback">
      {{ mnemonicError }}
    </p>
    <div class="mnemonic-actions">
      <c-button :disabled="!mnemonic || !!mnemonicError" :aria-label="t('toolInterface.bip39.copyMnemonic')" @click="copyMnemonic(undefined, { notificationMessage: t('toolInterface.bip39.copiedMnemonic') })">
        <n-icon aria-hidden="true" size="20" :component="Copy" />
      </c-button>
    </div>
  </c-card>
</template>

<style scoped>
.mnemonic-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: .5rem; margin-block: .5rem 1rem; }
.mnemonic-feedback { color: var(--sf-text); font-weight: 600; overflow-wrap: anywhere; }
</style>
