<script setup lang="ts">
import { Plus, Trash } from '@vicons/tabler';
import { useStorage } from '@vueuse/core';
import type { Suite } from './benchmark-builder.models';

import { arrayToMarkdownTable, rankSuites } from './benchmark-builder.models';
import DynamicValues from './dynamic-values.vue';
import { useCopy } from '@/composable/copy';

const suites = useStorage<Suite[]>('benchmark-builder:suites', [
  { title: 'Suite 1', data: [5, 10] },
  { title: 'Suite 2', data: [8, 12] },
]);

const unit = useStorage('benchmark-builder:unit', '');

const round = (v: number) => Math.round(v * 1000) / 1000;

const higherIsBetter = useStorage('benchmark-builder:higher-is-better', false);
const results = computed(() => {
  const cleanUnit = unit.value.trim();
  const ranked = rankSuites(suites.value, higherIsBetter.value);
  return ranked.map(({ mean, median, variance, size, title }, index) => {
    const best = ranked[0].mean;
    const delta = mean - best;
    const ratio = best > 0 && mean >= 0 ? `; ×${round(mean / best)}` : '';
    const comparison = delta === 0 ? '' : ` (${delta > 0 ? '+' : ''}${round(delta)}${cleanUnit}${ratio})`;

    return {
      position: index + 1,
      title,
      size,
      mean: `${round(mean)}${cleanUnit}${comparison}`,
      median: `${round(median)}${cleanUnit}`,
      variance: `${round(variance)}${cleanUnit}${cleanUnit ? '²' : ''}`,
    };
  });
});

const { copy } = useCopy({ createToast: false });

const header = {
  position: 'Position',
  title: 'Suite',
  size: 'Samples',
  mean: 'Mean',
  median: 'Median',
  variance: 'Variance',
};

function copyAsMarkdown() {
  copy(arrayToMarkdownTable({ data: results.value, headerMap: header }));
}

function copyAsBulletList() {
  const bulletList = results.value
    .flatMap(({ title, ...sections }) => {
      return [
        ` - ${title}`,
        ...Object.entries(sections).map(
          ([key, value]) => `    - ${header[key as keyof typeof header] ?? key}: ${value}`,
        ),
      ];
    })
    .join('\n');

  copy(bulletList);
}
</script>

<template>
  <n-scrollbar style="flex: 1" x-scrollable>
    <div mb-5 flex flex-1 flex-nowrap justify-center gap-12px>
      <div v-for="(suite, index) of suites" :key="index">
        <c-card style="width: 294px">
          <c-input-text
            v-model:value="suite.title"
            label-position="left"
            label="Suite name"
            placeholder="Suite name..."
            clearable
          />

          <n-divider />
          <n-form-item label="Suite values" :show-feedback="false">
            <DynamicValues v-model:values="suite.data" />
          </n-form-item>
        </c-card>

        <div flex justify-center>
          <c-button v-if="suites.length > 1" variant="text" @click="suites.splice(index, 1)">
            <n-icon :component="Trash" depth="3" mr-2 size="18" />
            Delete suite
          </c-button>
          <c-button
            variant="text"
            @click="suites.splice(index + 1, 0, { data: [null], title: `Suite ${suites.length + 1}` })"
          >
            <n-icon :component="Plus" depth="3" mr-2 size="18" />
            Add suite
          </c-button>
        </div>
      </div>
    </div>
  </n-scrollbar>

  <div style="flex: 0 0 100%">
    <div style="max-width: 860px; margin: 0 auto">
      <div mx-auto max-w-sm flex justify-center gap-3>
        <c-input-text v-model:value="unit" placeholder="Unit (eg: ms)" label="Unit" label-position="left" mb-4 />

        <c-button
          @click="
            suites = [
              { title: 'Suite 1', data: [] },
              { title: 'Suite 2', data: [] },
            ]
          "
        >
          Reset suites
        </c-button>
      </div>

      <div mb-3 flex items-center justify-center gap-2>
        <n-switch v-model:value="higherIsBetter" aria-label="Rank higher means first" />
        {{ higherIsBetter ? 'Higher mean wins (throughput)' : 'Lower mean wins (latency)' }}
      </div>
      <p v-if="results.length !== suites.length" text-center role="status">
        Add at least one measurement to a suite to include it in the ranking.
      </p>
      <c-table v-if="results.length" :data="results" :headers="header" description="Benchmark comparison" />

      <div v-if="results.length" mt-5 flex flex-wrap justify-center gap-3>
        <c-button @click="copyAsMarkdown()">
          Copy as markdown table
        </c-button>
        <c-button @click="copyAsBulletList()">
          Copy as bullet list
        </c-button>
      </div>
    </div>
  </div>
</template>
