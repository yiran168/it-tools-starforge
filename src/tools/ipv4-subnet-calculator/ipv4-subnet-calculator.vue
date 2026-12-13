<script setup lang="ts">
import { Netmask } from 'netmask';
import { useStorage } from '@vueuse/core';
import { ArrowLeft, ArrowRight } from '@vicons/tabler';
import { adjacentIpv4Block, getIPClass, ipv4UsableCount } from './ipv4-subnet-calculator.models';
import { withDefaultOnError } from '@/utils/defaults';
import { isNotThrowing } from '@/utils/boolean';
import SpanCopyable from '@/components/SpanCopyable.vue';

const { t } = useI18n();
const ip = useStorage('ipv4-subnet-calculator:ip', '192.168.0.1/24');

function getNetworkInfo(address: string) {
  const [ipPart, mask, extra] = address.trim().split('/');
  if (!ipPart || extra !== undefined || (mask !== undefined && !/^(?:\d{1,2}|\d{1,3}(?:\.\d{1,3}){3})$/.test(mask))) {
    throw new Error('Invalid IPv4 mask');
  }
  return new Netmask(address.trim());
}

const networkInfo = computed(() => withDefaultOnError(() => getNetworkInfo(ip.value), undefined));

const ipValidationRules = [
  {
    message: 'We cannot parse this address, check the format',
    validator: (value: string) => isNotThrowing(() => getNetworkInfo(value.trim())),
  },
];

const sections: {
  label: string
  getValue: (blocks: Netmask) => string | undefined
  undefinedFallback?: string
}[] = [
  {
    label: 'Netmask',
    getValue: block => block.toString(),
  },
  {
    label: 'Network address',
    getValue: ({ base }) => base,
  },
  {
    label: 'Network mask',
    getValue: ({ mask }) => mask,
  },
  {
    label: 'Network mask in binary',
    getValue: ({ bitmask }) => ('1'.repeat(bitmask) + '0'.repeat(32 - bitmask)).match(/.{8}/g)?.join('.') ?? '',
  },
  {
    label: 'CIDR notation',
    getValue: ({ bitmask }) => `/${bitmask}`,
  },
  {
    label: 'Wildcard mask',
    getValue: ({ hostmask }) => hostmask,
  },
  {
    label: 'Network size',
    getValue: ({ size }) => String(size),
  },
  {
    label: 'First address',
    getValue: ({ first }) => first,
  },
  {
    label: 'Last address',
    getValue: ({ last }) => last,
  },
  {
    label: 'Broadcast address',
    getValue: ({ broadcast }) => broadcast,
    undefinedFallback: 'No broadcast address with this mask',
  },
  {
    label: 'IP class',
    getValue: ({ base: ip }) => getIPClass({ ip }),
    undefinedFallback: 'Unknown class type',
  },
];

const previous = computed(() => networkInfo.value ? adjacentIpv4Block(networkInfo.value, -1) : undefined);
const next = computed(() => networkInfo.value ? adjacentIpv4Block(networkInfo.value, 1) : undefined);

function switchToBlock(address?: string) {
  if (address) {
    ip.value = address;
  }
}
</script>

<template>
  <div>
    <c-input-text
      v-model:value="ip"
      label="An IPv4 address with or without mask"
      placeholder="The ipv4 address..."
      test-id="subnet-input"
      :validation-rules="ipValidationRules"
      mb-4
    />

    <div v-if="networkInfo">
      <n-table>
        <tbody>
          <tr v-for="{ getValue, label, undefinedFallback } in sections" :key="label">
            <td font-bold>
              {{ label }}
            </td>
            <td>
              <SpanCopyable v-if="getValue(networkInfo)" :value="getValue(networkInfo)" />
              <span v-else op-70>
                {{ undefinedFallback }}
              </span>
            </td>
          </tr>
          <tr>
            <td font-bold>
              {{ t('toolInterface.subnet.usable') }}
            </td>
            <td data-test-id="subnet-usable">
              {{ ipv4UsableCount(networkInfo) }}
            </td>
          </tr>
        </tbody>
      </n-table>

      <p v-if="networkInfo.bitmask === 31" class="subnet-hint">
        {{ t('toolInterface.subnet.pointToPoint') }}
      </p>
      <div mt-3 flex flex-wrap items-center justify-between gap-2>
        <c-button :disabled="!previous" @click="switchToBlock(previous)">
          <n-icon :component="ArrowLeft" />
          Previous block
        </c-button>
        <c-button :disabled="!next" @click="switchToBlock(next)">
          Next block
          <n-icon :component="ArrowRight" />
        </c-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.subnet-hint { color: var(--sf-muted); }
</style>
