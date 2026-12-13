<script setup lang="ts">
import * as monaco from 'monaco-editor/esm/vs/editor/edcore.main';
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker.js?worker';
import { useStyleStore } from '@/stores/style.store';

const props = withDefaults(defineProps<{ options?: monaco.editor.IDiffEditorOptions }>(), { options: () => ({}) });
const { options } = toRefs(props);

const editorContainer = ref<HTMLElement | null>(null);
let editor: monaco.editor.IStandaloneDiffEditor | null = null;

// Leave an existing host worker provider intact.
const environment = window.MonacoEnvironment;
if (!environment?.getWorker && !environment?.getWorkerUrl) {
  window.MonacoEnvironment = { ...environment, getWorker: () => new EditorWorker() };
}

monaco.editor.defineTheme('it-tools-dark', {
  base: 'vs-dark',
  inherit: true,
  rules: [],
  colors: {
    'editor.background': '#00000000',
  },
});

monaco.editor.defineTheme('it-tools-light', {
  base: 'vs',
  inherit: true,
  rules: [],
  colors: {
    'editor.background': '#00000000',
  },
});

const styleStore = useStyleStore();

watch(
  () => styleStore.isDarkTheme,
  isDarkTheme => monaco.editor.setTheme(isDarkTheme ? 'it-tools-dark' : 'it-tools-light'),
  { immediate: true },
);

watch(
  () => options.value,
  options => editor?.updateOptions(options),
  { immediate: true, deep: true },
);

useResizeObserver(editorContainer, () => {
  editor?.layout();
});

onMounted(() => {
  if (!editorContainer.value) {
    return;
  }

  editor = monaco.editor.createDiffEditor(editorContainer.value, {
    originalEditable: true,
    minimap: {
      enabled: false,
    },
    ...options.value,
  });

  editor.setModel({
    original: monaco.editor.createModel('original text', 'plaintext'),
    modified: monaco.editor.createModel('modified text', 'plaintext'),
  });
});

onBeforeUnmount(() => {
  const models = editor?.getModel();
  editor?.dispose();
  editor = null;
  models?.original.dispose();
  models?.modified.dispose();
});
</script>

<template>
  <div ref="editorContainer" h-600px />
</template>
