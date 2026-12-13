<script setup lang="ts">
import { decodeSafeLinksURL } from './safelink-decoder.service';
import { withDefaultOnError } from '@/utils/defaults';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const inputSafeLinkUrl = ref('');
const destination = computed(() => withDefaultOnError(() => new URL(decodeSafeLinksURL(inputSafeLinkUrl.value)), undefined));
</script>

<template>
  <div>
    <c-input-text
      v-model:value="inputSafeLinkUrl"
      raw-text clearable autofocus test-id="safe-link-input"
      placeholder="https://…safelinks.protection.outlook.com/…"
      :label="zh ? 'Outlook 安全链接' : 'Outlook Safe Link'"
    />
    <p v-if="inputSafeLinkUrl.trim() && !destination" role="alert">
      {{ zh ? '请提供完整的 HTTPS Outlook 安全链接，且仅包含一个 HTTP(S) 目标地址。' : 'Enter a complete HTTPS Outlook Safe Link with one HTTP(S) destination.' }}
    </p>
    <p>
      {{ zh ? '仅在本地显示文本，不访问或验证目标网站。请通过原始受保护链接进行安全检查。' : 'Text inspection only. The site is neither visited nor verified. Keep using the original protected link for screening.' }}
    </p>
    <c-card v-if="destination">
      <div>{{ zh ? '目标主机（未验证）' : 'Destination host (unverified)' }}</div>
      <bdi dir="ltr" class="font-mono" style="overflow-wrap: anywhere">{{ destination.host }}</bdi>
      <p v-if="destination.protocol === 'http:'" role="status">
        {{ zh ? '目标地址使用未加密的 HTTP。' : 'The destination uses unencrypted HTTP.' }}
      </p>
      <c-input-text
        :value="destination.href" :label="zh ? '地址文本' : 'URL as text'"
        raw-text readonly multiline monospace rows="4" test-id="safe-link-text"
      />
    </c-card>
  </div>
</template>
