<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core';
import {
  formatISO,
  formatISO9075,
  formatRFC3339,
  formatRFC7231,
  getTime,
  getUnixTime,
  isDate,
  isValid,
  parseISO,
} from 'date-fns';
import type { DateFormat, ToDateMapper } from './date-time-converter.types';
import {
  dateToExcelFormat,
  dateToObjectIdExample,
  excelFormatToDate,
  isExcelFormat,
  isISO8601DateTimeString,
  isISO9075DateString,
  isMongoObjectId,
  isRFC3339DateString,
  isRFC7231DateString,
  isTimestamp,
  isUTCDateString,
  isUnixTimestamp,
  timestampToDate,
} from './date-time-converter.models';
import { availableZones, worldTime, zoneFormatter } from './world-time';
import { withDefaultOnError } from '@/utils/defaults';
import { useValidation } from '@/composable/validation';

const inputDate = ref('');
const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const narrow = useMediaQuery('(max-width: 600px)');
const automatic = ref(true);
const zones = availableZones();
const primary = ref('Asia/Shanghai');
const secondary = ref('America/New_York');
const primaryFormatter = computed(() => zoneFormatter(primary.value));
const secondaryFormatter = computed(() => zoneFormatter(secondary.value));

const toDate: ToDateMapper = date => new Date(date);

const formats: DateFormat[] = [
  {
    name: 'JS locale date string',
    fromDate: date => date.toString(),
    toDate,
    formatMatcher: () => false,
  },
  {
    name: 'ISO 8601',
    fromDate: formatISO,
    toDate: parseISO,
    formatMatcher: date => isISO8601DateTimeString(date),
  },
  {
    name: 'ISO 9075',
    fromDate: formatISO9075,
    toDate: parseISO,
    formatMatcher: date => isISO9075DateString(date),
  },
  {
    name: 'RFC 3339',
    fromDate: formatRFC3339,
    toDate,
    formatMatcher: date => isRFC3339DateString(date),
  },
  {
    name: 'RFC 7231',
    fromDate: formatRFC7231,
    toDate,
    formatMatcher: date => isRFC7231DateString(date),
  },
  {
    name: 'Unix timestamp',
    fromDate: date => String(getUnixTime(date)),
    toDate: sec => timestampToDate(sec, 'seconds'),
    formatMatcher: date => isUnixTimestamp(date),
  },
  {
    name: 'Timestamp',
    fromDate: date => String(getTime(date)),
    toDate: ms => timestampToDate(ms, 'milliseconds'),
    formatMatcher: date => isTimestamp(date),
  },
  {
    name: 'UTC format',
    fromDate: date => date.toUTCString(),
    toDate,
    formatMatcher: date => isUTCDateString(date),
  },
  {
    name: 'Mongo ObjectID',
    fromDate: dateToObjectIdExample,
    toDate: objectId => new Date(isMongoObjectId(objectId) ? Number.parseInt(objectId.substring(0, 8), 16) * 1000 : Number.NaN),
    formatMatcher: date => isMongoObjectId(date),
  },
  {
    name: 'Excel date/time',
    fromDate: date => dateToExcelFormat(date),
    toDate: input => isExcelFormat(input) ? excelFormatToDate(input) : new Date(Number.NaN),
    formatMatcher: isExcelFormat,
  },
];

const formatIndex = ref(6);
const now = useNow({ interval: 1000 });

const normalizedDate = computed(() => {
  if (!inputDate.value) {
    return now.value;
  }

  const { toDate } = formats[formatIndex.value];

  try {
    return toDate(inputDate.value.trim());
  }
  catch (_ignored) {
    return undefined;
  }
});

function onDateInputChanged(value: string) {
  if (!automatic.value) {
    return;
  }
  const matchingIndex = formats.findIndex(({ formatMatcher }) => formatMatcher(value.trim()));
  if (matchingIndex !== -1) {
    formatIndex.value = matchingIndex;
  }
}

watch(automatic, () => onDateInputChanged(inputDate.value));

function useClock(freeze: boolean) {
  formatIndex.value = formats.findIndex(({ name }) => name === 'Timestamp');
  inputDate.value = freeze ? String(Date.now()) : '';
  automatic.value = true;
}

const validation = useValidation({
  source: inputDate,
  watch: [formatIndex],
  rules: [
    {
      message: '{0}',
      getErrorMessage: () => zh.value ? '该日期与所选格式不匹配。' : 'This date is invalid for this format',
      validator: value =>
        withDefaultOnError(() => {
          if (value === '') {
            return true;
          }

          const maybeDate = formats[formatIndex.value].toDate(value.trim());
          return isDate(maybeDate) && isValid(maybeDate);
        }, false),
    },
  ],
});

function formatDateUsingFormatter(formatter: (date: Date) => string, date?: Date) {
  if (!date || !validation.isValid) {
    return '';
  }

  return withDefaultOnError(() => formatter(date), '');
}
</script>

<template>
  <div>
    <div class="date-input">
      <c-input-text
        v-model:value="inputDate"
        autofocus
        :label="zh ? '日期或时间戳' : 'Date or timestamp'"
        :placeholder="zh ? '输入日期，留空显示当前时间' : 'Leave empty for the live clock'"
        clearable
        test-id="date-time-converter-input"
        :validation="validation"
        @update:value="onDateInputChanged"
      />

      <div>
        <div mb-5px>
          {{ zh ? '输入格式' : 'Input format' }}
        </div>
        <c-select
          v-model:value="formatIndex"
          :placeholder="zh ? '输入格式' : 'Input format'"
          :options="formats.map(({ name }, i) => ({ label: name, value: i }))"
          data-test-id="date-time-converter-format-select"
          @update:value="automatic = false"
        />
      </div>
    </div>
    <div class="clock-actions">
      <label>
        <input v-model="automatic" type="checkbox" data-test-id="date-auto">
        {{ zh ? '自动识别格式' : 'Auto-detect format' }}
      </label>
      <c-button size="small" data-test-id="date-freeze" @click="useClock(true)">
        {{ zh ? '固定当前时间' : 'Freeze now' }}
      </c-button>
      <c-button size="small" :disabled="!inputDate" data-test-id="date-live" @click="useClock(false)">
        {{ zh ? '恢复实时' : 'Resume live clock' }}
      </c-button>
    </div>
    <div class="zone-panel">
      <div>
        <c-select v-model:value="primary" :options="zones" :label="zh ? '时区一' : 'Time zone A'" searchable data-test-id="zone-first" />
        <input-copyable
          :value="worldTime(normalizedDate, primaryFormatter)"
          :label="zh ? '当地时间一' : 'Local time A'" test-id="zone-first-output"
          :multiline="narrow" rows="2"
          placeholder="—" readonly raw-text mt-2
        />
      </div>
      <div>
        <c-select v-model:value="secondary" :options="zones" :label="zh ? '时区二' : 'Time zone B'" searchable data-test-id="zone-second" />
        <input-copyable
          :value="worldTime(normalizedDate, secondaryFormatter)"
          :label="zh ? '当地时间二' : 'Local time B'" test-id="zone-second-output"
          :multiline="narrow" rows="2"
          placeholder="—" readonly raw-text mt-2
        />
      </div>
    </div>

    <input-copyable
      v-for="{ name, fromDate } in formats"
      :key="name"
      :label="name"
      :label-width="narrow ? 'auto' : '150px'"
      :label-position="narrow ? 'top' : 'left'"
      :label-align="narrow ? 'left' : 'right'"
      :multiline="narrow && name === 'JS locale date string'" rows="3"
      :value="formatDateUsingFormatter(fromDate, normalizedDate)"
      :placeholder="zh ? '无法表示该日期' : 'Date unavailable'"
      :test-id="name"
      readonly
      mt-2
    />
  </div>
</template>

<style scoped>
.date-input, .zone-panel {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 12rem);
  gap: .8rem;
}
.clock-actions, .clock-actions label {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: .5rem;
}
.clock-actions { margin-block: 1rem; }
.clock-actions label { min-height: 2rem; cursor: pointer; }
.clock-actions input { accent-color: var(--sf-accent); }
.zone-panel {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20.75rem), 1fr));
  background: var(--sf-soft);
  color: var(--sf-text);
  border-radius: .8rem;
  padding: 1rem;
  margin-bottom: 1.5rem;
}
.zone-panel > div { min-width: 0; }
@media (max-width: 600px) {
  .date-input { grid-template-columns: minmax(0, 1fr); }
}
</style>
