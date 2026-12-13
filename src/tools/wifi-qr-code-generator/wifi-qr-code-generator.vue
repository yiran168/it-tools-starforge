<script setup lang="ts">
import {
  EAPMethods,
  EAPPhase2Methods,
  useWifiQRCode,
} from './useQRCode';
import { useDownloadFileFromBase64 } from '@/composable/downloadBase64';

const foreground = ref('#000000ff');
const background = ref('#ffffffff');

const ssid = ref();
const password = ref();
const eapMethod = ref();
const isHiddenSSID = ref(false);
const eapAnonymous = ref(false);
const eapIdentity = ref();
const eapPhase2Method = ref();

const { qrcode, svg, failed, encryption } = useWifiQRCode({
  ssid,
  password,
  eapMethod,
  isHiddenSSID,
  eapAnonymous,
  eapIdentity,
  eapPhase2Method,
  color: {
    background,
    foreground,
  },
  options: { width: 1024 },
});

const { download } = useDownloadFileFromBase64({ source: qrcode, filename: 'qr-code.png' });
const { download: downloadSvg } = useDownloadFileFromBase64({ source: svg, filename: 'qr-code.svg' });
const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
</script>

<template>
  <c-card>
    <div grid grid-cols-1 gap-12>
      <div>
        <c-select
          v-model:value="encryption"
          mb-4
          label="Encryption method"
          default-value="WPA"
          label-position="left"
          label-width="130px"
          label-align="right"
          :options="[
            {
              label: 'No password',
              value: 'nopass',
            },
            {
              label: 'WPA/WPA2',
              value: 'WPA',
            },
            {
              label: 'WEP',
              value: 'WEP',
            },
            {
              label: 'WPA2-EAP',
              value: 'WPA2-EAP',
            },
          ]"
        />
        <div class="mb-6 flex flex-row items-center gap-2">
          <c-input-text
            v-model:value="ssid"
            raw-text
            label-position="left"
            label-width="130px"
            label-align="right"
            label="SSID:"
            rows="1"
            autosize
            placeholder="Your WiFi SSID..."
            mb-6
          />
          <n-checkbox v-model:checked="isHiddenSSID">
            Hidden SSID
          </n-checkbox>
        </div>
        <c-input-text
          v-if="encryption !== 'nopass'"
          v-model:value="password"
          label-position="left"
          label-width="130px"
          label-align="right"
          label="Password:"
          rows="1"
          autosize
          raw-text
          type="password"
          placeholder="Your WiFi Password..."
          mb-6
        />
        <c-select
          v-if="encryption === 'WPA2-EAP'"
          v-model:value="eapMethod"
          label="EAP method"
          label-position="left"
          label-width="130px"
          label-align="right"
          :options="EAPMethods.map((method) => ({ label: method, value: method }))"
          searchable mb-4
        />
        <div v-if="encryption === 'WPA2-EAP'" class="mb-6 flex flex-row items-center gap-2">
          <c-input-text
            v-model:value="eapIdentity"
            raw-text
            label-position="left"
            label-width="130px"
            label-align="right"
            label="Identity:"
            rows="1"
            autosize
            placeholder="Your EAP Identity..."
            mb-6
          />
          <n-checkbox v-model:checked="eapAnonymous">
            Anonymous?
          </n-checkbox>
        </div>
        <c-select
          v-if="encryption === 'WPA2-EAP'"
          v-model:value="eapPhase2Method"
          label="EAP Phase 2 method"
          label-position="left"
          label-width="130px"
          label-align="right"
          :options="EAPPhase2Methods.map((method) => ({ label: method, value: method }))"
          searchable mb-4
        />
        <n-form label-width="130" label-placement="left">
          <n-form-item label="Foreground color:">
            <n-color-picker v-model:value="foreground" :modes="['hex']" />
          </n-form-item>
          <n-form-item label="Background color:">
            <n-color-picker v-model:value="background" :modes="['hex']" />
          </n-form-item>
        </n-form>
      </div>
      <div v-if="qrcode">
        <div flex flex-col items-center gap-3>
          <img :alt="$t('toolInterface.wifiQrCodePreview')" :src="qrcode" width="200">
          <c-button @click="download">
            {{ zh ? '下载 PNG' : 'Download PNG' }}
          </c-button>
          <c-button @click="downloadSvg">
            {{ zh ? '下载 SVG' : 'Download SVG' }}
          </c-button>
        </div>
      </div>
    </div>
    <c-alert v-if="failed" type="error" role="alert">
      {{ zh ? '无法生成二维码，请缩短内容后重试。' : 'Could not generate a QR code. Try shorter content.' }}
    </c-alert>
  </c-card>
</template>
