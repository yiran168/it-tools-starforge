<script setup lang="ts">
import cronstrue from 'cronstrue';
import { useNow } from '@vueuse/core';
import { expandSchedule, macros, upcomingUtc } from './crontab-generator.service';
import { useCopy } from '@/composable/copy';
import { useStyleStore } from '@/stores/style.store';

function isCronValid(v: string) {
  return Boolean(expandSchedule(v));
}

const styleStore = useStyleStore();

const cron = ref('40 * * * *');
const cronstrueConfig = reactive({
  verbose: true,
  dayOfWeekStartIndexZero: true,
  use24HourTimeFormat: true,
  throwExceptionOnParseError: true,
});

const helpers = [
  {
    symbol: '*',
    meaning: 'Any value',
    example: '* * * * *',
    equivalent: 'Every minute',
  },
  {
    symbol: '-',
    meaning: 'Range of values',
    example: '1-10 * * * *',
    equivalent: 'Minutes 1 through 10',
  },
  {
    symbol: ',',
    meaning: 'List of values',
    example: '1,10 * * * *',
    equivalent: 'At minutes 1 and 10',
  },
  {
    symbol: '/',
    meaning: 'Step values',
    example: '*/10 * * * *',
    equivalent: 'Every 10 minutes',
  },
  ...Array.from(macros, ([symbol, expression]) => ({
    symbol,
    meaning: symbol === '@reboot' ? 'Run at startup' : cronstrue.toString(expression),
    example: symbol,
    equivalent: symbol === '@reboot' ? 'No fixed time' : expression,
  })),
];

const presets = [
  { label: 'Every 15 minutes', value: '*/15 * * * *' },
  { label: 'Weekdays at 09:00', value: '0 9 * * 1-5' },
  { label: 'Monthly', value: '@monthly' },
];

function applyPreset(value: string) {
  cronstrueConfig.dayOfWeekStartIndexZero = true;
  cron.value = value;
}

const now = useNow({ interval: 10000 });
const expression = computed(() => expandSchedule(cron.value));
const { copy } = useCopy({ source: expression });
const preview = computed(() => cronstrueConfig.dayOfWeekStartIndexZero || cron.value.trim().startsWith('@')
  ? upcomingUtc(expression.value, now.value)
  : null);
const cronString = computed(() => {
  if (!expression.value) {
    return '';
  }
  if (expression.value === '@reboot') {
    return 'Run at startup';
  }
  try {
    return cronstrue.toString(expression.value, {
      ...cronstrueConfig,
      dayOfWeekStartIndexZero: cron.value.trim().startsWith('@') || cronstrueConfig.dayOfWeekStartIndexZero,
    });
  }
  catch {
    return 'Could not describe this schedule.';
  }
});

const cronValidationRules = [
  {
    validator: (value: string) => isCronValid(value),
    message: 'This cron is invalid',
  },
];
</script>

<template>
  <c-card>
    <div mx-auto max-w-sm>
      <c-input-text
        v-model:value="cron"
        aria-label="Cron schedule"
        size="large"
        placeholder="* * * * *"
        :validation-rules="cronValidationRules"
        mb-3
      />
    </div>

    <div flex flex-wrap justify-center gap-2>
      <c-button v-for="preset in presets" :key="preset.value" @click="applyPreset(preset.value)">
        {{ preset.label }}
      </c-button>
    </div>
    <div class="cron-string">
      {{ cronString }}
    </div>

    <div v-if="expression" text-center>
      <div flex flex-wrap items-center justify-center gap-2>
        <code class="expression">{{ expression }}</code>
        <c-button @click="copy()">
          Copy expression
        </c-button>
      </div>
      <template v-if="preview">
        <p>{{ preview.length ? 'Upcoming runs in UTC (Unix cron)' : 'No matching dates in the next 16 years.' }}</p>
        <div v-for="run of preview" :key="run.getTime()">
          <code>{{ run.toISOString().slice(0, 16).replace('T', ' ') }}</code>
        </div>
      </template>
      <p v-else-if="expression !== '@reboot'">
        Preview requires five numeric fields with Sunday = 0. Use ranges or * for steps.
      </p>
    </div>
    <n-divider />

    <div flex justify-center>
      <n-form :show-feedback="false" label-width="170" label-placement="left">
        <n-form-item label="Verbose">
          <n-switch v-model:value="cronstrueConfig.verbose" />
        </n-form-item>
        <n-form-item label="Use 24 hour time format">
          <n-switch v-model:value="cronstrueConfig.use24HourTimeFormat" />
        </n-form-item>
        <n-form-item label="Days start at 0">
          <n-switch v-model:value="cronstrueConfig.dayOfWeekStartIndexZero" />
        </n-form-item>
      </n-form>
    </div>
  </c-card>
  <c-card>
    <pre>
┌──────────── [optional] seconds (0 - 59)
| ┌────────── minute (0 - 59)
| | ┌──────── hour (0 - 23)
| | | ┌────── day of month (1 - 31)
| | | | ┌──── month (1 - 12) OR jan,feb,mar,apr ...
| | | | | ┌── day of week (0 - 6, sunday=0) OR sun,mon ...
| | | | | |
* * * * * * command</pre>

    <div v-if="styleStore.isSmallScreen">
      <c-card v-for="{ symbol, meaning, example, equivalent } in helpers" :key="symbol" mb-3 important:border-none>
        <div>
          Symbol: <strong>{{ symbol }}</strong>
        </div>
        <div>
          Meaning: <strong>{{ meaning }}</strong>
        </div>
        <div>
          Example:
          <strong><code>{{ example }}</code></strong>
        </div>
        <div>
          Equivalent: <strong>{{ equivalent }}</strong>
        </div>
      </c-card>
    </div>

    <c-table v-else :data="helpers" />
  </c-card>
</template>

<style lang="less" scoped>
::v-deep(input) {
  font-size: 30px;
  font-family: monospace;
  padding: 5px;
  text-align: center;
}

.expression, .cron-string {
  overflow-wrap: anywhere;
}

.cron-string {
  text-align: center;
  font-size: 22px;
  opacity: 0.8;
  margin: 5px 0 15px;
}

pre {
  overflow: auto;
  padding: 10px 0;
}
</style>
