<script setup lang="ts">
import type { QRCodeErrorCorrectionLevel } from 'qrcode';
import { contrastRatio } from '../contrast-checker/contrast-checker.service';
import { useQRCode } from './useQRCode';
import { useDownloadFileFromBase64 } from '@/composable/downloadBase64';

const foreground = ref('#000000ff');
const background = ref('#ffffffff');
const errorCorrectionLevel = ref<QRCodeErrorCorrectionLevel>('medium');

const text = ref('https://it-tools.tech');
const pixelSize = ref(1024);
const quietZone = ref(4);
const renderOptions = computed(() => ({ width: pixelSize.value, margin: quietZone.value }));
const payloadBytes = computed(() => new TextEncoder().encode(text.value).length);
const lowContrast = computed(() => {
  const colors = [foreground.value, background.value];
  if (!colors.every(color => /^#[0-9a-f]{6}(?:ff)?$/i.test(color))) {
    return true;
  }
  return contrastRatio(colors[0].slice(0, 7), colors[1].slice(0, 7)) < 4.5;
});

const errorCorrectionLevels = ['low', 'medium', 'quartile', 'high'];

const { qrcode, svg, failed } = useQRCode({
  text,
  includeSvg: true,
  color: {
    background,
    foreground,
  },
  errorCorrectionLevel,
  options: renderOptions,
});

const { download } = useDownloadFileFromBase64({ source: qrcode, filename: 'qr-code.png' });
const { download: downloadSvg } = useDownloadFileFromBase64({ source: svg, filename: 'qr-code.svg' });
const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
</script>

<template>
  <c-card>
    <n-grid x-gap="12" y-gap="12" cols="1 600:3">
      <n-gi span="2">
        <c-input-text
          v-model:value="text"
          label-position="left"
          label-width="130px"
          label-align="right"
          label="Text:"

          rows="1"

          placeholder="Your link or text..."
          raw-text autosize multiline mb-6
        />
        <p class="qr-bytes">
          {{ zh ? 'UTF-8 字节数' : 'UTF-8 bytes' }}: {{ payloadBytes }}
        </p>
        <n-form label-width="130" label-placement="left">
          <n-form-item label="Foreground color:">
            <n-color-picker v-model:value="foreground" :modes="['hex']" />
          </n-form-item>
          <n-form-item label="Background color:">
            <n-color-picker v-model:value="background" :modes="['hex']" />
          </n-form-item>
          <c-select
            v-model:value="errorCorrectionLevel"
            label="Error resistance:"
            label-position="left"
            label-width="130px"
            label-align="right"
            :options="errorCorrectionLevels.map((value) => ({ label: value, value }))"
          />
        </n-form>
        <div class="qr-export-settings">
          <label>
            <span>{{ zh ? 'PNG 尺寸' : 'PNG size' }}</span>
            <select v-model.number="pixelSize">
              <option v-for="size in [256, 512, 1024, 2048]" :key="size" :value="size">{{ size }} × {{ size }} px</option>
            </select>
          </label>
          <label>
            <span>{{ zh ? '留白（模块）' : 'Quiet zone (modules)' }}</span>
            <select v-model.number="quietZone">
              <option v-for="margin in [0, 2, 4, 8]" :key="margin" :value="margin">{{ margin }}</option>
            </select>
          </label>
        </div>
        <p v-if="text && (lowContrast || quietZone < 4)" class="qr-note" role="status">
          {{ zh ? '为提高扫描成功率，建议用高对比度的不透明颜色，并在四周保留至少 4 个模块。' : 'For reliable scanning, use opaque contrasting colors and leave at least four modules of clear space.' }}
        </p>
      </n-gi>
      <n-gi>
        <div v-if="qrcode" flex flex-col items-center gap-3>
          <n-image :src="qrcode" :alt="$t('toolInterface.qrCodePreview')" width="200" />
          <c-button @click="download">
            {{ zh ? '下载 PNG' : 'Download PNG' }}
          </c-button>
          <c-button @click="downloadSvg">
            {{ zh ? '下载 SVG' : 'Download SVG' }}
          </c-button>
        </div>
      </n-gi>
    </n-grid>
    <c-alert v-if="failed" type="error" role="alert">
      {{ zh ? '无法生成二维码，请缩短内容后重试。' : 'Could not generate a QR code. Try shorter content.' }}
    </c-alert>
  </c-card>
</template>

<style scoped>
.qr-bytes { margin: -.7rem 0 .9rem; font-size: .875rem; }
.qr-export-settings { display: flex; flex-wrap: wrap; gap: .75rem; margin-block: .85rem; }
.qr-export-settings label { display: grid; gap: .25rem; min-width: 0; font-size: .875rem; }
.qr-export-settings select { background: transparent; color: inherit; font: inherit; padding: .35rem; border-radius: .35rem; }
.qr-export-settings option { background: #fbfaff; color: #171528; }
.qr-note { margin-block: .55rem; font-size: .875rem; }
</style>
