<script setup lang="ts">
import { getCountries, getCountryCallingCode } from 'libphonenumber-js/max';
import lookup from 'country-code-lookup';
import {
  formatTypeToHumanReadable,
  getDefaultCountryCode,
  getFullCountryName,
} from './phone-parser-and-formatter.models';
import { inspectPhone, phoneHint } from './phone-parser-and-formatter.service';
import { booleanToHumanReadable } from '@/utils/boolean';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));

const rawPhone = ref('');
const defaultCountryCode = ref(getDefaultCountryCode());
const result = computed(() => inspectPhone(rawPhone.value, defaultCountryCode.value));
const hint = computed(() => phoneHint(result.value.issue, zh.value));
const parsedDetails = computed(() => {
  const { parsed } = result.value;
  if (!parsed) {
    return undefined;
  }

  return [
    {
      label: zh.value ? '地区代码' : 'Country code',
      value: parsed.country,
    },
    {
      label: zh.value ? '地区' : 'Country',
      value: getFullCountryName(parsed.country),
    },
    {
      label: zh.value ? '国际区号' : 'Country calling code',
      value: parsed.countryCallingCode,
    },
    {
      label: zh.value ? '符合号码规则？' : 'Is valid?',
      value: booleanToHumanReadable(parsed.isValid()),
    },
    {
      label: zh.value ? '长度是否可能？' : 'Is possible?',
      value: booleanToHumanReadable(parsed.isPossible()),
    },
    {
      label: zh.value ? '号码类型' : 'Type',
      value: formatTypeToHumanReadable(parsed.getType()),
    },
    ...(parsed.ext ? [{ label: zh.value ? '分机号' : 'Extension', value: parsed.ext }] : []),
    {
      label: zh.value ? '国际格式' : 'International format',
      value: parsed.formatInternational(),
    },
    {
      label: zh.value ? '本地格式' : 'National format',
      value: parsed.formatNational(),
    },
    {
      label: zh.value ? 'E.164 格式' : 'E.164 format',
      value: parsed.format('E.164'),
    },
    {
      label: zh.value ? 'RFC3966 格式' : 'RFC3966 format',
      value: parsed.format('RFC3966'),
    },
  ];
});

const countriesOptions = getCountries().map(code => ({
  label: `${lookup.byIso(code)?.country || code} (+${getCountryCallingCode(code)})`,
  value: code,
}));
</script>

<template>
  <div>
    <c-select v-model:value="defaultCountryCode" :label="zh ? '默认地区' : 'Default country code:'" :options="countriesOptions" searchable mb-5 />

    <c-input-text
      v-model:value="rawPhone"
      placeholder="+1 202 555 0145 ext. 42"
      :label="zh ? '电话号码或 tel: 地址' : 'Phone number or tel: URI'"
      clearable raw-text test-id="phone-input"
      mb-5
    />

    <c-button @click="rawPhone = 'tel:+1-202-555-0145;ext=42'">
      {{ zh ? '加载分机示例' : 'Load extension example' }}
    </c-button>
    <p v-if="hint" role="status">
      {{ hint }}
    </p>
    <p v-if="parsedDetails">
      {{ zh ? '仅检查号码格式，不验证能否接通。E.164 格式不包含分机号。' : 'Format checks only, not reachability. E.164 omits extensions.' }}
    </p>
    <n-table v-if="parsedDetails" style="overflow-wrap: anywhere">
      <tbody>
        <tr v-for="{ label, value } in parsedDetails" :key="label">
          <td font-bold>
            {{ label }}
          </td>
          <td>
            <span-copyable v-if="value" :value="value" />
            <span v-else op-70>
              {{ zh ? '未知' : 'Unknown' }}
            </span>
          </td>
        </tr>
      </tbody>
    </n-table>
  </div>
</template>
