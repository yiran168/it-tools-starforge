import { expect, test } from '@playwright/test';

test('lets keyboard users scroll long code without widening a narrow page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/json-prettify');
  await page.locator('#sf-main textarea').fill(JSON.stringify({ example: 'starforge'.repeat(75) }));
  const output = page.getByRole('region', { name: 'Code output' });
  await expect(output.getByTestId('area-content')).toContainText('starforge');
  expect(await output.evaluate(el => el.scrollWidth)).toBeGreaterThan(320);
  await output.focus();
  await expect(output).toBeFocused();
  await output.press('ArrowRight');
  await expect.poll(() => output.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('names both Base64 mode switches in Chinese and keeps encoding functional', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('locale', 'zh'));
  await page.goto('/base64-string-converter');
  const encode = page.getByRole('switch', { name: '编码为 URL 安全的 Base64' });
  const decode = page.getByRole('switch', { name: '解码 URL 安全的 Base64' });
  await expect(encode).not.toBeChecked();
  await expect(decode).not.toBeChecked();
  await page.getByRole('textbox', { name: 'String to encode' }).fill('a');
  await expect(page.getByRole('textbox', { name: 'Base64 of string' })).toHaveValue('YQ==');
  await encode.press('Space');
  await expect(encode).toBeChecked();
  await expect(page.getByRole('textbox', { name: 'Base64 of string' })).toHaveValue('YQ');
});
