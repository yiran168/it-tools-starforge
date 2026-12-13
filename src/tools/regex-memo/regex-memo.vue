<script setup lang="ts">
import { useThemeVars } from 'naive-ui';
import Memo from './regex-memo.content.md';
import reference from './regex-memo.content.md?raw';
import { filterReference, indexReference } from './regex-memo.service';
import { useCopy } from '@/composable/copy';

const query = ref('');
const rows = indexReference(reference);
const matches = computed(() => filterReference(rows, query.value));
const { copy } = useCopy();

const themeVars = useThemeVars();
</script>

<template>
  <div>
    <c-input-text
      v-model:value="query"
      label="Search expressions or descriptions"
      placeholder="Try digit, named group, or a symbol"
      clearable
      :spellcheck="false"
      autocomplete="off"
    />
    <div v-if="query.trim()">
      <p role="status">
        {{ matches.length }} results. Expression symbols are case-sensitive.
      </p>
      <c-button v-if="!matches.length" @click="query = ''">
        Show complete guide
      </c-button>
      <c-card v-for="{ section, patterns, description } in matches" :key="section + patterns.join()" mb-2>
        <strong>{{ section }}</strong>
        <p>{{ description }}</p>
        <div flex flex-wrap gap-2>
          <c-button
            v-for="pattern of patterns"
            :key="pattern"
            :aria-label="`Copy ${pattern === ' ' ? 'space' : pattern}`"
            @click="copy(pattern)"
          >
            <code>{{ pattern === ' ' ? 'Space' : pattern }}</code>&nbsp;· Copy
          </c-button>
        </div>
      </c-card>
    </div>
    <Memo v-else />
  </div>
</template>

<style lang="less" scoped>
::v-deep(pre) {
  margin: 0;
  padding: 15px 22px;
  background-color: v-bind('themeVars.cardColor');
  border-radius: 4px;
  overflow: auto;
}
::v-deep(table) {
  border-collapse: collapse;
}
::v-deep(table), ::v-deep(td), ::v-deep(th) {
  border: 1px solid v-bind('themeVars.textColor1');
  padding: 5px;
}
::v-deep(a) {
  color: v-bind('themeVars.textColor1');
}
</style>
