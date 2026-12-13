<script setup lang="ts">
import { hmac as nobleHmac } from '@noble/hashes/hmac.js';
import { sha3_256 } from '@noble/hashes/sha3.js';
import {
  HmacMD5,
  HmacRIPEMD160,
  HmacSHA1,
  HmacSHA224,
  HmacSHA256,
  HmacSHA3,
  HmacSHA384,
  HmacSHA512,
  enc,
} from 'crypto-js';

import type { DigestEncoding } from '../hash-text/digest-encoding';
import { formatDigest, wordArrayFromBytes } from '../hash-text/digest-encoding';
import { useCopy } from '@/composable/copy';

const algos = {
  'MD5': HmacMD5,
  'RIPEMD160': HmacRIPEMD160,
  'SHA1': HmacSHA1,
  'Keccak-512': HmacSHA3,
  'SHA224': HmacSHA224,
  'SHA256': HmacSHA256,
  'SHA384': HmacSHA384,
  'SHA512': HmacSHA512,
} as const;

const { t } = useI18n();
const plainText = ref('');
const secret = ref('');
const keyFormat = ref<'utf8' | 'hex'>('utf8');
const hashFunctions = [...Object.keys(algos), 'SHA3-256'];
const hashFunction = ref<keyof typeof algos | 'SHA3-256'>('SHA256');
const encoding = ref<DigestEncoding>('Hex');
const keyHex = computed(() => secret.value.trim().replace(/^0x/i, ''));
const invalidKey = computed(() => keyFormat.value === 'hex' && !/^(?:[\da-f]{2})*$/i.test(keyHex.value));
const hmac = computed(() => {
  if (invalidKey.value) {
    return '';
  }
  if (hashFunction.value === 'SHA3-256') {
    const utf8 = new TextEncoder();
    const key = keyFormat.value === 'hex'
      ? Uint8Array.from(keyHex.value.match(/../g) ?? [], byte => Number.parseInt(byte, 16))
      : utf8.encode(secret.value);
    return formatDigest(wordArrayFromBytes(nobleHmac(sha3_256, key, utf8.encode(plainText.value))), encoding.value);
  }
  const secretValue = keyFormat.value === 'hex' ? enc.Hex.parse(keyHex.value) : secret.value;
  return formatDigest(algos[hashFunction.value](plainText.value, secretValue), encoding.value);
});
const { copy } = useCopy({ source: hmac });
</script>

<template>
  <div flex flex-col gap-4>
    <c-input-text v-model:value="plainText" multiline raw-text placeholder="Plain text to compute the hash..." rows="3" autosize autofocus label="Plain text to compute the hash" />
    <c-input-text v-model:value="secret" raw-text placeholder="Enter the secret key..." label="Secret key" type="password" test-id="hmac-secret" clearable />

    <label class="hmac-key-format">
      {{ t('toolInterface.digests.keyFormat') }}
      <select v-model="keyFormat" data-test-id="hmac-key-format">
        <option value="utf8">UTF-8</option>
        <option value="hex">{{ t('toolInterface.digests.hexExample') }}</option>
      </select>
    </label>
    <p v-if="invalidKey" role="alert">
      {{ t('toolInterface.digests.invalidHexKey') }}
    </p>
    <div flex flex-wrap gap-2>
      <c-select
        v-model:value="hashFunction" label="Hashing function"
        flex-1
        placeholder="Select an hashing function..."
        :options="hashFunctions.map((label) => ({ label, value: label }))"
      />
      <c-select
        v-model:value="encoding" label="Output encoding"
        flex-1
        placeholder="Select the result encoding..."
        :options="[
          {
            label: 'Binary (base 2)',
            value: 'Bin',
          },
          {
            label: 'Hexadecimal (base 16)',
            value: 'Hex',
          },
          {
            label: 'Base64 (base 64)',
            value: 'Base64',
          },
          {
            label: 'Base64-url (base 64 with url safe chars)',
            value: 'Base64url',
          },
        ]"
      />
    </div>
    <input-copyable :value="hmac" readonly multiline test-id="hmac-output" placeholder="The result of the HMAC..." label="HMAC of your text" />
    <div flex justify-center>
      <c-button :disabled="!hmac" @click="copy()">
        Copy HMAC
      </c-button>
    </div>
  </div>
</template>

<style scoped>
.hmac-key-format { display: flex; align-items: center; gap: .6rem; flex-wrap: wrap; }
.hmac-key-format select { background: var(--sf-panel); color: var(--sf-text); border: 1px solid var(--sf-muted); border-radius: .5rem; font: inherit; padding: .3rem .55rem; }
</style>
