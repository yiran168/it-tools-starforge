<script setup lang="ts">
import { basicAuthorizationToken } from './basic-auth';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const username = ref('');
const password = ref('');
const token = computed(() => basicAuthorizationToken(username.value, password.value));
const header = computed(() => token.value ? `Authorization: Basic ${token.value}` : '');

const { copy } = useCopy({ source: header, text: 'Header copied to the clipboard' });
const { copy: copyToken } = useCopy({ source: () => token.value ?? '' });
</script>

<template>
  <div>
    <c-input-text v-model:value="username" label="Username" placeholder="Your username..." clearable raw-text mb-5 />
    <c-input-text
      v-model:value="password"
      label="Password"
      placeholder="Your password..."
      clearable
      raw-text
      mb-2
      type="password"
    />

    <p v-if="!token" role="alert">
      {{ t('toolInterface.digests.invalidUsername') }}
    </p>
    <p class="basic-warning">
      {{ t('toolInterface.digests.basicWarning') }}
    </p>
    <c-card>
      <n-statistic label="Authorization header:" class="header">
        <div class="header-output" data-test-id="basic-header">
          {{ header }}
        </div>
      </n-statistic>
    </c-card>
    <div mt-5 flex flex-wrap justify-center gap-2>
      <c-button :disabled="!token" @click="copy()">
        Copy header
      </c-button>
      <c-button :disabled="!token" @click="copyToken()">
        {{ t('toolInterface.digests.copyToken') }}
      </c-button>
    </div>
  </div>
</template>

<style lang="less" scoped>
.basic-warning { color: var(--sf-muted); }
.header-output { max-width: 100%; white-space: normal; overflow-wrap: anywhere; }

::v-deep(.n-statistic-value__content) {
  font-family: monospace;
  font-size: 17px !important;
  white-space: nowrap;
}
</style>
