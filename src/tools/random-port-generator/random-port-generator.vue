<script setup lang="ts">
import { generatePort, isValidPortRange } from './random-port-generator.model';
import { useCopy } from '@/composable/copy';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const min = ref<number | null>(1024);
const max = ref<number | null>(65535);
const port = ref('');

function refreshPort() {
  port.value = min.value !== null && max.value !== null && isValidPortRange(min.value, max.value)
    ? String(generatePort(min.value, max.value))
    : '';
}

watch([min, max], refreshPort, { immediate: true });

const { copy } = useCopy({ source: port, text: 'Port copied to the clipboard' });
</script>

<template>
  <c-card>
    <div class="bounds">
      <label>
        {{ zh ? '最小端口' : 'Minimum port' }}
        <n-input-number v-model:value="min" data-test-id="port-min" :show-button="false" />
      </label>
      <label>
        {{ zh ? '最大端口' : 'Maximum port' }}
        <n-input-number v-model:value="max" data-test-id="port-max" :show-button="false" />
      </label>
    </div>
    <div flex flex-wrap justify-center gap-2>
      <c-button v-for="start in [1024, 49152]" :key="start" size="small" @click="min = start; max = 65535">
        {{ start }}–65535
      </c-button>
    </div>
    <div v-if="port" class="port" data-test-id="random-port" aria-live="polite">
      {{ port }}
    </div>
    <p v-else role="alert">
      {{ zh ? '请输入整数：1 ≤ 最小端口 ≤ 最大端口 ≤ 65535。' : 'Use integers: 1 ≤ minimum ≤ maximum ≤ 65535.' }}
    </p>
    <div flex justify-center gap-3>
      <c-button :disabled="!port" @click="copy()">
        Copy
      </c-button>
      <c-button :disabled="!port" @click="refreshPort">
        Refresh
      </c-button>
    </div>
    <p>
      {{ zh ? '仅在本地随机生成，不检查端口是否可用。' : 'Generated locally. Port availability is not checked.' }}
    </p>
  </c-card>
</template>

<style lang="less" scoped>
.bounds { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .75rem; margin-bottom: .75rem; }
p { text-align: center; margin: 1rem 0 0; }
p[role="alert"] { margin-bottom: 1rem; }
.port {
  text-align: center;
  font-size: 26px;
  font-weight: 400;
  margin: 10px 0 25px;
}
</style>
