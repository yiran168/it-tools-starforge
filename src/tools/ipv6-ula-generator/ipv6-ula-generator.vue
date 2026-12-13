<script setup lang="ts">
import { derivedUla, modifiedEui64, randomUla } from './ula-model';
import InputCopyable from '@/components/InputCopyable.vue';

const { t } = useI18n();
const macAddress = ref('20:37:06:12:34:56');
const source = ref<'derived' | 'random'>('derived');
const time = ref(Date.now());
const random = ref('');
const randomFailed = ref(false);

function regenerate() {
  time.value = Date.now();
  if (source.value === 'random') {
    try {
      random.value = randomUla();
      randomFailed.value = false;
    }
    catch {
      random.value = '';
      randomFailed.value = true;
    }
  }
}
watch(source, regenerate);
watch(macAddress, () => {
  time.value = Date.now();
});

const prefix = computed(() => source.value === 'derived' ? derivedUla(macAddress.value, time.value) : random.value);
const sections = computed(() => prefix.value
  ? [
      { label: t('toolInterface.ula.prefix'), value: `${prefix.value}::/48` },
      { label: t('toolInterface.ula.first'), value: `${prefix.value}::/64` },
      { label: t('toolInterface.ula.last'), value: `${prefix.value}:ffff::/64` },
    ]
  : []);
</script>

<template>
  <c-card>
    <label class="ula-mode">
      {{ t('toolInterface.ula.method') }}
      <select v-model="source" data-test-id="ula-source">
        <option value="derived">{{ t('toolInterface.ula.fromMac') }}</option>
        <option value="random">{{ t('toolInterface.ula.random') }}</option>
      </select>
    </label>
    <p class="ula-hint">
      {{ t('toolInterface.ula.localOnly') }}
    </p>
    <c-input-text
      v-if="source === 'derived'" v-model:value="macAddress" :label="t('toolInterface.ula.mac')"
      placeholder="20:37:06:12:34:56" test-id="ula-mac" clearable raw-text monospace
    />
    <p v-if="source === 'derived' && macAddress && !modifiedEui64(macAddress)" role="alert">
      {{ t('toolInterface.ula.invalid') }}
    </p>
    <p v-if="source === 'random' && randomFailed" role="alert">
      {{ t('toolInterface.ula.randomFailed') }}
    </p>
    <c-button class="ula-refresh" :disabled="source === 'derived' && !modifiedEui64(macAddress)" @click="regenerate">
      {{ t('toolInterface.ula.generate') }}
    </c-button>
    <InputCopyable
      v-for="{ label, value } of sections" :key="label"
      :value="value" :label="label" readonly mb-2
    />
  </c-card>
</template>

<style scoped>
.ula-mode { display: flex; flex-wrap: wrap; align-items: center; gap: .6rem; }
.ula-mode select {
  font: inherit; color: var(--sf-text); background: var(--sf-panel);
  border: 1px solid var(--sf-muted); border-radius: .5rem; padding: .35rem .6rem;
}
.ula-hint { color: var(--sf-muted); }
.ula-refresh { margin-block: 1rem; }
</style>
