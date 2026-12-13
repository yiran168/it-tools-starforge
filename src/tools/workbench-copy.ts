import { computed, onScopeDispose, ref, watch } from 'vue';
import type { Ref } from 'vue';

import { writeClipboardText } from '@/composable/clipboard-write';

export function useWorkbenchCopy(source: Readonly<Ref<string>>) {
  const status = ref<'idle' | 'copied' | 'error'>('idle');
  let request = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  function reset() {
    request++;
    clearTimeout(timer);
    status.value = 'idle';
  }
  watch(source, reset, { flush: 'sync' });
  onScopeDispose(reset);

  async function copy() {
    reset();
    const current = request;
    if (!source.value) {
      return;
    }
    const copied = await writeClipboardText(source.value);
    if (current === request) {
      status.value = copied ? 'copied' : 'error';
      if (copied) {
        timer = setTimeout(reset, 1500);
      }
    }
  }
  return {
    copy,
    isJustCopied: computed(() => status.value === 'copied'),
    failed: computed(() => status.value === 'error'),
  };
}
