<script setup lang="ts">
import { NSelect } from 'naive-ui';
import { metadataPreview } from './meta-tag-generator.service';
import { image, ogSchemas, twitter, website } from './og-schemas';
import type { OGSchemaType, OGSchemaTypeElementSelect } from './OGSchemaType.type';
import TextareaCopyable from '@/components/TextareaCopyable.vue';

const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));

const metadata = ref<{ type: string; [k: string]: any }>({
  'type': 'website',
  'twitter:card': 'summary_large_image',
});

// Schema-specific fields can have different shapes even under the same key.
watch(() => metadata.value.type, (_next, previous) => {
  for (const { key } of ogSchemas[previous]?.elements ?? []) {
    delete metadata.value[key];
  }
});

const sections = computed(() => {
  const secs: OGSchemaType[] = [website, image, twitter];
  const additionalSchema = ogSchemas[metadata.value.type];

  if (additionalSchema) {
    secs.push(additionalSchema);
  }

  return secs;
});

const preview = computed(() => metadataPreview(metadata.value, zh.value));
</script>

<template>
  <div>
    <div v-for="{ name, elements } of sections" :key="name" style="margin-bottom: 15px">
      <div mb-5px>
        {{ name }}
      </div>

      <n-input-group v-for="{ key, type, label, placeholder, ...element } of elements" :key="key">
        <n-input-group-label style="flex: 0 0 110px">
          {{ label }}
        </n-input-group-label>

        <c-input-text v-if="type === 'input'" v-model:value="metadata[key]" :test-id="key" :placeholder="placeholder" clearable />
        <n-dynamic-input
          v-else-if="type === 'input-multiple'"
          v-model:value="metadata[key]"
          :min="1"
          :placeholder="placeholder"
          :default-value="['']"
          :show-sort-button="true"
        />

        <NSelect
          v-else-if="type === 'select'"
          v-model:value="metadata[key]"
          w-full
          :placeholder="placeholder"
          :options="(element as OGSchemaTypeElementSelect).options"
        />
      </n-input-group>
    </div>
  </div>
  <div>
    <c-card :title="zh ? '搜索摘要示意' : 'Search snippet preview'" class="mb-4">
      <p class="snippet">
        {{ preview.url || (zh ? '页面地址' : 'Page URL') }}
      </p>
      <div class="snippet text-xl font-bold">
        {{ preview.title || (zh ? '页面标题' : 'Page title') }}
      </div>
      <p class="snippet">
        {{ preview.description || (zh ? '页面描述' : 'Page description') }}
      </p>
      <p>
        {{ zh ? '标题' : 'Title' }}: {{ Array.from(preview.title).length }} ·
        {{ zh ? '描述' : 'Description' }}: {{ Array.from(preview.description).length }}
      </p>
      <small>{{ zh ? '实际摘要可能不同。不会加载外部页面或图片。' : 'Actual snippets may differ. No pages or images are fetched.' }}</small>
    </c-card>
    <div v-if="preview.issues.length" role="alert">
      <p v-for="issue of preview.issues" :key="issue">
        {{ issue }}
      </p>
    </div>
    <n-form-item v-else :label="zh ? '页面标签' : 'Your meta tags'">
      <TextareaCopyable :value="preview.html" language="html" />
    </n-form-item>
  </div>
</template>

<style lang="less" scoped>
.snippet { overflow-wrap: anywhere; }

.n-input-group {
  margin-bottom: 5px;
}

::v-deep(.n-form-item-blank) {
  min-height: 0 !important;
}
::v-deep(.n-dynamic-input-item) {
  margin-bottom: 5px;
}
</style>
