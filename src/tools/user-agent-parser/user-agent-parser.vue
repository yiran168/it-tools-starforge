<script setup lang="ts">
import { Adjustments, Browser, Cpu, Devices, Engine } from '@vicons/tabler';
import WorkbenchOutput from '../workbench-output.vue';
import { parseAgent } from './user-agent-parser.service';
import UserAgentResultCards from './user-agent-result-cards.vue';
import type { UserAgentResultSection } from './user-agent-parser.types';
import { withDefaultOnError } from '@/utils/defaults';

const ua = ref(navigator.userAgent as string);

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const userAgentInfo = computed(() => withDefaultOnError(() => parseAgent(ua.value), undefined));
const json = computed(() => userAgentInfo.value ? JSON.stringify(userAgentInfo.value, null, 2) : '');
function restore() {
  ua.value = navigator.userAgent;
}

const sections = computed<UserAgentResultSection[]>(() => [
  {
    heading: zh.value ? '浏览器' : 'Browser',
    icon: Browser,
    content: [
      {
        label: zh.value ? '名称' : 'Name',
        getValue: block => block?.browser.name,
        undefinedFallback: zh.value ? '未识别浏览器名称' : 'No browser name available',
      },
      {
        label: zh.value ? '版本' : 'Version',
        getValue: block => block?.browser.version,
        undefinedFallback: zh.value ? '未识别浏览器版本' : 'No browser version available',
      },
    ],
  },
  {
    heading: zh.value ? '渲染引擎' : 'Engine',
    icon: Engine,
    content: [
      {
        label: zh.value ? '名称' : 'Name',
        getValue: block => block?.engine.name,
        undefinedFallback: zh.value ? '未识别渲染引擎名称' : 'No engine name available',
      },
      {
        label: zh.value ? '版本' : 'Version',
        getValue: block => block?.engine.version,
        undefinedFallback: zh.value ? '未识别渲染引擎版本' : 'No engine version available',
      },
    ],
  },
  {
    heading: zh.value ? '操作系统' : 'OS',
    icon: Adjustments,
    content: [
      {
        label: zh.value ? '名称' : 'Name',
        getValue: block => block?.os.name,
        undefinedFallback: zh.value ? '未识别操作系统名称' : 'No OS name available',
      },
      {
        label: zh.value ? '版本' : 'Version',
        getValue: block => block?.os.version,
        undefinedFallback: zh.value ? '未识别系统版本' : 'No OS version available',
      },
    ],
  },
  {
    heading: zh.value ? '设备' : 'Device',
    icon: Devices,
    content: [
      {
        label: zh.value ? '型号' : 'Model',
        getValue: block => block?.device.model,
        undefinedFallback: zh.value ? '未识别设备型号' : 'No device model available',
      },
      {
        label: zh.value ? '类型' : 'Type',
        getValue: block => block?.device.type,
        undefinedFallback: zh.value ? '未识别设备类型' : 'No device type available',
      },
      {
        label: zh.value ? '厂商' : 'Vendor',
        getValue: block => block?.device.vendor,
        undefinedFallback: zh.value ? '未识别设备厂商' : 'No device vendor available',
      },
    ],
  },
  {
    heading: zh.value ? '处理器' : 'CPU',
    icon: Cpu,
    content: [
      {
        label: zh.value ? '架构' : 'Architecture',
        getValue: block => block?.cpu.architecture,
        undefinedFallback: zh.value ? '未识别处理器架构' : 'No CPU architecture available',
      },
    ],
  },
]);
</script>

<template>
  <div>
    <c-input-text
      v-model:value="ua"
      :label="zh ? 'User-Agent 字符串或请求头' : 'User agent string or header'"
      multiline
      :placeholder="zh ? '粘贴 User-Agent…' : 'Put your user-agent here...'"
      clearable
      raw-text
      rows="2"
      autosize
      monospace
      mb-3
    />

    <div class="mb-3 flex flex-wrap gap-2">
      <c-button @click="restore">
        {{ zh ? '使用当前浏览器' : 'Use current browser' }}
      </c-button>
      <c-button @click="ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 Version/16.0 Mobile/15E148 Safari/604.1'">
        {{ zh ? '手机示例' : 'Mobile example' }}
      </c-button>
    </div>
    <p v-if="ua.trim() && !userAgentInfo" role="alert">
      {{ zh ? '请输入一行 User-Agent。' : 'Enter a single User-Agent line.' }}
    </p>
    <UserAgentResultCards :user-agent-info="userAgentInfo" :sections="sections" />
    <details v-if="json" class="mt-4">
      <summary class="cursor-pointer">
        {{ zh ? '查看与导出 JSON' : 'View and export JSON' }}
      </summary>
      <WorkbenchOutput :value="json" label="JSON" filename="user-agent.json" />
    </details>
  </div>
</template>
