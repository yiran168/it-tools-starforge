import { useMessage } from 'naive-ui';
import { computed, getCurrentScope, onScopeDispose, ref, toValue, watch } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import { canWriteClipboard, writeClipboardText } from './clipboard-write';
import { translate } from '@/plugins/i18n.plugin';

export function useCopy({ source, text = 'Copied to the clipboard', createToast = true }: { source?: MaybeRefOrGetter<string>; text?: string; createToast?: boolean } = {}) {
  const message = useMessage();
  const copiedText = ref('');
  const isJustCopied = ref(false);
  let request = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function reset() {
    request++;
    clearTimeout(timer);
    isJustCopied.value = false;
  }

  // Some existing consumers render copied JSON values without their own setup scope.
  if (getCurrentScope()) {
    if (source !== undefined && typeof source !== 'string') {
      watch(() => toValue(source), reset, { flush: 'sync' });
    }
    onScopeDispose(reset);
  }

  return {
    isSupported: computed(canWriteClipboard),
    text: copiedText,
    isJustCopied,
    async copy(content?: string, { notificationMessage }: { notificationMessage?: string } = {}) {
      reset();
      const current = request;
      const value = source === undefined ? content : toValue(source);
      if (value == null) {
        return;
      }

      const copied = await writeClipboardText(value);
      if (current !== request) {
        return;
      }
      if (!copied) {
        const key = 'clipboard.writeFailed';
        const label = translate(key);
        message.error(label === key ? 'Could not copy to the clipboard.' : label);
        return;
      }

      copiedText.value = value;
      isJustCopied.value = true;
      timer = setTimeout(reset, 1500);
      if (createToast) {
        message.success(notificationMessage ?? text);
      }
    },
  };
}
