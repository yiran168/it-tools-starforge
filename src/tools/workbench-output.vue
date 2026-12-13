<script setup lang="ts">
import { useWorkbenchCopy } from './workbench-copy';

const props = defineProps<{
  value: string
  label: string
  filename: string
  error?: string
}>();
const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const { copy, isJustCopied, failed } = useWorkbenchCopy(toRef(props, 'value'));
const downloadFailed = ref(false);
watch(() => props.value, () => {
  downloadFailed.value = false;
});

// Avoid laying out multi-megabyte textareas on each edit. Export the full string.
const previewLimit = 32_768;
const truncated = computed(() => props.value.length > previewLimit);
const preview = computed(() => {
  const end = /[\uD800-\uDBFF]/.test(props.value[previewLimit - 1]) ? previewLimit - 1 : previewLimit;
  return truncated.value ? props.value.slice(0, end) : props.value;
});

function download() {
  downloadFailed.value = false;
  try {
    const type = props.filename.endsWith('.json') ? 'application/json' : 'text/plain';
    const file = new Blob([props.value], { type: `${type};charset=utf-8` });
    const url = URL.createObjectURL(file);
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = props.filename;
      link.click();
    }
    finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }
  catch {
    downloadFailed.value = true;
  }
}
</script>

<template>
  <c-card class="result-card">
    <div v-if="error" role="alert">
      <c-alert>{{ error }}</c-alert>
    </div>
    <template v-else>
      <p v-if="truncated" role="status">
        {{ zh ? '仅预览部分内容。复制和下载会包含完整结果。' : 'Partial preview. Copy and download include the full result.' }}
      </p>
      <c-input-text
        :value="preview" :label="label" :placeholder="zh ? '输入数据后在此显示结果' : 'Enter data to see the result'"
        test-id="workbench-output" raw-text multiline monospace readonly rows="12"
      />
      <div class="mt-4 flex flex-wrap items-center justify-end gap-2">
        <c-button :aria-disabled="!value" :tabindex="value ? 0 : -1" :disabled="!value" @click="download">
          {{ zh ? '下载' : 'Download' }} .{{ filename.split('.').pop() }}
        </c-button>
        <c-button type="primary" :aria-disabled="!value" :tabindex="value ? 0 : -1" :disabled="!value" @click="copy">
          <span aria-live="polite">
            {{ isJustCopied ? (zh ? '已复制' : 'Copied') : (zh ? '复制结果' : 'Copy result') }}
          </span>
        </c-button>
      </div>
      <p v-if="failed" role="alert">
        {{ zh ? '无法写入剪贴板，请下载文件。' : 'Clipboard unavailable. Download the file instead.' }}
      </p>
      <p v-if="downloadFailed" role="alert">
        {{ zh ? '无法开始下载，请尝试复制。' : 'Could not start the download. Try copying instead.' }}
      </p>
    </template>
  </c-card>
</template>

<style scoped>
.result-card {
  min-width: 0;
  box-sizing: border-box;
}
</style>
