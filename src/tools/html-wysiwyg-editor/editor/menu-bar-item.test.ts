import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { h, markRaw } from 'vue';
import MenuBarItem from './menu-bar-item.vue';

describe('Editor toolbar accessibility', () => {
  it('exposes the command name and distinguishes toggle buttons from one-shot actions', async () => {
    const action = vi.fn();
    const wrapper = mount(MenuBarItem, {
      props: { icon: markRaw({ render: () => h('svg') }), title: 'Bold', action, isActive: () => false },
      global: { plugins: [createPinia()] },
    });
    const button = wrapper.get('button');
    expect(button.attributes('aria-label')).toBe('Bold');
    expect(button.attributes('aria-pressed')).toBe('false');
    await button.trigger('click');
    expect(action).toHaveBeenCalledTimes(1);
    await wrapper.setProps({ isActive: () => true });
    expect(button.attributes('aria-pressed')).toBe('true');
    await wrapper.setProps({ title: 'Undo', isActive: undefined });
    expect(button.attributes('aria-label')).toBe('Undo');
    expect(button.attributes('aria-pressed')).toBeUndefined();
  });
});
