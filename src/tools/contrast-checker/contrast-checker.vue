<script setup lang="ts">
import { useWorkbenchCopy } from '../workbench-copy';
import { bestText, contrastRatio, displayRatio, normalizeHex, suggestTextColor } from './contrast-checker.service';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const foreground = ref('#5042a8');
const background = ref('#f6f4ff');
const fg = computed(() => normalizeHex(foreground.value));
const bg = computed(() => normalizeHex(background.value));
const ratio = computed(() => fg.value && bg.value ? contrastRatio(fg.value, bg.value) : 0);
const target = ref(4.5);
const suggestion = computed(() => fg.value && bg.value ? suggestTextColor(fg.value, bg.value, target.value) : null);
const css = computed(() => ratio.value ? `color: ${fg.value};\nbackground-color: ${bg.value};` : '');
const { copy, isJustCopied, failed } = useWorkbenchCopy(css);
const tests = computed(() => [
  [zh.value ? '普通文字' : 'Normal text', 4.5, 7],
  [zh.value ? '大号文字' : 'Large text', 3, 4.5],
] as const);

function applySuggestion() {
  if (suggestion.value) {
    foreground.value = suggestion.value;
  }
}
function swap() {
  [foreground.value, background.value] = [background.value, foreground.value];
}
function choose(event: Event, field: 'fg' | 'bg') {
  const target = field === 'fg' ? foreground : background;
  target.value = (event.target as HTMLInputElement).value;
}
</script>

<template>
  <c-card class="checker">
    <div class="colors">
      <c-input-text v-model:value="foreground" :label="zh ? '文字颜色' : 'Text color'" placeholder="#5042a8" test-id="contrast-fg" raw-text monospace>
        <template #suffix>
          <input type="color" :aria-label="zh ? '选择文字颜色' : 'Pick text color'" :value="fg || '#000000'" @input="choose($event, 'fg')">
        </template>
      </c-input-text>
      <c-input-text v-model:value="background" :label="zh ? '背景颜色' : 'Background'" placeholder="#f6f4ff" test-id="contrast-bg" raw-text monospace>
        <template #suffix>
          <input type="color" :aria-label="zh ? '选择背景颜色' : 'Pick background'" :value="bg || '#ffffff'" @input="choose($event, 'bg')">
        </template>
      </c-input-text>
    </div>
    <div class="my-4 flex flex-wrap items-center gap-2">
      <c-button @click="swap">
        {{ zh ? '交换颜色' : 'Swap colors' }}
      </c-button>
      <c-button :aria-disabled="!bg" :tabindex="bg ? 0 : -1" :disabled="!bg" @click="foreground = bestText(bg)">
        {{ zh ? '匹配黑白文字' : 'Best black or white' }}
      </c-button>
    </div>
    <div v-if="!ratio" role="alert">
      <c-alert>{{ zh ? '请输入三位或六位十六进制颜色，例如 #fff。' : 'Enter a 3- or 6-digit hex color, such as #fff.' }}</c-alert>
    </div>
    <template v-else>
      <div class="preview" :style="{ color: fg, backgroundColor: bg }">
        <strong>Aa · 星轨</strong>
        <div>{{ zh ? '一行代码，点亮一颗星。' : 'One line of code, one star at a time.' }}</div>
      </div>
      <div class="my-4 flex flex-wrap items-center justify-between gap-2">
        <output aria-live="polite" data-test-id="contrast-ratio">{{ displayRatio(ratio) }} : 1</output>
        <c-button type="primary" aria-live="polite" @click="copy">
          {{ isJustCopied ? (zh ? '已复制' : 'Copied') : (zh ? '复制 CSS' : 'Copy CSS') }}
        </c-button>
      </div>
      <div v-if="failed" role="alert">
        {{ zh ? '请手动复制以下 CSS：' : 'Please copy this CSS manually:' }}
        <pre>{{ css }}</pre>
      </div>
      <section class="repair" aria-labelledby="repair-heading">
        <h2 id="repair-heading">
          {{ zh ? '保留色调，提高对比度' : 'Improve contrast without starting over' }}
        </h2>
        <div class="repair-actions">
          <label>
            <span>{{ zh ? '目标' : 'Target' }}</span>
            <select v-model.number="target">
              <option :value="3">3 : 1</option>
              <option :value="4.5">4.5 : 1</option>
              <option :value="7">7 : 1</option>
            </select>
          </label>
          <template v-if="suggestion && suggestion !== fg">
            <span class="repair-swatch" aria-hidden="true" :style="{ backgroundColor: suggestion }" />
            <code>{{ suggestion }}</code>
            <c-button @click="applySuggestion">
              {{ zh ? '应用建议' : 'Apply suggestion' }}
            </c-button>
          </template>
          <p v-else class="m-0" role="status">
            {{ suggestion
              ? (zh ? '当前配色已达标。' : 'Current colors meet the target.')
              : (zh ? '此背景无法只调整文字达到目标。' : 'Change the background to reach this target.') }}
          </p>
        </div>
      </section>
      <table>
        <thead>
          <tr>
            <th scope="col">
              WCAG 2.2
            </th>
            <th scope="col">
              AA
            </th>
            <th scope="col">
              AAA
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="[label, aa, aaa] in tests" :key="label">
            <th scope="row">
              {{ label }}
            </th>
            <td v-for="min in [aa, aaa]" :key="min" :class="{ passed: ratio >= min }">
              <span aria-hidden="true">{{ ratio >= min ? '✓ ' : '× ' }}</span>
              <strong>{{ ratio >= min ? (zh ? '通过' : 'Pass') : (zh ? '未达标' : 'Fail') }}</strong>
              <br>{{ min }} : 1
            </td>
          </tr>
        </tbody>
      </table>
      <p class="mb-0 text-sm">
        {{ zh ? '大号文字指至少 18 pt，或至少 14 pt 的粗体。判断依据为未四舍五入的比值。' : 'Large text is at least 18 pt or 14 pt bold. Results use the unrounded ratio.' }}
      </p>
    </template>
  </c-card>
</template>

<style scoped>
.checker { min-width: 0; box-sizing: border-box; }
.colors { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); gap: 1rem; }
input[type="color"]:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
td.passed { background: #2dbf9d15; }
input[type="color"] { width: 2.3rem; height: 2rem; background: none; padding: 0; border: none; cursor: pointer; }
.preview { display: grid; gap: .5rem; border: 1px solid #9b94bb50; padding: 1.4rem; border-radius: .85rem; font-size: 1rem; }
.preview strong { font-size: 2rem; line-height: 1.3; }
output { font-size: 1.65rem; font-weight: 650; font-variant-numeric: tabular-nums; }
pre { white-space: pre-wrap; overflow-wrap: anywhere; }
.repair { margin-block: 1rem; padding: .8rem; border: 1px solid #9b94bb68; border-radius: .7rem; }
.repair h2 { margin: 0 0 .6rem; font-size: 1rem; }
.repair-actions, .repair-actions label { display: flex; align-items: center; flex-wrap: wrap; gap: .55rem; }
.repair-actions select { background: transparent; color: inherit; font: inherit; padding: .35rem; border-radius: .35rem; }
.repair-actions option { color: #171528; background: #fbfaff; }
.repair-swatch { inline-size: 1.25rem; block-size: 1.25rem; border-radius: .2rem; border: 1px solid currentColor; }
table { width: 100%; border-collapse: collapse; }
td, th { text-align: center; padding: .65rem .25rem; border-bottom: 1px solid #9b94bb50; }
th:first-child { text-align: start; }
</style>
