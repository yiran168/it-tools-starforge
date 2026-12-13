<script setup lang="ts">
import { passwordHints } from './password-hints';
import { getPasswordCrackTimeEstimation } from './password-strength-analyser.service';

const { t } = useI18n();
const password = ref('');
const hints = computed(() => passwordHints(password.value));
const crackTimeEstimation = computed(() => getPasswordCrackTimeEstimation({ password: password.value }));

const details = computed(() => [
  {
    label: 'Password length:',
    value: crackTimeEstimation.value.passwordLength,
  },
  {
    label: 'Entropy:',
    value: Math.round(crackTimeEstimation.value.entropy * 100) / 100,
  },
  {
    label: 'Character set size:',
    value: crackTimeEstimation.value.charsetLength,
  },
  {
    label: 'Score:',
    value: `${Math.round(crackTimeEstimation.value.score * 100)} / 100`,
  },
]);
</script>

<template>
  <div flex flex-col gap-3>
    <c-input-text
      v-model:value="password"
      type="password"
      placeholder="Enter a password..."

      clearable raw-text autofocus
      test-id="password-input"
    />

    <c-card text-center>
      <div class="metric-caption">
        Duration to crack this password with brute force
      </div>
      <div text-2xl data-test-id="crack-duration">
        {{ crackTimeEstimation.crackDurationFormatted }}
      </div>
    </c-card>
    <c-card>
      <div v-for="({ label, value }) of details" :key="label" flex gap-3>
        <div class="metric-caption" flex-1 text-right>
          {{ label }}
        </div>
        <div flex-1 text-left>
          {{ value }}
        </div>
      </div>
    </c-card>
    <c-card v-if="password">
      <p>{{ t('toolInterface.passwordHints.length', { count: hints.length, bytes: hints.bytes }) }}</p>
      <p v-if="hints.repeated" role="status">
        {{ t('toolInterface.passwordHints.repeated') }}
      </p>
      <p v-if="hints.ordered" role="status">
        {{ t('toolInterface.passwordHints.ordered') }}
      </p>
      <p class="metric-caption">
        {{ t('toolInterface.passwordHints.advice') }}
      </p>
    </c-card>
    <div class="metric-caption">
      <span font-bold>Note: </span>
      The computed strength is based on the time it would take to crack the password using a brute force approach, it does not take into account the possibility of a dictionary attack.
    </div>
  </div>
</template>

<style scoped>
.metric-caption { color: var(--sf-muted); }
</style>
