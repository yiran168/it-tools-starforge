<script setup lang="ts">
import { diffOptions } from './text-diff.service';
import { useStyleStore } from '@/stores/style.store';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const compareSpaces = ref(false);
const compact = ref(false);
const wrap = ref(useStyleStore().isSmallScreen);
const options = computed(() => diffOptions({
  compareSpaces: compareSpaces.value,
  wrap: wrap.value,
  compact: compact.value,
  zh: zh.value,
}));
</script>

<template>
  <div w-full>
    <div mb-3 flex flex-wrap gap-3>
      <n-checkbox v-model:checked="compareSpaces">
        {{ zh ? '比较行首和行尾空白' : 'Compare leading and trailing whitespace' }}
      </n-checkbox>
      <n-checkbox v-model:checked="wrap">
        {{ zh ? '长行自动换行' : 'Wrap long lines' }}
      </n-checkbox>
      <n-checkbox v-model:checked="compact">
        {{ zh ? '折叠相同区域' : 'Collapse unchanged regions' }}
      </n-checkbox>
    </div>
    <c-card w-full important:pa-0>
      <c-diff-editor :options="options" />
    </c-card>
  </div>
</template>
