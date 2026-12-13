<script setup lang="ts">
import { MessageType } from 'composerize-ts';
import { convertRun } from './docker-compose.service';
import { useDownloadFileFromBase64 } from '@/composable/downloadBase64';
import { textToBase64 } from '@/utils/base64';
import TextareaCopyable from '@/components/TextareaCopyable.vue';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const example = 'docker run --name demo -p 8080:80 --restart always --log-opt max-size=1g nginx:alpine';
const dockerRun = ref(example);
const conversionResult = computed(() => convertRun(dockerRun.value, zh.value));
const dockerCompose = computed(() => conversionResult.value.yaml);
const notImplemented = computed(() =>
  conversionResult.value.messages.filter(msg => msg.type === MessageType.notImplemented).map(msg => msg.value),
);
const notComposable = computed(() =>
  conversionResult.value.messages.filter(msg => msg.type === MessageType.notTranslatable).map(msg => msg.value),
);
const errors = computed(() =>
  conversionResult.value.messages
    .filter(msg => msg.type === MessageType.errorDuringConversion)
    .map(msg => msg.value),
);
const dockerComposeBase64 = computed(() => `data:application/yaml;base64,${textToBase64(dockerCompose.value)}`);
const { download } = useDownloadFileFromBase64({ source: dockerComposeBase64, filename: 'docker-compose.yml' });
</script>

<template>
  <div>
    <c-input-text
      v-model:value="dockerRun"
      :label="zh ? 'docker run 命令' : 'Your docker run command:'" test-id="docker-input"
      style="font-family: monospace"

      raw-text multiline monospace
      placeholder="Your docker run command to convert..."
      rows="3"
    />

    <div class="my-3 flex flex-wrap gap-2">
      <c-button @click="dockerRun = example">
        {{ zh ? '加载示例' : 'Load example' }}
      </c-button>
      <c-button :disabled="!dockerRun" @click="dockerRun = ''">
        {{ zh ? '清空' : 'Clear' }}
      </c-button>
    </div>
    <p>{{ zh ? '只在本地转换文本，不会执行命令。' : 'Local text conversion only. No commands are executed.' }}</p>
    <p v-if="conversionResult.issue" role="alert">
      {{ conversionResult.issue }}
    </p>
    <p v-if="conversionResult.image" role="status" style="overflow-wrap: anywhere">
      {{ zh ? '识别的镜像' : 'Detected image' }}: {{ conversionResult.image }}
    </p>
    <n-divider />

    <TextareaCopyable v-if="dockerCompose" :value="dockerCompose" language="yaml" />

    <div mt-5 flex justify-center>
      <c-button :disabled="dockerCompose === ''" secondary @click="download">
        {{ zh ? '下载' : 'Download' }} docker-compose.yml
      </c-button>
    </div>

    <div v-if="notComposable.length > 0">
      <n-alert :title="zh ? '这些选项无法转换，未写入文件' : 'These options cannot be translated and were omitted'" type="info" mt-5>
        <ul>
          <li v-for="(message, index) of notComposable" :key="index">
            {{ message }}
          </li>
        </ul>
      </n-alert>
    </div>

    <div v-if="notImplemented.length > 0">
      <n-alert
        :title="zh ? '这些选项暂不支持，未写入文件' : 'Unsupported options omitted from the file'"
        type="warning"
        mt-5
      >
        <ul>
          <li v-for="(message, index) of notImplemented" :key="index">
            {{ message }}
          </li>
        </ul>
      </n-alert>
    </div>

    <div v-if="errors.length > 0">
      <n-alert :title="zh ? '请修正以下错误' : 'Fix these errors before exporting'" type="error" mt-5>
        <ul>
          <li v-for="(message, index) of errors" :key="index">
            {{ message }}
          </li>
        </ul>
      </n-alert>
    </div>
  </div>
</template>
