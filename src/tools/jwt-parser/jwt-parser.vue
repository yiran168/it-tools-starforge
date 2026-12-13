<script setup lang="ts">
import WorkbenchOutput from '../workbench-output.vue';
import { decodeJwt, timeStatus } from './jwt-parser.service';
import { withDefaultOnError } from '@/utils/defaults';

const rawJwt = ref(
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
);

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const now = ref(Date.now());
const timer = setInterval(() => {
  now.value = Date.now();
}, 1000);
onScopeDispose(() => clearInterval(timer));
const decodedJWT = computed(() => withDefaultOnError(() => decodeJwt({ jwt: rawJwt.value }), undefined));
const status = computed(() => {
  if (!decodedJWT.value) {
    return '';
  }
  const messages = {
    expired: ['Expired', '已过期'],
    early: ['Before the not-before time', '尚未到生效时间'],
    invalid: ['Invalid exp or nbf timestamp', 'exp 或 nbf 时间戳无效'],
    conflict: ['Expiration is not after nbf', '过期时间不晚于生效时间'],
    missing: ['No expiration claim', '未声明过期时间'],
    beforeExpiry: ['Expiration time has not passed', '未到过期时间'],
  };
  return messages[timeStatus(decodedJWT.value.rawPayload, now.value)][zh.value ? 1 : 0];
});
const sections = computed(() => [
  { key: 'header', title: zh.value ? '头部' : 'Header' },
  { key: 'payload', title: zh.value ? '载荷' : 'Payload' },
] as const);
</script>

<template>
  <c-card>
    <c-input-text v-model:value="rawJwt" :label="zh ? '待解码的 JWT' : 'JWT to decode'" clearable test-id="jwt-input" placeholder="header.payload.signature" rows="5" multiline raw-text autofocus mb-3 />

    <p>
      <strong>{{ zh ? '未验证签名。' : 'Signature not verified.' }}</strong>
      {{ zh ? '解码不代表内容可信。时间按设备时钟判断，日期以 UTC 显示。' : 'Decoded claims are untrusted. Times use your device clock and are shown in UTC.' }}
    </p>
    <p v-if="rawJwt.trim() && !decodedJWT" role="alert">
      {{ zh ? '请输入三段式 JWT，头部与载荷须为 JSON 对象。' : 'Expected a three-part JWT with JSON objects for the header and payload.' }}
    </p>
    <p v-if="status" role="status">
      {{ status }}
    </p>
    <n-table v-if="decodedJWT" style="table-layout: fixed; overflow-wrap: anywhere">
      <tbody>
        <template v-for="section of sections" :key="section.key">
          <tr>
            <th colspan="2" class="table-header">
              {{ section.title }}
            </th>
          </tr>
          <tr v-for="{ claim, claimDescription, friendlyValue, value } in decodedJWT[section.key]" :key="claim">
            <td class="claims" style="vertical-align: top;">
              <span font-bold>
                {{ claim }}
              </span>
              <span v-if="claimDescription" class="jwt-claim-meta" ml-2>
                ({{ claimDescription }})
              </span>
            </td>
            <td style="word-wrap: break-word;word-break: break-all;">
              <span class="font-mono" style="white-space: pre-wrap">{{ value }}</span>
              <span v-if="friendlyValue" class="jwt-claim-meta" ml-2>
                ({{ friendlyValue }})
              </span>
            </td>
          </tr>
        </template>
      </tbody>
    </n-table>
    <details v-if="decodedJWT" class="mt-4">
      <summary class="cursor-pointer">
        {{ zh ? '查看与导出未验证的 JSON（可能包含敏感信息）' : 'View and export unverified JSON (may contain sensitive data)' }}
      </summary>
      <WorkbenchOutput :value="decodedJWT.json" label="JSON" filename="unverified-claims.json" />
    </details>
  </c-card>
</template>

<style lang="less" scoped>
.table-header {
  text-align: center;
}
.jwt-claim-meta { color: var(--sf-muted); }
</style>
