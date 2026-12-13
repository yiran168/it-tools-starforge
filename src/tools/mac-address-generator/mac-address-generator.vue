<script setup lang="ts">
import { generateRandomMacAddress, localUnicastMac } from './mac-adress-generator.models';
import { computedRefreshable } from '@/composable/computedRefreshable';
import { useCopy } from '@/composable/copy';
import { usePartialMacAddressValidation } from '@/utils/macAddress';

const { t } = useI18n();
const localOnly = ref(false);
const amount = useStorage('mac-address-generator-amount', 1);
const macAddressPrefix = useStorage('mac-address-generator-prefix', '64:16:7F');

const prefixValidation = usePartialMacAddressValidation(macAddressPrefix);

const casesTransformers = [
  { label: 'Uppercase', value: (value: string) => value.toUpperCase() },
  { label: 'Lowercase', value: (value: string) => value.toLowerCase() },
];
const caseTransformer = ref(casesTransformers[0].value);

const separators = [
  {
    label: ':',
    value: ':',
  },
  {
    label: '-',
    value: '-',
  },
  {
    label: '.',
    value: '.',
  },
  {
    label: 'None',
    value: '',
  },
];
const separator = useStorage('mac-address-generator-separator', separators[0].value);

const [macAddresses, refreshMacAddresses] = computedRefreshable(() => {
  if (!localOnly.value && !prefixValidation.isValid) {
    return '';
  }

  const requested = Number.isFinite(amount.value) ? Math.trunc(amount.value) : 1;
  const ids = Array.from({ length: Math.min(100, Math.max(1, requested)) }, () => {
    const value = localOnly.value
      ? localUnicastMac(separator.value)
      : generateRandomMacAddress({
        prefix: macAddressPrefix.value,
        separator: separator.value,
      });
    return caseTransformer.value(value);
  });
  return ids.join('\n');
});

const { copy } = useCopy({ source: macAddresses, text: 'MAC addresses copied to the clipboard' });
</script>

<template>
  <div flex flex-col justify-center gap-2>
    <div flex items-center>
      <label w-150px pr-12px text-right> Quantity:</label>
      <n-input-number v-model:value="amount" min="1" max="100" flex-1 />
    </div>

    <label class="mac-local">
      <n-switch v-model:value="localOnly" :aria-label="t('toolInterface.macLookup.generateLocal')" />
      <span>{{ t('toolInterface.macLookup.generateLocal') }}</span>
    </label>

    <c-input-text
      v-model:value="macAddressPrefix" :disabled="localOnly"
      label="MAC address prefix:"
      placeholder="Set a prefix, e.g. 64:16:7F"
      clearable
      label-position="left"
      spellcheck="false"
      :validation="prefixValidation"
      raw-text
      label-width="150px"
      label-align="right"
    />

    <c-buttons-select
      v-model:value="caseTransformer"
      :options="casesTransformers"
      label="Case:"
      label-width="150px"
      label-align="right"
    />

    <c-buttons-select
      v-model:value="separator"
      :options="separators"
      label="Separator:"
      label-width="150px"
      label-align="right"
    />

    <c-card mt-5 flex data-test-id="ulids">
      <pre m-0 m-x-auto>{{ macAddresses }}</pre>
    </c-card>

    <div flex justify-center gap-2>
      <c-button data-test-id="refresh" @click="refreshMacAddresses()">
        Refresh
      </c-button>
      <c-button :disabled="!macAddresses" @click="copy()">
        Copy
      </c-button>
    </div>
  </div>
</template>

<style scoped>
.mac-local { display: flex; align-items: center; gap: .6rem; color: var(--sf-text); }
</style>
