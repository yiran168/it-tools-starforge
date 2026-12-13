export function canWriteClipboard() {
  return (typeof navigator !== 'undefined' && typeof navigator.clipboard?.writeText === 'function')
    || (typeof document !== 'undefined' && typeof document.execCommand === 'function');
}

function legacyCopy(value: string) {
  if (typeof document === 'undefined' || typeof document.execCommand !== 'function' || !document.body) {
    return false;
  }

  const previous = document.activeElement;
  const wasTextField = previous instanceof HTMLInputElement || previous instanceof HTMLTextAreaElement;
  const start = wasTextField ? previous.selectionStart : null;
  const end = wasTextField ? previous.selectionEnd : null;
  const direction = wasTextField ? previous.selectionDirection : null;
  const selection = document.getSelection();
  const ranges = selection ? Array.from({ length: selection.rangeCount }, (_, i) => selection.getRangeAt(i).cloneRange()) : [];
  const field = document.createElement('textarea');
  field.value = value;
  field.readOnly = true;
  field.tabIndex = -1;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  (previous?.closest('dialog[open]') ?? document.body).appendChild(field);
  try {
    field.focus({ preventScroll: true });
    field.select();
    return document.execCommand('copy') === true;
  }
  finally {
    field.remove();
    if (previous instanceof HTMLElement && previous.isConnected) {
      previous.focus({ preventScroll: true });
    }
    if (wasTextField && start !== null && end !== null) {
      previous.setSelectionRange(start, end, direction ?? undefined);
    }
    else if (selection && ranges.length) {
      selection.removeAllRanges();
      for (const range of ranges) {
        selection.addRange(range);
      }
    }
  }
}

export async function writeClipboardText(value: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.clipboard?.writeText === 'function') {
      await navigator.clipboard.writeText(value);
      return true;
    }
    return legacyCopy(value);
  }
  catch {
    // A permission denial is not success. Leave the result available for manual copying.
    return false;
  }
}
