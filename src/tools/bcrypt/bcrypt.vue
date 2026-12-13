<script setup lang="ts">
import { compare, hash } from 'bcryptjs';
import { bcryptCost, maxInteractiveCost, utf8PasswordBytes } from './bcrypt-input';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const input = ref('');
const cost = ref<number | null>(10);
const hashed = ref('');
const generating = ref(false);
const generationFailed = ref(false);
const { copy } = useCopy({ source: hashed });
const inputTooLong = computed(() => utf8PasswordBytes(input.value) > 72);
const costIsValid = computed(() => Number.isInteger(cost.value) && cost.value! >= 4 && cost.value! <= maxInteractiveCost);

const compareString = ref('');
const compareHash = ref('');
const compareMatch = ref<boolean>();
const checking = ref(false);
const compareFailed = ref(false);
const verifyCost = computed(() => bcryptCost(compareHash.value));
const compareTooLong = computed(() => utf8PasswordBytes(compareString.value) > 72);
let hashAttempt = 0;
let compareAttempt = 0;

watch([input, cost], () => {
  hashAttempt++;
  hashed.value = '';
  generationFailed.value = false;
});
watch([compareString, compareHash], () => {
  compareAttempt++;
  compareMatch.value = undefined;
  compareFailed.value = false;
});

async function generate() {
  if (generating.value || inputTooLong.value || !costIsValid.value || cost.value === null) {
    return;
  }
  const id = ++hashAttempt;
  generating.value = true;
  generationFailed.value = false;
  try {
    const result = await hash(input.value, cost.value);
    if (id === hashAttempt) {
      hashed.value = result;
    }
  }
  catch {
    if (id === hashAttempt) {
      generationFailed.value = true;
    }
  }
  finally {
    generating.value = false;
  }
}

async function verify() {
  if (checking.value || compareTooLong.value || verifyCost.value === undefined || verifyCost.value > maxInteractiveCost) {
    return;
  }
  const id = ++compareAttempt;
  checking.value = true;
  compareFailed.value = false;
  try {
    const match = await compare(compareString.value, compareHash.value.trim());
    if (id === compareAttempt) {
      compareMatch.value = match;
    }
  }
  catch {
    if (id === compareAttempt) {
      compareFailed.value = true;
    }
  }
  finally {
    checking.value = false;
  }
}
</script>

<template>
  <c-card :title="t('toolInterface.bcrypt.hashTitle')">
    <c-input-text
      v-model:value="input" type="password" raw-text :label="t('toolInterface.bcrypt.input')"
      :placeholder="t('toolInterface.bcrypt.input')" test-id="bcrypt-input"
    />
    <p class="bcrypt-caption">
      {{ t('toolInterface.bcrypt.bytes', { count: utf8PasswordBytes(input) }) }}
    </p>
    <p v-if="inputTooLong" role="alert">
      {{ t('toolInterface.bcrypt.tooLong') }}
    </p>
    <n-form-item :label="t('toolInterface.bcrypt.cost')">
      <n-input-number v-model:value="cost" :min="4" :max="maxInteractiveCost" w-full />
    </n-form-item>
    <div class="bcrypt-buttons">
      <c-button :disabled="generating || inputTooLong || !costIsValid" @click="generate">
        {{ t(generating ? 'toolInterface.bcrypt.wait' : 'toolInterface.bcrypt.generate') }}
      </c-button>
      <c-button :disabled="!hashed" @click="copy()">
        {{ t('toolInterface.bcrypt.copy') }}
      </c-button>
    </div>
    <p v-if="generationFailed" role="alert">
      {{ t('toolInterface.bcrypt.failed') }}
    </p>
    <c-input-text :value="hashed" test-id="bcrypt-output" :label="t('toolInterface.bcrypt.hashResult')" multiline rows="2" readonly raw-text monospace />
  </c-card>

  <c-card :title="t('toolInterface.bcrypt.verifyTitle')">
    <c-input-text v-model:value="compareString" type="password" raw-text :label="t('toolInterface.bcrypt.input')" />
    <c-input-text v-model:value="compareHash" raw-text :label="t('toolInterface.bcrypt.hashInput')" />
    <p v-if="compareTooLong" role="alert">
      {{ t('toolInterface.bcrypt.tooLong') }}
    </p>
    <p v-else-if="compareHash.trim() && verifyCost === undefined" role="alert">
      {{ t('toolInterface.bcrypt.badHash') }}
    </p>
    <p v-else-if="verifyCost !== undefined && verifyCost > maxInteractiveCost" role="alert">
      {{ t('toolInterface.bcrypt.expensive', { cost: maxInteractiveCost }) }}
    </p>
    <div class="bcrypt-buttons">
      <c-button :disabled="checking || compareTooLong || verifyCost === undefined || verifyCost > maxInteractiveCost" @click="verify">
        {{ t(checking ? 'toolInterface.bcrypt.wait' : 'toolInterface.bcrypt.verify') }}
      </c-button>
    </div>
    <p v-if="compareFailed" role="alert">
      {{ t('toolInterface.bcrypt.failed') }}
    </p>
    <p v-if="compareMatch !== undefined" role="status">
      {{ t(compareMatch ? 'toolInterface.bcrypt.match' : 'toolInterface.bcrypt.noMatch') }}
    </p>
  </c-card>
</template>

<style scoped>
.bcrypt-caption { color: var(--sf-muted); }
.bcrypt-buttons { display: flex; gap: .55rem; flex-wrap: wrap; margin-block: .65rem; }
</style>
