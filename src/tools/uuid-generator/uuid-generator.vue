<script setup lang="ts">
import { v1 as generateUuidV1, v3 as generateUuidV3, v4 as generateUuidV4, v5 as generateUuidV5, NIL as nilUuid } from 'uuid';
import { uuidV7 } from './uuid-v7';
import { useCopy } from '@/composable/copy';
import { computedRefreshable } from '@/composable/computedRefreshable';
import { withDefaultOnError } from '@/utils/defaults';

const versions = ['NIL', 'v1', 'v3', 'v4', 'v5', 'v7'] as const;
const { t } = useI18n();
const format = ref<'text' | 'json'>('text');

const version = useStorage<typeof versions[number]>('uuid-generator:version', 'v4');
const count = useStorage('uuid-generator:quantity', 1);
const v35Args = ref({ namespace: '6ba7b811-9dad-11d1-80b4-00c04fd430c8', name: '' });

const validUuidRules = [
  {
    message: 'Invalid UUID',
    validator: (value: string) => {
      if (value === nilUuid) {
        return true;
      }

      return Boolean(value.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i));
    },
  },
];

const generators = {
  NIL: () => nilUuid,
  v1: () => generateUuidV1(),
  v3: () => generateUuidV3(v35Args.value.name, v35Args.value.namespace),
  v4: () => generateUuidV4(),
  v5: () => generateUuidV5(v35Args.value.name, v35Args.value.namespace),
  v7: () => uuidV7(),
};

const [ids, refreshUUIDs] = computedRefreshable(() => withDefaultOnError(() => {
  const requested = Number.isFinite(count.value) ? Math.trunc(count.value) : 1;
  const quantity = Math.min(50, Math.max(1, requested));
  const generator = generators[version.value] ?? generators.NIL;
  return Array.from({ length: quantity }, () => generator());
}, [] as string[]));
const uuids = computed(() => !ids.value.length ? '' : format.value === 'json' ? JSON.stringify(ids.value, null, 2) : ids.value.join('\n'));

const { copy } = useCopy({ source: uuids, text: 'UUIDs copied to the clipboard' });
</script>

<template>
  <div>
    <c-buttons-select v-model:value="version" :options="versions" label="UUID version" label-width="100px" mb-2 />

    <div mb-2 flex items-center>
      <span w-100px>Quantity </span>
      <n-input-number v-model:value="count" flex-1 :min="1" :max="50" placeholder="UUID quantity" />
    </div>

    <div v-if="version === 'v3' || version === 'v5'">
      <div>
        <c-buttons-select
          v-model:value="v35Args.namespace"
          :options="{
            DNS: '6ba7b810-9dad-11d1-80b4-00c04fd430c8',
            URL: '6ba7b811-9dad-11d1-80b4-00c04fd430c8',
            OID: '6ba7b812-9dad-11d1-80b4-00c04fd430c8',
            X500: '6ba7b814-9dad-11d1-80b4-00c04fd430c8',
          }"
          label="Namespace"
          label-width="100px"
          mb-2
        />
      </div>
      <div flex-1>
        <c-input-text
          v-model:value="v35Args.namespace"
          placeholder="Namespace"
          label-width="100px"
          label-position="left"
          label=" "
          :validation-rules="validUuidRules"
          mb-2
        />
      </div>

      <c-input-text
        v-model:value="v35Args.name"
        placeholder="Name"
        label="Name"
        label-width="100px"
        label-position="left"
        mb-2
      />
    </div>

    <label class="id-output-format">
      {{ t('toolInterface.identifiers.format') }}
      <select v-model="format" data-test-id="uuid-format">
        <option value="text">{{ t('toolInterface.identifiers.text') }}</option>
        <option value="json">JSON</option>
      </select>
    </label>
    <p v-if="version === 'v7'" class="id-hint">
      {{ t('toolInterface.identifiers.uuidv7Hint') }}
    </p>
    <c-input-text
      test-id="uuid-output"
      style="text-align: center; font-family: monospace"
      :value="uuids"

      placeholder="Your uuids"

      rows="1"

      readonly raw-text monospace autosize multiline my-3
      class="uuid-display"
    />

    <div flex justify-center gap-3>
      <c-button autofocus :disabled="!uuids" @click="copy()">
        Copy
      </c-button>
      <c-button @click="refreshUUIDs">
        Refresh
      </c-button>
    </div>
  </div>
</template>

<style scoped lang="less">
.id-output-format { display: flex; flex-wrap: wrap; align-items: center; gap: .65rem; }
.id-output-format select { background: var(--sf-panel); color: var(--sf-text); font: inherit; border: 1px solid var(--sf-muted); padding: .3rem .6rem; border-radius: .5rem; }
.id-hint { color: var(--sf-muted); }

::v-deep(.uuid-display) {
  textarea {
    text-align: center;
  }
}
</style>
