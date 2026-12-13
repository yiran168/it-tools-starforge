<script setup lang="ts">
import TextareaCopyable from '@/components/TextareaCopyable.vue';
import { useCopy } from '@/composable/copy';
import { useDownloadFileFromBase64 } from '@/composable/downloadBase64';
import { textToBase64 } from '@/utils/base64';

const { locale } = useI18n();
const width = ref(600);
const height = ref(350);
const fontSize = ref(26);
const bgColor = ref('#cccccc');
const fgColor = ref('#333333');
const useExactSize = ref(true);
const customText = ref('');
const svgString = computed(() => {
  const w = width.value || 600;
  const h = height.value || 350;
  // User text is XML character data, not markup. Escape before exporting both
  // the source and the data URI so labels like "A & B" render in either.
  const text = customText.value
    ? customText.value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    : `${w}x${h}`;
  const lines = text.split(/\r\n?|\n/);
  const font = fontSize.value || 26;
  const label = lines.length === 1
    ? text
    : lines.map((line, i) => {
      const y = h / 2 + (i - (lines.length - 1) / 2) * 1.2 * font;
      return `<tspan x="50%" y="${Number(y.toFixed(3))}">${line}</tspan>`;
    }).join('');
  const size = useExactSize.value ? ` width="${w}" height="${h}"` : '';

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"${size}>
  <rect width="${w}" height="${h}" fill="${bgColor.value}"></rect>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="monospace" font-size="${font}px" fill="${fgColor.value}" xml:space="preserve">${label}</text>
</svg>
  `.trim();
});
const base64 = computed(() => `data:image/svg+xml;base64,${textToBase64(svgString.value)}`);

const { copy: copySVG } = useCopy({ source: svgString });
const { copy: copyBase64 } = useCopy({ source: base64 });
const { download } = useDownloadFileFromBase64({ source: base64, filename: 'placeholder.svg' });

function swapDimensions() {
  const previousWidth = width.value || 600;
  width.value = height.value || 350;
  height.value = previousWidth;
}
</script>

<template>
  <div>
    <n-form label-placement="left" label-width="100">
      <div class="svg-fields">
        <n-form-item label="Width (in px)" flex-1>
          <n-input-number v-model:value="width" placeholder="SVG width..." :min="1" />
        </n-form-item>
        <n-form-item label="Background" flex-1>
          <n-color-picker v-model:value="bgColor" :modes="['hex']" />
        </n-form-item>
      </div>
      <div class="svg-fields">
        <n-form-item label="Height (in px)" flex-1>
          <n-input-number v-model:value="height" placeholder="SVG height..." :min="1" />
        </n-form-item>
        <n-form-item label="Text color" flex-1>
          <n-color-picker v-model:value="fgColor" :modes="['hex']" />
        </n-form-item>
      </div>
      <div class="svg-fields">
        <n-form-item label="Font size" flex-1>
          <n-input-number v-model:value="fontSize" placeholder="Font size..." :min="1" />
        </n-form-item>

        <c-input-text
          v-model:value="customText"
          label="Custom text"
          multiline
          raw-text
          rows="2"
          :placeholder="`Default is ${width}x${height}`"
          label-position="left"
          label-width="100px"
          label-align="right"
          flex-1
        />
      </div>
      <c-button mb-4 @click="swapDimensions">
        {{ locale.startsWith('zh') ? '交换宽高' : 'Swap width and height' }}
      </c-button>
      <n-form-item label="Use exact size" label-placement="left">
        <n-switch v-model:value="useExactSize" />
      </n-form-item>
    </n-form>

    <n-form-item label="SVG HTML element">
      <TextareaCopyable :value="svgString" copy-placement="none" />
    </n-form-item>
    <n-form-item label="SVG in Base64">
      <TextareaCopyable :value="base64" copy-placement="none" />
    </n-form-item>

    <div class="svg-actions">
      <c-button @click="copySVG()">
        Copy SVG
      </c-button>
      <c-button @click="copyBase64()">
        Copy Base64
      </c-button>
      <c-button @click="download()">
        Download SVG
      </c-button>
    </div>
  </div>

  <img class="svg-preview" :src="base64" :alt="customText || `SVG ${width} × ${height}`">
</template>

<style lang="less" scoped>
.svg-preview {
  max-width: 100%;
  max-height: 65vh;
  object-fit: contain;
}

.svg-fields, .svg-actions {
  display: flex;
  gap: 12px;
}

.svg-actions {
  flex-wrap: wrap;
  justify-content: center;
}

@media (max-width: 540px) {
  .svg-fields {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
}

.n-input-number {
  width: 100%;
}
</style>
