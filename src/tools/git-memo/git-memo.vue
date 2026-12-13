<script setup lang="ts">
import { searchRecipes } from './git-memo.service';
import Memo from './git-memo.content.md';
import { useCopy } from '@/composable/copy';

const query = ref('');
const matches = computed(() => searchRecipes(query.value));
const { copy } = useCopy();
</script>

<template>
  <div>
    <c-input-text
      v-model:value="query"
      label="Find a Git command"
      placeholder="Try stash, undo, or diff --staged"
      clearable
      autocomplete="off"
    />
    <p role="status">
      {{ matches.length }} commands found. Replace bracketed placeholders before running a command.
    </p>
    <c-button v-if="!matches.length" @click="query = ''">
      Show all commands
    </c-button>
    <details>
      <summary>How to undo safely</summary>
      <Memo />
    </details>
    <template v-for="({ section, title, command, warning }, index) in matches" :key="command">
      <h2 v-if="section !== matches[index - 1]?.section">
        {{ section }}
      </h2>
      <c-card mb-3>
        <div flex flex-wrap items-center justify-between gap-2>
          <strong>{{ title }}</strong>
          <c-button v-if="!command.includes('--hard')" size="small" :aria-label="`Copy: ${title}`" @click="copy(command)">
            Copy
          </c-button>
        </div>
        <p v-if="warning">
          <strong>Caution:</strong> {{ warning }}
        </p>
        <pre><code>{{ command }}</code></pre>
      </c-card>
    </template>
  </div>
</template>

<style scoped>
summary {
  cursor: pointer;
}

pre {
  margin: 12px 0 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
