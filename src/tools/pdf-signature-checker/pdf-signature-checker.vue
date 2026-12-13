<script setup lang="ts">
import verifyPDF from 'pdf-signature-reader';
import { useSignatureCheck } from './pdf-signature-checker.service';
import { formatBytes } from '@/utils/convert';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const { file, status, signatures, integrityMatches, check, clear } = useSignatureCheck(verifyPDF);
const uploadId = ref(0);

const message = computed(() => ({
  idle: '',
  loading: zh.value ? '正在本地读取…' : 'Reading locally…',
  notPdf: zh.value ? '未找到 PDF 文件头。' : 'No PDF header found.',
  readError: zh.value ? '无法读取文件，请重新选择。' : 'Could not read the file. Select it again.',
  unsupported: zh.value ? '不支持此签名格式，无法判断签名是否有效。' : 'Unsupported signature format. Validity is unknown.',
  none: zh.value ? '未检测到可识别的签名，不能据此断定文件未签名。' : 'No supported signature detected. This does not prove the file is unsigned.',
  inconclusive: zh.value ? '无法完成签名检查，签名状态未知。' : 'Could not complete the signature check. Signature status is unknown.',
  parsed: zh.value
    ? `已解析 ${signatures.value.length} 个签名，其中 ${integrityMatches.value} 个签名的已签字节摘要匹配。`
    : `Signatures parsed: ${signatures.value.length}. Signed-byte digest matches: ${integrityMatches.value}.`,
})[status.value]);

function reset() {
  clear();
  uploadId.value++;
}

onBeforeUnmount(clear);
</script>

<template>
  <div style="flex: 0 0 100%">
    <div mx-auto max-w-600px>
      <c-file-upload :key="uploadId" title="Drag and drop a PDF file here, or click to select a file" accept=".pdf" @file-upload="check" />
      <p>
        {{ zh ? '仅在本地检查。摘要匹配只涉及已签字节，不保证整份文件未变。此工具不验证签名人身份、证书吊销状态或可信时间戳。' : 'Local check only. A digest match covers the signed bytes, not necessarily the entire file. This tool does not establish signer identity, revocation status or a trusted signing time.' }}
      </p>
      <c-card v-if="file" mt-4>
        <div break-all font-bold>
          {{ file.name }}
        </div>
        <div>{{ formatBytes(file.size) }}</div>
        <p role="status" data-test-id="signature-status">
          {{ message }}
        </p>
        <c-button @click="reset">
          {{ zh ? '清除文件' : 'Clear file' }}
        </c-button>
      </c-card>
    </div>
  </div>

  <div v-if="status === 'parsed'" style="flex: 0 0 100%" mt-5 flex flex-col gap-4>
    <section v-for="(signature, index) of signatures" :key="index">
      <h3>{{ zh ? '签名' : 'Signature' }} {{ index + 1 }}</h3>
      <ul>
        <li>
          {{ zh ? '已签字节摘要' : 'Signed-byte digest' }}:
          {{ signature.integrity ? (zh ? '匹配' : 'Matches') : (zh ? '不匹配' : 'Mismatch') }}
        </li>
        <li>
          {{ zh ? '本地签发者匹配（非信任验证）' : 'Local issuer match (not a trust decision)' }}:
          {{ signature.authenticity ? (zh ? '匹配' : 'Matches') : (zh ? '未确认' : 'Not established') }}
        </li>
        <li v-if="signature.meta.certs.length">
          {{ zh ? '证书日期（当前时间）' : 'Certificate dates now' }}:
          {{ signature.expired ? (zh ? '不在有效期内' : 'Outside validity period') : (zh ? '在有效期内' : 'Within validity period') }}
        </li>
      </ul>
      <pdf-signature-details v-if="signature.meta.certs.length" :signature="signature" />
    </section>
  </div>
</template>
