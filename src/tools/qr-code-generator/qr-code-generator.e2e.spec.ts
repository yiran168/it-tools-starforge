import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('downloads real vector QR, removes stale output and recovers after overflow', async ({ page }) => {
  await page.goto('/qrcode-generator');
  const input = page.getByPlaceholder('Your link or text...');
  const vector = page.getByRole('button', { name: 'Download SVG' });
  await input.fill(' 星轨 ');
  const download = page.waitForEvent('download');
  await vector.click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('qr-code.svg');
  expect(await readFile(await file.path(), 'utf8')).toMatch(/<svg[^>]*>[\s\S]*<path/);
  await input.clear();
  await expect(vector).toHaveCount(0);
  await input.fill('a'.repeat(3100));
  await expect(page.getByText('Could not generate a QR code.', { exact: false })).toBeVisible();
  await expect(vector).toHaveCount(0);
  await input.fill('valid');
  await expect(vector).toBeVisible();
});

test('changes the exported PNG dimensions and warns about an undersized quiet zone', async ({ page }) => {
  await page.goto('/qrcode-generator');
  await page.getByLabel('PNG size').selectOption('256');
  await page.getByLabel('Quiet zone (modules)').selectOption('2');
  await expect(page.getByRole('status').filter({ hasText: 'For reliable scanning' })).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG' }).click();
  const data = await readFile(await (await download).path());
  expect(data.readUInt32BE(16)).toBe(256);
  expect(data.readUInt32BE(20)).toBe(256);
});
