<script setup lang="ts">
import { codesByCategories } from './http-status-codes.constants';
import { useFuzzySearch } from '@/composable/fuzzySearch';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const search = ref('');
const family = ref('');
const query = computed(() => search.value.trim());
const categories = computed(() => codesByCategories.filter(({ category }) => !family.value || category === family.value));
const data = computed(() => categories.value.flatMap(({ codes, category }) => codes.map(code => ({ ...code, category }))));
const { searchResult } = useFuzzySearch({
  search: query,
  data,
  options: {
    keys: [{ name: 'code', weight: 3 }, { name: 'name', weight: 2 }, 'description', 'category'],
  },
});

const codesByCategoryFiltered = computed(() => {
  if (!query.value) {
    return categories.value;
  }
  const prefix = query.value.match(/^(\d{1,3})x{0,2}$/i);
  const codes = prefix
    ? data.value.filter(({ code }) => String(code).startsWith(prefix[1]))
    : searchResult.value;
  return [{ category: zh.value ? '搜索结果' : 'Search results', codes }];
});
const count = computed(() => codesByCategoryFiltered.value.reduce((total, group) => total + group.codes.length, 0));
</script>

<template>
  <div>
    <c-input-text
      v-model:value="search" :placeholder="zh ? '搜索状态码或名称，如 404、4xx、Not Found' : 'Search HTTP status: 404, 4xx, Not Found…'"
      autofocus raw-text clearable mb-3 test-id="status-search"
    />
    <div class="mb-3 flex flex-wrap gap-2">
      <c-button :aria-pressed="!family" :type="!family ? 'primary' : 'default'" @click="family = ''">
        {{ zh ? '全部' : 'All' }}
      </c-button>
      <c-button
        v-for="{ category } in codesByCategories" :key="category"
        :aria-pressed="family === category" :type="family === category ? 'primary' : 'default'" @click="family = category"
      >
        {{ category.slice(0, 3) }}
      </c-button>
    </div>
    <p role="status">
      {{ zh ? '匹配数量' : 'Matches' }}: {{ count }}
    </p>
    <c-button v-if="!count" @click="search = ''; family = ''">
      {{ zh ? '重置筛选' : 'Reset filters' }}
    </c-button>
    <div v-for="{ codes, category } of codesByCategoryFiltered" :key="category" mb-8>
      <div v-if="codes.length" mb-2 text-xl>
        {{ category }}
      </div>
      <c-card v-for="{ code, description, name, type } of codes" :key="code" mb-2>
        <div text-lg font-bold>
          {{ code }} {{ name }}
        </div>
        <div op-70>
          {{ description }} {{ type !== 'HTTP' ? `For ${type}.` : '' }}
        </div>
      </c-card>
    </div>
  </div>
</template>
