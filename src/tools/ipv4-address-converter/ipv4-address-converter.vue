<script setup lang="ts">
import { convertBase } from '../integer-base-converter/integer-base-converter.model';
import { ipv4ToInt, ipv4ToIpv6, parseIpv4Input } from './ipv4-address-converter.service';
import { useValidation } from '@/composable/validation';

const rawIpAddress = useStorage('ipv4-converter:ip', '192.168.1.1');

const ip = computed(() => parseIpv4Input(rawIpAddress.value));
const convertedSections = computed(() => {
  const ipInDecimal = ipv4ToInt({ ip: ip.value });

  return [
    {
      label: 'IPv4: ',
      value: ip.value,
    },
    {
      label: 'Decimal: ',
      value: String(ipInDecimal),
    },
    {
      label: 'Hexadecimal: ',
      value: convertBase({ fromBase: 10, toBase: 16, value: String(ipInDecimal) }).toUpperCase(),
    },
    {
      label: 'Binary: ',
      value: convertBase({ fromBase: 10, toBase: 2, value: String(ipInDecimal) }),
    },
    {
      label: 'Ipv6: ',
      value: ipv4ToIpv6({ ip: ip.value }),
    },
    {
      label: 'Ipv6 (short): ',
      value: ipv4ToIpv6({ ip: ip.value, prefix: '::ffff:' }),
    },
  ];
});

const validation = useValidation({
  source: rawIpAddress,
  rules: [{ message: 'Invalid ipv4 address', validator: value => Boolean(parseIpv4Input(value)) }],
});
</script>

<template>
  <div>
    <c-input-text v-model:value="rawIpAddress" label="The ipv4 address:" placeholder="The ipv4 address..." :validation="validation" />
    <p class="examples">
      192.0.2.1 · 3221225985 · 0xC0000201 · 0b11000000000000000000001000000001 · ::ffff:c000:201
    </p>

    <n-divider />

    <input-copyable
      v-for="{ label, value } of convertedSections"
      :key="label"
      :label="label"
      label-position="left"
      label-width="100px"
      label-align="right"
      :value="validation.isValid ? value : ''"
      readonly mb-2
      placeholder="Set a correct ipv4 address"
    />
  </div>
</template>

<style scoped>
.examples { overflow-wrap: anywhere; font-size: .9rem; }
</style>
