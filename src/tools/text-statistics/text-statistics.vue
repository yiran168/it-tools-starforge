<script setup lang="ts">
import { useWorkbenchCopy } from '../workbench-copy';
import { textStatistics } from './text-statistics.service';
import type { BudgetUnit } from './text-budget';
import { fittingPrefix, parseBudget, writingDetails } from './text-budget';
import { formatBytes } from '@/utils/convert';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const text = ref('');
const selected = ref('');
const stats = computed(() => textStatistics(text.value));
const details = computed(() => writingDetails(text.value));
const selection = computed(() => selected.value ? textStatistics(selected.value) : undefined);

function onSelection(event: Event) {
  const field = event.target;
  if (field instanceof HTMLTextAreaElement) {
    selected.value = field.value.slice(field.selectionStart, field.selectionEnd);
  }
}
watch(text, () => selected.value = '');

const unit = ref<BudgetUnit>('characters');
const rawLimit = ref('280');
const limit = computed(() => parseBudget(rawLimit.value));
const total = computed(() => stats.value[unit.value]);
const difference = computed(() => (limit.value ?? 0) - total.value);
const clipped = computed(() => {
  if (!limit.value) {
    return { prefix: '', used: 0 };
  }
  if (difference.value >= 0) {
    return { prefix: text.value, used: total.value };
  }
  return fittingPrefix(text.value, unit.value, limit.value);
});
const safeCopy = computed(() => clipped.value.prefix);
const { copy, isJustCopied, failed } = useWorkbenchCopy(safeCopy);
const precise = typeof Intl.Segmenter === 'function';
</script>

<template>
  <c-card>
    <c-input-text
      v-model:value="text" multiline raw-text clearable
      :label="zh ? '文本' : 'Text'" :placeholder="zh ? '在此输入或粘贴文本…' : 'Enter or paste text…'"
      rows="6" test-id="stats-input"
      @select.capture="onSelection" @keyup="onSelection" @pointerup="onSelection"
    />
    <p class="selection-count" data-test-id="stats-selection">
      <template v-if="selection">
        {{ zh ? '已选中' : 'Selection' }} · {{ selection.characters }} {{ zh ? '字符' : 'characters' }} · {{ selection.bytes }} {{ zh ? '字节' : 'bytes' }}
      </template>
      <template v-else>
        {{ zh ? '选中一段文本，可单独统计字符和字节。' : 'Select part of the text to measure it separately.' }}
      </template>
    </p>
    <div class="measurements">
      <n-statistic :label="zh ? '字符数' : 'Characters'" :value="stats.characters" data-test-id="stats-characters" />
      <n-statistic :label="zh ? '词数（按空白分隔）' : 'Words (whitespace split)'" :value="stats.words" data-test-id="stats-words" />
      <n-statistic :label="zh ? '行数' : 'Lines'" :value="stats.lines" />
      <n-statistic :label="zh ? 'UTF-16 码元数' : 'UTF-16 code units'" :value="stats.codeUnits" />
      <n-statistic :label="zh ? 'UTF-8 字节数' : 'UTF-8 bytes'" :value="stats.bytes" />
      <n-statistic :label="zh ? '文件大小' : 'File size'" :value="formatBytes(stats.bytes)" />
      <n-statistic :label="zh ? '汉字数' : 'Han characters'" :value="details.han" data-test-id="stats-han" />
      <n-statistic :label="zh ? 'Unicode 码点' : 'Unicode code points'" :value="details.codePoints" />
      <n-statistic :label="zh ? '段落数（空行分隔）' : 'Paragraphs (blank lines)'" :value="details.paragraphs" />
    </div>
  </c-card>

  <c-card :title="zh ? '长度限制预览' : 'Length limit preview'">
    <div class="limits">
      <label>
        {{ zh ? '上限' : 'Limit' }}
        <input v-model="rawLimit" inputmode="numeric" autocomplete="off" data-test-id="stats-limit" :aria-invalid="!limit">
      </label>
      <label>
        {{ zh ? '单位' : 'Unit' }}
        <select v-model="unit" data-test-id="stats-unit">
          <option value="characters">{{ zh ? '字符' : 'Characters' }}</option>
          <option value="bytes">{{ zh ? 'UTF-8 字节' : 'UTF-8 bytes' }}</option>
        </select>
      </label>
    </div>
    <p v-if="!precise">
      {{ zh ? '当前浏览器不支持组合字符分割，按 Unicode 码点计算。' : 'This browser uses code points instead of combined characters.' }}
    </p>
    <p v-if="!limit" role="alert">
      {{ zh ? '请输入有效的正整数。' : 'Enter a valid positive whole number.' }}
    </p>
    <template v-else>
      <div class="budget-note" data-test-id="stats-status">
        <span>{{ total }} / {{ limit }}</span>
        <strong v-if="difference < 0">{{ zh ? '已超出' : 'Over by' }} {{ -difference }}</strong>
        <span v-else>{{ zh ? '剩余' : 'Remaining' }} {{ difference }}</span>
      </div>
      <progress :max="limit" :value="Math.min(total, limit)" :aria-label="zh ? '已用额度' : 'Length used'" />
      <div v-if="difference < 0" class="prefix">
        <c-input-text
          :label="zh ? '可保留的开头（原文不变）' : 'Prefix that fits (original unchanged)'"
          :value="clipped.prefix" :placeholder="zh ? '首个字符超出上限' : 'First character exceeds the limit'"
          raw-text readonly multiline rows="3" test-id="stats-prefix"
        />
      </div>
      <div class="copy-row">
        <span v-if="difference < 0">{{ zh ? '预览占用' : 'Preview uses' }} {{ clipped.used }} / {{ limit }}</span>
        <c-button :disabled="!safeCopy" @click="copy">
          {{ isJustCopied ? (zh ? '已复制' : 'Copied') : (zh ? '复制限制内的文本' : 'Copy text that fits') }}
        </c-button>
      </div>
      <p v-if="failed" role="alert">
        {{ zh ? '请手动复制文本。' : 'Please copy the text manually.' }}
      </p>
    </template>
  </c-card>
</template>

<style scoped>
.measurements, .limits {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr));
  gap: 1rem;
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;
}
.measurements { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.measurements > * { min-width: 0; align-self: end; }
@media (max-width: 600px) {
  .measurements { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .75rem; }
  .measurements :deep(.n-statistic-value__content) { font-size: 1.25rem; }
}
.selection-count { color: var(--sf-text); font-size: .9rem; margin: .45rem 0 1.25rem; }
.limits label { display: grid; gap: .3rem; min-width: 0; }
.limits input, .limits select {
  min-width: 0;
  width: 100%;
  font: inherit;
  color: var(--sf-text);
  background: var(--sf-panel);
  border: 1px solid var(--sf-muted);
  border-radius: .5rem;
  padding: .5rem .7rem;
}
.limits :focus-visible { outline: 2px solid var(--sf-accent); outline-offset: 2px; }
.budget-note, .copy-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: .5rem;
  margin-top: 1rem;
  justify-content: space-between;
  font-variant-numeric: tabular-nums;
}
.budget-note strong { color: var(--sf-accent); }
progress { display: block; margin-top: .5rem; width: 100%; accent-color: var(--sf-accent); }
.prefix { margin-top: .9rem; }
</style>
