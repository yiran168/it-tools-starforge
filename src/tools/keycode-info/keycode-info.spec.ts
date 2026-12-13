// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { describeKey } from './keycode-info.service';

describe('key snapshot', () => {
  it('labels space in a chord while preserving the exact keyboard key', () => {
    const result = describeKey(new KeyboardEvent('keydown', { key: ' ', code: 'Space', ctrlKey: true, shiftKey: true }));
    expect(result.shortcut).toBe('Ctrl + Shift + Space');
    expect(result.details.key).toBe(' ');
  });

  it('does not list a modifier twice', () => {
    const result = describeKey(new KeyboardEvent('keydown', { key: 'Control', ctrlKey: true, location: 2 }));
    expect(result.shortcut).toBe('Ctrl');
    expect(result.locationName).toBe('Right');
  });

  it('exports key details without retaining DOM targets or unrelated data', () => {
    const result = describeKey(new KeyboardEvent('keydown', { key: '1', code: 'Numpad1', location: 3, repeat: true, isComposing: true }));
    expect(result.locationName).toBe('Numpad');
    expect(result.details).toMatchObject({ code: 'Numpad1', repeat: true, isComposing: true });
    expect(result.details).not.toHaveProperty('target');
  });
});
