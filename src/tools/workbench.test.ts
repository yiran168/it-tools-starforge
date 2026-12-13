// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { createI18n } from 'vue-i18n';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ToCsv from './json-to-csv/json-to-csv.vue';
import Csv from './csv-to-json/csv-to-json.vue';
import Types from './json-to-typescript/json-to-typescript.vue';
import Contrast from './contrast-checker/contrast-checker.vue';

import WorkbenchOutput from './workbench-output.vue';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function options(locale = 'en') {
  return { global: { plugins: [createPinia(), createI18n({ legacy: false, locale })] } };
}

describe('workbench tools', () => {
  it('handles quoted data, invalid rows, headers and delimiters without showing stale output', async () => {
    const wrapper = mount(Csv, options());
    const input = wrapper.get('[data-test-id="csv-input"]');
    const output = '[data-test-id="workbench-output"]';
    expect(wrapper.findAll('button[tabindex="-1"]')).toHaveLength(3);
    await input.setValue('id,name\n001,"Kyoto, JP"');
    expect((wrapper.get(output).element as HTMLTextAreaElement).value).toContain('"id": "001"');
    expect(wrapper.findAll('button[tabindex="-1"]')).toHaveLength(0);
    await input.setValue('id,name\n001');
    expect(wrapper.get('[role="alert"]').text()).toContain('Record 2');
    expect(wrapper.find(output).exists()).toBe(false);
    await wrapper.get('[data-test-id="csv-header"]').setValue(false);
    await wrapper.get('select').setValue('\t');
    await input.setValue('001\tKyoto');
    expect((wrapper.get(output).element as HTMLTextAreaElement).value).toContain('"column_2": "Kyoto"');
    wrapper.unmount();
  });
  it('handles JSON5 arrays and rejects incompatible data instead of showing empty output', async () => {
    const wrapper = mount(ToCsv, options('zh'));
    const input = wrapper.get('[data-test-id="input"]');
    await input.setValue('[{a:\'京都, 日本\',b:1,}]');
    expect((wrapper.get('[data-test-id="workbench-output"]').element as HTMLTextAreaElement).value).toBe('a,b\n"京都, 日本",1');
    await input.setValue('{}');
    expect(wrapper.get('[role="alert"]').text()).toContain('JSON 数组');
    expect(wrapper.find('[data-test-id="workbench-output"]').exists()).toBe(false);
    await input.setValue(`[${' '.repeat(1_000_000)}]`);
    expect(wrapper.get('[role="alert"]').text()).toContain('100 万');
    wrapper.unmount();
  });
  it('loads a localized TypeScript example, clears output and flags invalid JSON', async () => {
    const wrapper = mount(Types, options('zh'));
    const buttons = wrapper.findAll('button');
    expect(buttons[0].text()).toBe('加载示例');
    await buttons[0].trigger('click');
    const output = wrapper.get('[data-test-id="workbench-output"]').element as HTMLTextAreaElement;
    expect(output.value).toContain('open?: boolean;');
    await buttons[1].trigger('click');
    expect(output.value).toBe('');
    await wrapper.get('[data-test-id="typescript-input"]').setValue('[');
    expect(wrapper.get('[role="alert"]').text()).toContain('JSON');
    wrapper.unmount();
  });
  it('shows unrounded contrast status and recovers from an invalid swatch', async () => {
    const wrapper = mount(Contrast, options());
    const bg = wrapper.get('[data-test-id="contrast-bg"]');
    const fg = wrapper.get('[data-test-id="contrast-fg"]');
    await bg.setValue('#fff');
    await fg.setValue('#747c32');
    expect(wrapper.get('output').text()).toBe('< 4.50 : 1');
    expect(wrapper.get('td').text()).toContain('Fail');
    await wrapper.findAll('button')[1].trigger('click');
    expect(wrapper.get('output').text()).toBe('21.00 : 1');
    await wrapper.findAll('button')[0].trigger('click');
    expect((fg.element as HTMLInputElement).value).toBe('#fff');
    await bg.setValue('bad!');
    expect(wrapper.get('[role="alert"]').text()).toContain('hex');
    expect(wrapper.find('output').exists()).toBe(false);
    wrapper.unmount();
  });
});

describe('workbench exports', () => {
  it('bounds the preview without splitting emoji or shortening either export', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const value = `${'a'.repeat(32767)}🌟more`;
    const wrapper = mount(WorkbenchOutput, {
      ...options(),
      props: { value, filename: 'records.json', label: 'JSON' },
    });
    expect(wrapper.get('[role="status"]').text()).toContain('Partial');
    expect((wrapper.get('textarea').element as HTMLTextAreaElement).value).toBe('a'.repeat(32767));
    const [download, copy] = wrapper.findAll('button');
    await copy.trigger('click');
    await flushPromises();
    expect(writeText).toHaveBeenCalledWith(value);
    expect(copy.text()).toBe('Copied');
    vi.useFakeTimers();
    const createObjectURL = vi.fn().mockReturnValue('blob:test');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.download).toBe('records.json');
      expect(this.href).toBe('blob:test');
    });
    await download.trigger('click');
    expect(click).toHaveBeenCalledOnce();
    expect(createObjectURL.mock.calls[0][0].size).toBe(new Blob([value]).size);
    expect(createObjectURL.mock.calls[0][0].type).toBe('application/json;charset=utf-8');
    vi.advanceTimersByTime(1000);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:test');
    await wrapper.setProps({ value: 'next' });
    expect(copy.text()).toBe('Copy result');
    expect(wrapper.find('[role="status"]').exists()).toBe(false);
    wrapper.unmount();
  });
  it('reports denied writes and failed downloads, and clears errors on edit', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });
    vi.stubGlobal('URL', {
      createObjectURL: () => {
        throw new Error('unsupported');
      },
    });
    const wrapper = mount(WorkbenchOutput, {
      ...options('zh'),
      props: { value: 'sample', filename: 'types.ts', label: 'TypeScript' },
    });
    const [download, copy] = wrapper.findAll('button');
    await copy.trigger('click');
    await flushPromises();
    expect(wrapper.get('[role="alert"]').text()).toContain('剪贴板');
    await download.trigger('click');
    expect(wrapper.findAll('[role="alert"]')).toHaveLength(2);
    await wrapper.setProps({ value: 'next' });
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    wrapper.unmount();
  });
  it('does not show stale write feedback after colors change', async () => {
    let finish!: () => void;
    const writeText = vi.fn().mockReturnValue(new Promise<void>((resolve) => {
      finish = resolve;
    }));
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const wrapper = mount(Contrast, options());
    const copy = wrapper.findAll('button')[2];
    await copy.trigger('click');
    expect(writeText).toHaveBeenCalledWith('color: #5042a8;\nbackground-color: #f6f4ff;');
    await wrapper.get('[data-test-id="contrast-fg"]').setValue('#fff');
    finish();
    await flushPromises();
    expect(copy.text()).toBe('Copy CSS');
    wrapper.unmount();
  });
  it('cleans up the legacy clipboard field even if copying is unsupported', async () => {
    vi.stubGlobal('navigator', {});
    const wrapper = mount(Contrast, options());
    const count = document.querySelectorAll('textarea').length;
    await wrapper.findAll('button')[2].trigger('click');
    expect(document.querySelectorAll('textarea')).toHaveLength(count);
    expect(wrapper.get('[role="alert"] pre').text()).toContain('color: #5042a8;');
    wrapper.unmount();
  });
});
