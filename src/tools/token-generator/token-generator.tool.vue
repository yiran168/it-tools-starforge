<script setup lang="ts">
import { createToken, normalizedTokenLength, tokenAlphabet } from './token-generator.service';
import { useCopy } from '@/composable/copy';
import { useQueryParam } from '@/composable/queryParams';
import { computedRefreshable } from '@/composable/computedRefreshable';

const length = useQueryParam({ name: 'length', defaultValue: 64 });
const withUppercase = useQueryParam({ name: 'uppercase', defaultValue: true });
const withLowercase = useQueryParam({ name: 'lowercase', defaultValue: true });
const withNumbers = useQueryParam({ name: 'numbers', defaultValue: true });
const withSymbols = useQueryParam({ name: 'symbols', defaultValue: false });
const { t } = useI18n();
const avoidAmbiguous = ref(false);
const error = ref(false);

const options = computed(() => ({
  length: Number(length.value),
  withUppercase: withUppercase.value,
  withLowercase: withLowercase.value,
  withNumbers: withNumbers.value,
  withSymbols: withSymbols.value,
  avoidAmbiguous: avoidAmbiguous.value,
}));
const [token, refreshToken] = computedRefreshable(() => {
  try {
    const value = createToken(options.value);
    return value;
  }
  catch {
    return '';
  }
});
const alphabetSize = computed(() => tokenAlphabet(options.value).length);
watch(token, (value) => {
  error.value = !value && alphabetSize.value > 0 && normalizedTokenLength(options.value.length) > 0;
}, { immediate: true });
const { copy } = useCopy({ source: token, text: t('tools.token-generator.copied') });
</script>

<template>
  <div>
    <c-card>
      <n-form label-placement="left" label-width="140">
        <div flex flex-wrap justify-center>
          <div>
            <n-form-item :label="t('tools.token-generator.uppercase')">
              <n-switch v-model:value="withUppercase" />
            </n-form-item>

            <n-form-item :label="t('tools.token-generator.lowercase')">
              <n-switch v-model:value="withLowercase" />
            </n-form-item>
          </div>

          <div>
            <n-form-item :label="t('tools.token-generator.numbers')">
              <n-switch v-model:value="withNumbers" />
            </n-form-item>

            <n-form-item :label="t('tools.token-generator.symbols')">
              <n-switch v-model:value="withSymbols" />
            </n-form-item>
          </div>
        </div>
      </n-form>

      <label class="token-options">
        <n-switch v-model:value="avoidAmbiguous" :aria-label="t('toolInterface.token.avoidAmbiguous')" />
        <span>{{ t('toolInterface.token.avoidAmbiguous') }}</span>
      </label>
      <p v-if="!alphabetSize" role="status">
        {{ t('toolInterface.token.noAlphabet') }}
      </p>
      <p v-if="error" role="alert">
        {{ t('toolInterface.token.noRandom') }}
      </p>
      <p v-if="alphabetSize > 0" class="token-options">
        {{ t('toolInterface.token.alphabetSize', { count: alphabetSize }) }}
      </p>
      <n-form-item :label="`${t('tools.token-generator.length')} (${length})`" label-placement="left">
        <n-slider v-model:value="length" :step="1" :min="1" :max="512" />
      </n-form-item>

      <c-input-text
        :value="token"
        multiline
        :placeholder="t('tools.token-generator.tokenPlaceholder')"
        readonly
        rows="3"
        autosize
        class="token-display"
      />

      <div mt-5 flex justify-center gap-3>
        <c-button :disabled="!token" @click="copy()">
          {{ t('tools.token-generator.button.copy') }}
        </c-button>
        <c-button @click="refreshToken">
          {{ t('tools.token-generator.button.refresh') }}
        </c-button>
      </div>
    </c-card>
  </div>
</template>

<style scoped lang="less">
.token-options { display: flex; align-items: center; flex-wrap: wrap; gap: .6rem; color: var(--sf-muted); }
::v-deep(.token-display) {
  textarea {
    text-align: center;
  }
}
</style>
