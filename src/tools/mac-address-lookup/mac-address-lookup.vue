<script setup lang="ts">
import { normalizeMacLookup } from './mac-lookup';
import { useCopy } from '@/composable/copy';

const { t, locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const macAddress = ref('20:37:06:12:34:56');
const query = computed(() => normalizeMacLookup(macAddress.value));
const lookupPrefix = computed(() => query.value && !query.value.local && !query.value.multicast ? query.value.prefix : '');
const vendors = shallowRef<Record<string, string>>();
const state = ref<'idle' | 'loading' | 'failed'>('idle');
let pending: Promise<void> | undefined;

function loadVendors() {
  if (vendors.value || pending) {
    return;
  }
  state.value = 'loading';
  pending = import('oui-data').then(({ default: data }) => {
    vendors.value = data as Record<string, string>;
    state.value = 'idle';
  }).catch(() => {
    state.value = 'failed';
  }).finally(() => {
    pending = undefined;
  });
}

watch(lookupPrefix, (prefix) => {
  if (prefix && state.value === 'idle') {
    loadVendors();
  }
}, { immediate: true });

const details = computed<string | undefined>(() => lookupPrefix.value ? vendors.value?.[lookupPrefix.value] : undefined);

function retry() {
  window.location.reload();
}

const { copy } = useCopy({ source: () => details.value ?? '', text: 'Vendor info copied to the clipboard' });
</script>

<template>
  <div>
    <c-input-text
      v-model:value="macAddress"
      :label="t('toolInterface.macLookup.address')"
      size="large"
      placeholder="20:37:06 / 2037.0612.3456"
      clearable
      autocomplete="off"
      autocorrect="off"
      autocapitalize="off"
      spellcheck="false"
      test-id="mac-vendor-input"
      mb-5
    />

    <p v-if="macAddress.trim() && !query" role="alert">
      {{ t('toolInterface.macLookup.invalid') }}
    </p>
    <p v-if="query" class="mac-flags" data-test-id="mac-normalized">
      {{ query.address }} · {{ t(query.multicast ? 'toolInterface.macLookup.multicast' : 'toolInterface.macLookup.unicast') }}
    </p>
    <div mb-5px>
      {{ t('toolInterface.macLookup.vendor') }}
    </div>
    <c-card mb-5>
      <div v-if="details">
        <div v-for="(detail, index) of details.split('\n')" :key="index">
          {{ detail }}
        </div>
      </div>

      <div v-else-if="lookupPrefix && state === 'loading'" role="status">
        {{ zh ? '正在加载本地厂商数据库…' : 'Loading the vendor database…' }}
      </div>
      <div v-else-if="lookupPrefix && state === 'failed'">
        <p role="status">
          {{ zh ? '暂时无法加载厂商数据库，地址格式检查仍可用。刷新后需重新输入地址。' : 'The vendor database is unavailable. Address validation still works. Reloading clears your current input.' }}
        </p>
        <c-button @click="retry">
          {{ zh ? '刷新重试' : 'Reload and retry' }}
        </c-button>
      </div>
      <div v-else class="mac-flags">
        {{ t(!query ? 'toolInterface.macLookup.enter' : query.local ? 'toolInterface.macLookup.local' : query.multicast ? 'toolInterface.macLookup.group' : 'toolInterface.macLookup.unknown') }}
      </div>
    </c-card>

    <div flex justify-center>
      <c-button :disabled="!details" @click="copy()">
        {{ t('toolInterface.macLookup.copy') }}
      </c-button>
    </div>
  </div>
</template>

<style scoped>
.mac-flags { color: var(--sf-muted); overflow-wrap: anywhere; }
</style>
