import { type MaybeRef, get } from '@vueuse/core';
import QRCode, { type QRCodeErrorCorrectionLevel, type QRCodeToDataURLOptions } from 'qrcode';
import { ref, watchEffect } from 'vue';
import { textToBase64 } from '@/utils/base64';

export function useQRCode({
  text,
  color: { background, foreground },
  errorCorrectionLevel,
  options,
  includeSvg = false,
}: {
  text: MaybeRef<string>
  color: { foreground: MaybeRef<string>; background: MaybeRef<string> }
  errorCorrectionLevel?: MaybeRef<QRCodeErrorCorrectionLevel>
  options?: MaybeRef<QRCodeToDataURLOptions>
  includeSvg?: boolean
}) {
  const qrcode = ref('');
  const svg = ref('');
  const failed = ref(false);

  watchEffect(async (onCleanup) => {
    let current = true;
    onCleanup(() => {
      current = false;
    });
    qrcode.value = '';
    svg.value = '';
    failed.value = false;
    const payload = get(text);
    if (!payload) {
      return;
    }

    const renderOptions = get(options);
    const config = {
      errorCorrectionLevel: get(errorCorrectionLevel) ?? 'M',
      ...renderOptions,
      color: {
        dark: get(foreground),
        light: get(background),
        ...renderOptions?.color,
      },
    };
    try {
      // QR version 40-L holds at most 7089 numeric characters. Avoid expensive
      // segmentation on large pastes; let the encoder handle tighter limits.
      if (payload.length > 7089) {
        failed.value = true;
        return;
      }
      const [png, vector] = await Promise.all([
        QRCode.toDataURL(payload, config),
        includeSvg ? QRCode.toString(payload, { ...config, type: 'svg' }) : '',
      ]);
      if (current) {
        svg.value = vector ? `data:image/svg+xml;base64,${textToBase64(vector)}` : '';
        qrcode.value = png;
      }
    }
    catch {
      if (current) {
        failed.value = true;
      }
    }
  });

  return { qrcode, svg, failed };
}
