import { afterEach, describe, expect, it, vi } from 'vitest';
import { writeClipboardText } from './clipboard-write';

const originalExecCommand = Object.getOwnPropertyDescriptor(document, 'execCommand');

function setLegacyCommand(value: () => boolean) {
  Object.defineProperty(document, 'execCommand', { configurable: true, value });
}

afterEach(() => {
  vi.unstubAllGlobals();
  if (originalExecCommand) {
    Object.defineProperty(document, 'execCommand', originalExecCommand);
  }
  else {
    Reflect.deleteProperty(document, 'execCommand');
  }
  document.body.replaceChildren();
});

describe('clipboard writes', () => {
  it('checks the native fallback result and restores focus and selection', async () => {
    vi.stubGlobal('navigator', {});
    const original = document.createElement('input');
    original.value = 'original';
    document.body.appendChild(original);
    original.focus();
    original.setSelectionRange(2, 4, 'backward');
    const command = vi.fn(() => {
      const temporary = document.activeElement as HTMLTextAreaElement;
      expect(temporary.value).toBe('星轨');
      expect(temporary.selectionStart).toBe(0);
      expect(temporary.selectionEnd).toBe(2);
      return true;
    });
    setLegacyCommand(command);
    await expect(writeClipboardText('星轨')).resolves.toBe(true);
    expect(command).toHaveBeenCalledWith('copy');
    expect(document.querySelector('textarea')).toBeNull();
    expect(document.activeElement).toBe(original);
    expect([original.selectionStart, original.selectionEnd, original.selectionDirection]).toEqual([2, 4, 'backward']);
  });

  it.each([
    () => false,
    () => {
      throw new Error('blocked');
    },
  ])('returns false and removes the temporary field when a legacy copy fails', async (command) => {
    vi.stubGlobal('navigator', {});
    setLegacyCommand(command);
    await expect(writeClipboardText('unchanged')).resolves.toBe(false);
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('does not call the legacy command after the modern clipboard API denies access', async () => {
    const command = vi.fn(() => true);
    setLegacyCommand(command);
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    await expect(writeClipboardText('sample')).resolves.toBe(false);
    expect(writeText).toHaveBeenCalledWith('sample');
    expect(command).not.toHaveBeenCalled();
  });
});
