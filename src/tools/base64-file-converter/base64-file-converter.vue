<script setup lang="ts">
import { useBase64 } from '@vueuse/core';
import type { Ref } from 'vue';
import { useCopy } from '@/composable/copy';
import { base64ImageSource, getExtensionFromMimeType, getMimeTypeFromBase64, useDownloadFileFromBase64Refs } from '@/composable/downloadBase64';
import { useValidation } from '@/composable/validation';
import { isValidBase64 } from '@/utils/base64';

const fileName = ref('file');
const fileExtension = ref('');
const base64Input = ref('');
const { t } = useI18n();
const inferredExtension = computed(() => {
  const { mimeType } = getMimeTypeFromBase64({ base64String: base64Input.value });
  return (mimeType && getExtensionFromMimeType(mimeType)) || 'txt';
});
const effectiveExtension = computed(() => fileExtension.value.trim().replace(/^\./, '') || inferredExtension.value);
const { download } = useDownloadFileFromBase64Refs(
  {
    source: base64Input,
    filename: fileName,
    extension: effectiveExtension,
  });
const base64InputValidation = useValidation({
  source: base64Input,
  rules: [
    {
      message: 'Invalid base 64 string',
      validator: value => isValidBase64(value.trim()),
    },
  ],
});

const canPreview = computed(() => Boolean(base64ImageSource(base64Input.value)) && base64InputValidation.isValid);
const preview = ref<string>();
const downloadFailed = ref(false);
watch(base64Input, () => {
  preview.value = undefined;
  downloadFailed.value = false;
});

function previewImage() {
  if (canPreview.value) {
    preview.value = base64ImageSource(base64Input.value);
  }
}

function downloadFile() {
  downloadFailed.value = false;
  if (!base64InputValidation.isValid) {
    return;
  }

  try {
    download();
  }
  catch {
    downloadFailed.value = true;
  }
}

const fileInput = ref() as Ref<File>;
const { base64: fileBase64 } = useBase64(fileInput);
const { copy: copyFileBase64 } = useCopy({ source: fileBase64, text: 'Base64 string copied to the clipboard' });

async function onUpload(file: File) {
  if (file) {
    fileInput.value = file;
  }
}
</script>

<template>
  <c-card title="Base64 to file">
    <n-grid cols="3" x-gap="12">
      <n-gi span="2">
        <c-input-text
          v-model:value="fileName"
          label="File Name"
          placeholder="Download filename"
          mb-2
        />
      </n-gi>
      <n-gi>
        <c-input-text
          v-model:value="fileExtension"
          label="Extension"
          :placeholder="t('toolInterface.base64.autoExtension', { extension: inferredExtension })"
          mb-2
        />
      </n-gi>
    </n-grid>
    <c-input-text
      v-model:value="base64Input"
      multiline
      placeholder="Put your base64 file string here..."
      rows="5"
      :validation="base64InputValidation"
      mb-2
    />

    <div flex justify-center py-2>
      <img v-if="preview" :src="preview" :alt="$t('toolInterface.base64.imagePreview')" class="preview-image">
    </div>

    <div flex justify-center gap-3>
      <c-button :disabled="!canPreview" @click="previewImage()">
        Preview image
      </c-button>
      <c-button :disabled="base64Input === '' || !base64InputValidation.isValid" @click="downloadFile()">
        Download file
      </c-button>
    </div>
    <p v-if="downloadFailed" role="alert">
      {{ t('toolInterface.base64.downloadFailed') }}
    </p>
  </c-card>

  <c-card title="File to base64">
    <c-file-upload title="Drag and drop a file here, or click to select a file" @file-upload="onUpload" />
    <c-input-text :value="fileBase64" multiline readonly placeholder="File in base64 will be here" rows="5" my-2 />

    <div flex justify-center>
      <c-button @click="copyFileBase64()">
        Copy
      </c-button>
    </div>
  </c-card>
</template>

<style lang="less" scoped>
.preview-image { max-width: 100%; max-height: 400px; }
::v-deep(.n-upload-trigger) {
  width: 100%;
}
</style>
