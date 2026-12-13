<script setup lang="ts">
import { decryptAuthenticated, encryptAuthenticated } from './authenticated-encryption';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const action = ref<'encrypt' | 'decrypt'>('encrypt');
const input = ref('');
const passphrase = ref('');
const output = ref('');
const pending = ref(false);
const failed = ref(false);
let operation = 0;
const { copy } = useCopy({ source: output });

watch([action, input, passphrase], () => {
  operation++;
  output.value = '';
  failed.value = false;
});

async function run() {
  if (pending.value || !passphrase.value || (action.value === 'decrypt' && !input.value.trim())) {
    return;
  }
  const attempt = ++operation;
  output.value = '';
  failed.value = false;
  pending.value = true;
  try {
    const value = await (action.value === 'encrypt' ? encryptAuthenticated : decryptAuthenticated)(input.value, passphrase.value);
    if (attempt === operation) {
      output.value = value;
    }
  }
  catch {
    if (attempt === operation) {
      failed.value = true;
    }
  }
  finally {
    pending.value = false;
  }
}
</script>

<template>
  <c-card>
    <details>
      <summary class="envelope-title">
        {{ t('toolInterface.authCipher.title') }}
      </summary>
      <p class="envelope-hint">
        {{ t('toolInterface.authCipher.hint') }}
      </p>
      <label class="envelope-mode">
        {{ t('toolInterface.authCipher.mode') }}
        <select v-model="action" data-test-id="cipher-mode">
          <option value="encrypt">{{ t('toolInterface.authCipher.encrypt') }}</option>
          <option value="decrypt">{{ t('toolInterface.authCipher.decrypt') }}</option>
        </select>
      </label>
      <c-input-text v-model:value="input" :label="t('toolInterface.authCipher.input')" test-id="cipher-input" raw-text multiline rows="4" />
      <c-input-text v-model:value="passphrase" :label="t('toolInterface.authCipher.passphrase')" test-id="cipher-passphrase" type="password" raw-text />
      <div class="envelope-actions">
        <c-button :disabled="pending || !passphrase || (action === 'decrypt' && !input.trim())" @click="run">
          {{ t(pending ? 'toolInterface.authCipher.working' : action === 'encrypt' ? 'toolInterface.authCipher.encrypt' : 'toolInterface.authCipher.decrypt') }}
        </c-button>
        <c-button :disabled="!output" @click="copy()">
          {{ t('toolInterface.authCipher.copy') }}
        </c-button>
      </div>
      <p v-if="failed" role="alert">
        {{ t('toolInterface.authCipher.failed') }}
      </p>
      <c-input-text :value="output" :label="t('toolInterface.authCipher.output')" test-id="cipher-output" multiline rows="4" raw-text readonly monospace />
    </details>
  </c-card>
</template>

<style scoped>
.envelope-title { cursor: pointer; color: var(--sf-text); font-weight: 700; }
.envelope-hint { color: var(--sf-muted); }
.envelope-mode, .envelope-actions { display: flex; flex-wrap: wrap; align-items: center; gap: .55rem; margin-block: .7rem; }
.envelope-mode select { color: var(--sf-text); background: var(--sf-panel); border: 1px solid var(--sf-muted); border-radius: .5rem; font: inherit; padding: .3rem .55rem; }
</style>
