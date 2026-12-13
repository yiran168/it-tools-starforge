<script lang="ts" setup>
import { stringifyJson } from '../../json-viewer/json-data';
import WorkbenchOutput from '../../workbench-output.vue';
import { diff, jsonPatch } from '../json-diff.models';
import { DiffRootViewer } from './diff-viewer.models';
import { useAppTheme } from '@/ui/theme/themes';

const props = defineProps<{ leftJson: unknown; rightJson: unknown }>();
const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const exportPatch = ref(false);
const guardEdits = ref(false);
const onlyShowDifferences = ref(false);
const { leftJson, rightJson } = toRefs(props);
const appTheme = useAppTheme();

const result = computed(() =>
  diff(leftJson.value, rightJson.value, { onlyShowDifferences: onlyShowDifferences.value }),
);

const showResults = computed(() => leftJson.value !== undefined && rightJson.value !== undefined);
const jsonAreTheSame = computed(() => result.value.status === 'unchanged');
const operations = computed(() => jsonPatch(result.value));
const counts = computed(() => {
  const totals = { add: 0, remove: 0, replace: 0, test: 0 };
  for (const operation of operations.value) {
    totals[operation.op]++;
  }
  return totals;
});
const patch = computed(() => {
  try {
    return stringifyJson(guardEdits.value ? jsonPatch(result.value, true) : operations.value, 2);
  }
  catch {
    return '';
  }
});
</script>

<template>
  <div v-if="showResults">
    <div class="change-summary" role="status">
      <span>+ {{ counts.add }} {{ zh ? '新增' : 'added' }}</span>
      <span>− {{ counts.remove }} {{ zh ? '移除' : 'removed' }}</span>
      <span>↔ {{ counts.replace }} {{ zh ? '修改' : 'replaced' }}</span>
    </div>
    <div class="patch-options">
      <label>
        <n-switch v-model:value="onlyShowDifferences" :aria-label="zh ? '只显示差异' : 'Only show differences'" />
        {{ zh ? '只显示差异' : 'Only show differences' }}
      </label>
      <label>
        <input v-model="exportPatch" type="checkbox">
        {{ zh ? '导出 JSON Patch（从左到右）' : 'Export JSON Patch (left to right)' }}
      </label>
      <label v-if="exportPatch">
        <input v-model="guardEdits" type="checkbox">
        {{ zh ? '替换或移除前验证旧值（test）' : 'Test old values before replacing or removing' }}
      </label>
    </div>
    <WorkbenchOutput
      v-if="exportPatch" :value="patch" label="JSON Patch · RFC 6902" filename="patch.json"
      :error="patch ? '' : zh ? '请使用有限数字。' : 'Use finite numbers for JSON Patch.'"
    />
    <c-card data-test-id="diff-result">
      <div v-if="jsonAreTheSame" text-center>
        {{ zh ? '两份 JSON 的内容相同' : 'The provided JSONs are the same' }}
      </div>
      <DiffRootViewer v-else :diff="result" />
    </c-card>
  </div>
</template>

<style lang="less" scoped>
.change-summary, .patch-options, .patch-options label {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.change-summary, .patch-options {
  justify-content: center;
  margin-bottom: 14px;
}
.change-summary span {
  padding: 5px 12px;
  border-radius: 9px;
  color: var(--sf-accent);
  background: var(--sf-soft);
  font-variant-numeric: tabular-nums;
}
.patch-options label { min-height: 36px; cursor: pointer; }
::v-deep(.diffs-viewer) {
  overflow: auto;
  max-height: min(36rem, 75vh);
  overflow-wrap: anywhere;
  button.value {
    appearance: none;
    background: transparent;
    color: inherit;
    font: inherit;
    padding: 0;
    max-width: 100%;
    text-align: start;
    overflow-wrap: anywhere;
    &:focus-visible { outline: 2px solid var(--sf-accent); outline-offset: 2px; }
  }
  color: v-bind('appTheme.text.mutedColor');

  & > ul {
    padding-left: 0 !important;
  }

  ul {
    list-style: none;
    padding-left: 20px;
    margin: 0;

    li {
      .updated-line {
        padding: 3px 0;
      }

      .result,
      .array,
      .object,
      .value {
        &:not(:last-child) {
          margin-right: 4px;
        }

        &.added {
          padding: 3px 5px;
          border-radius: 4px;
          background-color: v-bind('appTheme.success.colorFaded');
          color: v-bind('appTheme.success.color');
          .key {
            color: inherit;
          }
        }

        &.removed {
          padding: 3px 5px;
          border-radius: 4px;
          background-color: v-bind('appTheme.error.colorFaded');
          color: v-bind('appTheme.error.color');

          .key {
            color: inherit;
          }
        }
      }

      .value {
        cursor: pointer;
        border: 1px solid transparent;
        transition: border-color 0.2s ease-in-out;

        &.added:hover {
          border-color: v-bind('appTheme.success.color');
        }

        &.removed:hover {
          border-color: v-bind('appTheme.error.color');
        }
      }

      .added .added,
      .removed .removed {
        background-color: transparent;
        color: inherit;
      }

      .key {
        font-weight: 500;
        color: v-bind('appTheme.text.baseColor');
      }
    }
  }
}
</style>
