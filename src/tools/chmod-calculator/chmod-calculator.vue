<script setup lang="ts">
import { useThemeVars } from 'naive-ui';

import InputCopyable from '../../components/InputCopyable.vue';
import { formatChmodMode, parseChmodMode } from './chmod-mode';

import type { Group, Scope } from './chmod-calculator.types';

const themeVars = useThemeVars();

const scopes: { scope: Scope; title: string }[] = [
  { scope: 'read', title: 'Read (4)' },
  { scope: 'write', title: 'Write (2)' },
  { scope: 'execute', title: 'Execute (1)' },
];
const groups: Group[] = ['owner', 'group', 'public'];
const { t } = useI18n();
const mode = ref(parseChmodMode('000')!);
const pasted = ref('');
const invalidMode = ref(false);

function applyMode() {
  const result = parseChmodMode(pasted.value);
  invalidMode.value = !result;
  if (result) {
    mode.value = result;
  }
}
watch(pasted, () => {
  invalidMode.value = false;
});
const result = computed(() => formatChmodMode(mode.value));
</script>

<template>
  <div>
    <form class="mode-import" @submit.prevent="applyMode">
      <c-input-text
        v-model:value="pasted" :label="t('toolInterface.chmod.importMode')" placeholder="0755 / rwxr-xr-x"
        test-id="chmod-mode" raw-text monospace
      />
      <button type="submit" class="apply-mode">
        {{ t('toolInterface.chmod.applyMode') }}
      </button>
    </form>
    <p v-if="invalidMode" role="alert">
      {{ t('toolInterface.chmod.invalidMode') }}
    </p>
    <n-table :bordered="false" :bottom-bordered="false" single-column class="permission-table">
      <thead>
        <tr>
          <th class="text-center" scope="col" />
          <th class="text-center" scope="col">
            Owner (u)
          </th>
          <th class="text-center" scope="col">
            Group (g)
          </th>
          <th class="text-center" scope="col">
            Public (o)
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="{ scope, title } of scopes" :key="scope">
          <td class="line-header">
            {{ title }}
          </td>
          <td v-for="group of groups" :key="group" class="text-center">
            <!-- <n-switch v-model:value="permissions[group][scope]" /> -->
            <n-checkbox v-model:checked="mode.permissions[group][scope]" :aria-label="`${group} · ${title}`" size="large" />
          </td>
        </tr>
      </tbody>
    </n-table>

    <div class="special-mode" role="group" :aria-label="t('toolInterface.chmod.specialMode')">
      <n-checkbox v-model:checked="mode.setuid">
        setuid
      </n-checkbox>
      <n-checkbox v-model:checked="mode.setgid">
        setgid
      </n-checkbox>
      <n-checkbox v-model:checked="mode.sticky">
        sticky bit
      </n-checkbox>
    </div>
    <div class="octal-result" data-test-id="chmod-octal">
      {{ result.octal }}
    </div>
    <div class="octal-result" data-test-id="chmod-symbolic">
      {{ result.symbolic }}
    </div>

    <InputCopyable :value="`chmod ${result.octal} path`" readonly />
  </div>
</template>

<style lang="less" scoped>
.mode-import { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: .6rem; margin-bottom: .8rem; }
.apply-mode {
  font: inherit;
  background: var(--sf-soft);
  color: var(--sf-text);
  border: 1px solid var(--sf-line);
  border-radius: .55rem;
  padding: .45rem .65rem;
  cursor: pointer;
}
.special-mode { display: flex; flex-wrap: wrap; gap: .6rem 1rem; margin: .8rem 0; }

.octal-result {
  text-align: center;
  font-size: 50px;
  font-family: monospace;
  color: v-bind('themeVars.primaryColor');
  margin: 20px 0;
}
.permission-table {
  td,
  th {
    padding: 15px;

    @media screen and (max-width: 600px) {
      padding: 5px;
    }
  }
}
.line-header {
  font-weight: bold;
  text-align: right;
  max-width: 80px;
}
.text-center {
  text-align: center;
}
</style>
