<script setup lang="ts">
import { extractIBAN, friendlyFormatIBAN, isQRIBAN, validateIBAN } from 'ibantools';
import { getFriendlyErrors, inspectIbanInput } from './iban-validator-and-parser.service';
import type { CKeyValueListItems } from '@/ui/c-key-value-list/c-key-value-list.types';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const rawIban = ref('');
const masked = ref(false);
const input = computed(() => inspectIbanInput(rawIban.value));
const lengthHint = computed(() => {
  const { compact, expected, country } = input.value;
  if (!expected) {
    return zh.value ? `已输入 ${compact.length} 个字符，请检查前两位国家代码。` : `${compact.length} characters. Check the two-letter country code.`;
  }
  const delta = expected - compact.length;
  const count = `${country} · ${compact.length} / ${expected}`;
  if (!delta) {
    return count;
  }
  const hint = delta > 0
    ? (zh.value ? `还差 ${delta} 位` : `${delta} missing`)
    : (zh.value ? `多出 ${-delta} 位` : `${-delta} extra`);
  return `${count} · ${hint}`;
});

const ibanInfo = computed<CKeyValueListItems>(() => {
  const { compact: iban, invalid } = input.value;

  if (iban === '' || invalid >= 0 || iban.length > 34) {
    return [];
  }

  const { valid: isIbanValid, errorCodes } = validateIBAN(iban);
  const { countryCode, bban } = extractIBAN(iban);
  const errors = getFriendlyErrors(errorCodes);

  return [

    {
      label: 'Is IBAN valid ?',
      value: isIbanValid,
      showCopyButton: false,
    },
    {
      label: 'IBAN errors',
      value: errors.length === 0 ? undefined : errors,
      hideOnNil: true,
      showCopyButton: false,
    },
    {
      label: 'Is IBAN a QR-IBAN ?',
      value: isQRIBAN(iban),
      showCopyButton: false,
    },
    {
      label: 'Country code',
      value: countryCode,
    },
    {
      label: 'BBAN',
      value: bban,
    },
    {
      label: 'IBAN friendly format',
      value: friendlyFormatIBAN(iban),
    },
  ];
});

const ibanExamples = [
  'FR7630006000011234567890189',
  'DE89370400440532013000',
  'GB29NWBK60161331926819',
];
</script>

<template>
  <div>
    <c-input-text
      v-if="!masked" v-model:value="rawIban" raw-text clearable
      :placeholder="zh ? '输入 IBAN，可带空格和短横线' : 'Enter an IBAN, with or without spaces and hyphens'"
      test-id="iban-input"
    />
    <p v-else class="font-mono" data-test-id="iban-masked">
      {{ input.masked }}
    </p>
    <div v-if="input.compact" class="my-3 flex flex-wrap items-center gap-2">
      <c-button :aria-pressed="masked" @click="masked = !masked">
        {{ masked ? (zh ? '显示并编辑' : 'Reveal and edit') : (zh ? '隐藏号码' : 'Mask number') }}
      </c-button>
      <c-button v-if="masked" @click="rawIban = ''; masked = false">
        {{ zh ? '清空' : 'Clear' }}
      </c-button>
      <span role="status">{{ lengthHint }}</span>
    </div>
    <p v-if="input.invalid >= 0" role="alert">
      {{ zh ? `去除分隔符后，第 ${input.invalid + 1} 位不是英文字母或数字。` : `Expected A–Z or 0–9 at position ${input.invalid + 1} after removing separators.` }}
    </p>
    <p v-else-if="input.compact.length > 34" role="alert">
      {{ zh ? 'IBAN 最多 34 位。' : 'IBANs cannot exceed 34 characters.' }}
    </p>
    <p v-if="input.compact">
      {{ zh ? '仅检查格式和校验位，不能确认账户存在或归属。' : 'Checks format and checksums only, not account existence or ownership.' }}
    </p>

    <c-card v-if="!masked && ibanInfo.length > 0" mt-5>
      <c-key-value-list :items="ibanInfo" data-test-id="iban-info" />
    </c-card>

    <c-card v-if="!masked" :title="zh ? 'IBAN 格式示例' : 'Valid IBAN examples'" mt-5>
      <div v-for="iban in ibanExamples" :key="iban">
        <c-text-copyable :value="iban" font-mono :displayed-value="friendlyFormatIBAN(iban)" />
      </div>
    </c-card>
  </div>
</template>
