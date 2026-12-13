<script setup lang="ts">
import { monotonicFactory } from 'ulid';
import { readUlidTime } from './ulid-time';
import { computedRefreshable } from '@/composable/computedRefreshable';
import { useCopy } from '@/composable/copy';

const amount = useStorage('ulid-generator-amount', 1);
const formats = [{ label: 'Raw', value: 'raw' }, { label: 'JSON', value: 'json' }] as const;
const format = useStorage<typeof formats[number]['value']>('ulid-generator-format', formats[0].value);

const { t } = useI18n();
const makeId = monotonicFactory();
const [ids, refreshUlids] = computedRefreshable(() => {
  const requested = Number.isFinite(amount.value) ? Math.trunc(amount.value) : 1;
  return Array.from({ length: Math.min(100, Math.max(1, requested)) }, () => makeId());
});
const ulids = computed(() => format.value === 'json' ? JSON.stringify(ids.value, null, 2) : ids.value.join('\n'));

const pasted = ref('');
const time = computed(() => readUlidTime(pasted.value));
const { copy } = useCopy({ source: ulids, text: 'ULIDs copied to the clipboard' });
</script>

<template>
  <div flex flex-col justify-center gap-2>
    <div flex items-center>
      <label w-75px> Quantity:</label>
      <n-input-number v-model:value="amount" min="1" max="100" flex-1 />
    </div>

    <c-buttons-select v-model:value="format" :options="formats" label="Format: " label-width="75px" />

    <c-card mt-5 flex data-test-id="ulids">
      <pre m-0 m-x-auto>{{ ulids }}</pre>
    </c-card>

    <div flex justify-center gap-2>
      <c-button data-test-id="refresh" @click="refreshUlids()">
        Refresh
      </c-button>
      <c-button @click="copy()">
        Copy
      </c-button>
    </div>
    <c-card>
      <c-input-text
        v-model:value="pasted" :label="t('toolInterface.identifiers.ulidRead')" placeholder="01ARZ3NDEKTSV4RRFFQ69G5FAV"
        test-id="ulid-read" monospace raw-text
      />
      <p v-if="pasted.trim() && !time" role="alert">
        {{ t('toolInterface.identifiers.invalidUlid') }}
      </p>
      <dl v-if="time" class="ulid-timestamp">
        <dt>{{ t('toolInterface.identifiers.utc') }}</dt>
        <dd data-test-id="ulid-utc">
          {{ time.utc }}
        </dd>
        <dt>{{ t('toolInterface.identifiers.unixMilliseconds') }}</dt>
        <dd>{{ time.milliseconds }}</dd>
      </dl>
    </c-card>
  </div>
</template>

<style scoped>
.ulid-timestamp { margin-bottom: 0; }
.ulid-timestamp dt { margin-top: .7rem; color: var(--sf-muted); }
.ulid-timestamp dd { margin-inline-start: 0; font-family: ui-monospace, monospace; overflow-wrap: anywhere; }
</style>
