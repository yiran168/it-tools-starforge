<script setup lang="ts">
const props = withDefaults(defineProps<{
  accept: string
  value: string
  label?: string
  limit?: number
}>(), { limit: 1_000_000 });

const emit = defineEmits<{ (event: 'load', value: string, filename: string): void }>();
const { locale } = useI18n();
const zh = computed(() => locale.value.startsWith('zh'));
const reading = ref(false);
const issue = ref<'size' | 'read' | ''>('');
let request = 0;

// Ignore stale reads after another selection, navigation or manual editing.
function invalidate() {
  request++;
  reading.value = false;
  issue.value = '';
}

watch(() => props.value, invalidate, { flush: 'sync' });
onBeforeUnmount(invalidate);

async function choose(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  target.value = '';
  if (!file) {
    return;
  }
  invalidate();
  const id = request;
  if (file.size > props.limit * 4 + 3) {
    issue.value = 'size';
    return;
  }
  reading.value = true;
  try {
    const bytes = await file.arrayBuffer();
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    if (request !== id) {
      return;
    }
    if (text.length > props.limit) {
      issue.value = 'size';
      return;
    }
    if (text.includes('\0')) {
      issue.value = 'read';
      return;
    }
    emit('load', text, file.name);
  }
  catch {
    if (request === id) {
      issue.value = 'read';
    }
  }
  finally {
    if (request === id) {
      reading.value = false;
    }
  }
}
</script>

<template>
  <div class="data-file">
    <label>
      <input type="file" :accept="accept" :aria-label="label || (zh ? '打开本地文件' : 'Open local file')" @change="choose">
      <span>{{ reading ? (zh ? '读取中…' : 'Reading…') : label || (zh ? '打开文件' : 'Open file') }}</span>
    </label>
    <span v-if="issue" role="alert">
      <template v-if="issue === 'size'">
        {{ zh ? '文件过大，请分批处理。字符上限：' : 'Split the file into batches. Character limit: ' }}{{ limit.toLocaleString() }}
      </template>
      <template v-else>
        {{ zh ? '无法读取，请使用 UTF-8 文本文件。' : 'Unable to read this file. Choose a UTF-8 text file.' }}
      </template>
    </span>
  </div>
</template>

<style scoped>
.data-file { display: inline-flex; flex-wrap: wrap; gap: 8px; align-items: center; min-width: 0; }
.data-file label {
  position: relative; display: inline-flex; align-items: center; justify-content: center;
  min-height: 40px; padding-inline: 14px; overflow: hidden; border-radius: 9px;
  background: var(--sf-soft); color: var(--sf-accent); font-weight: 600; cursor: pointer;
}
.data-file label:focus-within { outline: 2px solid currentColor; outline-offset: 3px; }
.data-file input { position: absolute; inset: 0; width: 100%; opacity: 0; cursor: pointer; }
.data-file [role=alert] { overflow-wrap: anywhere; }
</style>
