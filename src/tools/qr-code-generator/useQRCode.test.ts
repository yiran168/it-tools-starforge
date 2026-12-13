import QRCode from 'qrcode';
import { nextTick, ref } from 'vue';
import { expect, it, vi } from 'vitest';
import { useQRCode } from './useQRCode';

vi.mock('qrcode', () => ({
  default: {
    toDataURL: vi.fn(),
    toString: vi.fn(async () => '<svg/>'),
  },
}));

it('keeps literal whitespace and discards out-of-order renders, errors and cleared output', async () => {
  const text = ref(' A ');
  let finish!: (value: string) => void;
  const first = new Promise<string>((resolve) => {
    finish = resolve;
  });
  const encode = vi.mocked(QRCode.toDataURL);
  encode.mockImplementationOnce(() => first).mockImplementationOnce(async () => 'fresh');
  const { qrcode, svg, failed } = useQRCode({
    text,
    includeSvg: true,
    color: { background: '#fff', foreground: '#000' },
  });
  expect(encode).toHaveBeenCalledWith(' A ', expect.anything());
  expect(QRCode.toString).toHaveBeenCalledWith(' A ', expect.objectContaining({ type: 'svg' }));
  text.value = 'B';
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(qrcode.value).toBe('fresh');
  finish('stale');
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(qrcode.value).toBe('fresh');
  expect(svg.value).toMatch(/^data:image\/svg\+xml;base64,/);
  encode.mockImplementationOnce(async () => {
    throw new Error('Too long');
  });
  text.value = 'C';
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(failed.value).toBe(true);
  expect(qrcode.value).toBe('');
  expect(svg.value).toBe('');
  text.value = '';
  await nextTick();
  expect(failed.value).toBe(false);
  expect(qrcode.value).toBe('');
});
