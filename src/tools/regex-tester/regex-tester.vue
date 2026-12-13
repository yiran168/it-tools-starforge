<script setup lang="ts">
import RandExp from 'randexp';
import { render } from '@regexper/render';
import type { ShadowRootExpose } from 'vue-shadow-dom';
import { matchRegex, supportsFlag } from './regex-tester.service';
import { useCopy } from '@/composable/copy';
import { useValidation } from '@/composable/validation';
import { useQueryParamOrStorage } from '@/composable/queryParams';

const regex = useQueryParamOrStorage({ name: 'regex', storageName: 'regex-tester:regex', defaultValue: '' });
const text = ref('');
const global = ref(true);
const ignoreCase = ref(false);
const multiline = ref(false);
const dotAll = ref(true);
const unicodeMode = ref<'u' | 'v' | ''>('u');
const unicode = computed({
  get: () => unicodeMode.value === 'u',
  set: (checked: boolean) => { unicodeMode.value = checked ? 'u' : ''; },
});
const unicodeSets = computed({
  get: () => unicodeMode.value === 'v',
  set: (checked: boolean) => { unicodeMode.value = checked ? 'v' : ''; },
});
const supportsSets = supportsFlag('v');
const { copy } = useCopy();
const flags = computed(() => [
  global.value && 'g',
  ignoreCase.value && 'i',
  multiline.value && 'm',
  dotAll.value && 's',
  unicodeMode.value,
].filter(Boolean).join(''));
const visualizerSVG = ref<ShadowRootExpose>();

const regexValidation = useValidation({
  source: regex,
  watch: [flags],
  rules: [
    {
      message: 'Invalid regex: {0}',
      validator: value => new RegExp(value, flags.value),
      getErrorMessage: (value) => {
        const _ = new RegExp(value, flags.value);
        return '';
      },
    },
  ],
});
const matchLimit = 200;
const preview = computed(() => {
  if (!regexValidation.isValid) {
    return [];
  }
  try {
    return matchRegex(regex.value, text.value, flags.value, matchLimit + 1);
  }
  catch {
    return [];
  }
});
const results = computed(() => preview.value.slice(0, matchLimit));
const truncated = computed(() => preview.value.length > matchLimit);
function copyResults() {
  copy(JSON.stringify({ flags: flags.value, truncated: truncated.value, matches: results.value }, null, 2));
}

const sample = computed(() => {
  if (!regexValidation.isValid || !regex.value) {
    return '';
  }
  try {
    const randexp = new RandExp(new RegExp(regex.value.replace(/\(\?\<[^\>]*\>/g, '(?:')));
    return randexp.gen();
  }
  catch (_) {
    return '';
  }
});

watchEffect(
  async (onCleanup) => {
    let active = true;
    onCleanup(() => { active = false; });
    const regexValue = regex.value;
    // shadow root is required:
    // @regexper/render append a <defs><style> that broke svg transparency of icons in the whole site
    const visualizer = visualizerSVG.value?.shadow_root;
    if (visualizer) {
      while (visualizer.lastChild) {
        visualizer.removeChild(visualizer.lastChild);
      }
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      try {
        await render(regexValue, svg);
      }
      catch (_) {
      }
      if (active) {
        visualizer.appendChild(svg);
      }
    }
  },
);
</script>

<template>
  <div max-w-600px>
    <c-card title="Regex" mb-1>
      <c-input-text
        v-model:value="regex"
        label="Regex to test:"
        placeholder="Put the regex to test"
        multiline
        raw-text
        :spellcheck="false"
        rows="3"
        :validation="regexValidation"
      />
      <router-link target="_blank" to="/regex-memo" mb-1 mt-1>
        See Regular Expression Cheatsheet
      </router-link>
      <n-space>
        <n-checkbox v-model:checked="global">
          <span title="Global search">Global search. (<code>g</code>)</span>
        </n-checkbox>
        <n-checkbox v-model:checked="ignoreCase">
          <span title="Case-insensitive search">Case-insensitive search. (<code>i</code>)</span>
        </n-checkbox>
        <n-checkbox v-model:checked="multiline">
          <span title="Allows ^ and $ to match next to newline characters.">Multiline(<code>m</code>)</span>
        </n-checkbox>
        <n-checkbox v-model:checked="dotAll">
          <span title="Allows . to match newline characters.">Singleline(<code>s</code>)</span>
        </n-checkbox>
        <n-checkbox v-model:checked="unicode">
          <span title="Unicode; treat a pattern as a sequence of Unicode code points.">Unicode(<code>u</code>)</span>
        </n-checkbox>
        <n-checkbox v-model:checked="unicodeSets" :disabled="!supportsSets">
          <span title="An upgrade to the u mode with more Unicode features.">Unicode Sets (<code>v</code>)</span>
        </n-checkbox>
      </n-space>

      <p v-if="!supportsSets">
        Unicode Sets (v) is unavailable in this browser.
      </p>
      <p>Active flags: <code>{{ flags || 'None' }}</code>. Unicode modes u and v are mutually exclusive.</p>
      <n-divider />

      <c-input-text
        v-model:value="text"
        label="Text to match:"
        placeholder="Put the text to match"
        multiline
        raw-text
        :spellcheck="false"
        rows="5"
      />
    </c-card>

    <c-card title="Matches" mb-1 mt-3>
      <div role="status">
        <span v-if="!regexValidation.isValid">Correct the expression above to see matches.</span>
        <span v-else-if="!regex || !text">Enter an expression and text to test.</span>
        <span v-else-if="truncated">Showing and exporting only the first {{ matchLimit }} matches.</span>
        <span v-else>{{ results.length }} {{ results.length === 1 ? 'match' : 'matches' }}</span>
      </div>
      <template v-if="results.length">
        <div my-3 flex flex-wrap gap-2>
          <c-button @click="copyResults">
            Copy matches as JSON
          </c-button>
        </div>
        <p>Offsets count UTF-16 units from zero. The end is exclusive. Quoted values show whitespace escapes.</p>
        <div v-for="match of results" :key="match.index" class="match">
          <div flex flex-wrap items-center justify-between gap-2>
            <strong>Match [{{ match.index }}, {{ match.index + match.value.length }})</strong>
            <c-button
              v-if="match.value.length"
              size="small"
              :aria-label="`Copy raw match at ${match.index}`"
              @click="copy(match.value)"
            >
              Copy raw value
            </c-button>
          </div>
          <code>{{ JSON.stringify(match.value) }}</code>
          <div v-for="group of match.groups" :key="`group-${group.name}`">
            <strong>{{ group.name }}</strong>:
            <code>{{ group.value === null ? 'Not matched' : JSON.stringify(group.value) }}</code>
            <span v-if="group.start !== null"> [{{ group.start }}, {{ group.end }})</span>
          </div>
          <div v-for="capture of match.captures" :key="capture.name">
            Capture {{ capture.name }}:
            <code>{{ capture.value === null ? 'Not matched' : JSON.stringify(capture.value) }}</code>
            <span v-if="capture.start !== null"> [{{ capture.start }}, {{ capture.end }})</span>
          </div>
        </div>
      </template>
    </c-card>

    <c-card v-if="sample" title="Generated sample (approximate)" mt-3>
      <pre style="white-space: pre-wrap; word-break: break-all;">{{ sample }}</pre>
    </c-card>

    <c-card title="Regex Diagram" style="overflow-x: scroll;" mt-3>
      <shadow-root ref="visualizerSVG">
&#xa0;
      </shadow-root>
    </c-card>
  </div>
</template>

<style scoped>
.match {
  overflow-wrap: anywhere;
  border-top: 1px solid #8886;
  padding: 12px 0;
}

.match code {
  white-space: pre-wrap;
}
</style>
