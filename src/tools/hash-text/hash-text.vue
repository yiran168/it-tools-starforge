<script setup lang="ts">
import { sha3_256, sha3_512 } from '@noble/hashes/sha3.js';
import { MD5, RIPEMD160, SHA1, SHA224, SHA256, SHA3, SHA384, SHA512 } from 'crypto-js';

import InputCopyable from '../../components/InputCopyable.vue';
import type { DigestEncoding } from './digest-encoding';
import { formatDigest, matchingHexDigest, wordArrayFromBytes } from './digest-encoding';
import { useQueryParam } from '@/composable/queryParams';

const algos = {
  MD5,
  SHA1,
  SHA256,
  SHA224,
  SHA512,
  SHA384,
  'SHA3-256': (value: string) => wordArrayFromBytes(sha3_256(new TextEncoder().encode(value))),
  'SHA3-512': (value: string) => wordArrayFromBytes(sha3_512(new TextEncoder().encode(value))),
  'Keccak-512': SHA3,
  RIPEMD160,
} as const;

type AlgoNames = keyof typeof algos;
const { t } = useI18n();
const algoNames = Object.keys(algos) as AlgoNames[];
const encoding = useQueryParam<DigestEncoding>({ defaultValue: 'Hex', name: 'encoding' });
const clearText = ref('');
const expected = ref('');
const hashes = computed(() => Object.fromEntries(algoNames.map(name => [name, algos[name](clearText.value)])));
const matches = computed(() => matchingHexDigest(Object.fromEntries(algoNames.map(name => [name, hashes.value[name].toString()])), expected.value));
</script>

<template>
  <div>
    <c-card>
      <c-input-text v-model:value="clearText" placeholder="Your string to hash..." rows="3" raw-text autosize autofocus multiline label="Your text to hash:" />

      <n-divider />

      <c-select
        v-model:value="encoding"
        mb-4
        label="Digest encoding"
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
            label: 'Base64url (base 64 with url safe chars)',
            value: 'Base64url',
          },
        ]"
      />

      <c-input-text
        v-model:value="expected" :label="t('toolInterface.digests.expected')"
        :placeholder="t('toolInterface.digests.hexExample')" test-id="digest-expected" raw-text monospace
      />
      <p v-if="expected.trim()" role="status">
        {{ matches.length ? t('toolInterface.digests.matches', { names: matches.join(', ') }) : t('toolInterface.digests.noMatch') }}
      </p>
      <div v-for="algo in algoNames" :key="algo" style="margin: 5px 0">
        <n-input-group>
          <n-input-group-label style="flex: 0 0 100px">
            {{ algo }}
          </n-input-group-label>
          <InputCopyable :value="formatDigest(hashes[algo], encoding)" :label="algo" readonly />
        </n-input-group>
      </div>
    </c-card>
  </div>
</template>
