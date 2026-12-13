import { Buffer } from 'node:buffer';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const pixel = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aG5sAAAAASUVORK5CYII=';

test('previews and downloads a raw Base64 image without requesting a URL', async ({ page }) => {
  await page.goto('/base64-file-converter');
  const attemptedRemote: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes(pixel.slice(0, 22))) {
      attemptedRemote.push(request.url());
    }
  });

  const input = page.getByPlaceholder('Put your base64 file string here...');
  await input.fill(pixel);
  await page.getByRole('button', { name: 'Preview image' }).click();
  const preview = page.getByRole('img', { name: 'Preview of the decoded image' });
  await expect.poll(() => preview.evaluate(img => img instanceof HTMLImageElement ? img.naturalWidth : 0)).toBe(1);

  const pendingDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download file' }).click();
  const file = await pendingDownload;
  expect(file.suggestedFilename()).toBe('file.png');
  expect(await readFile(await file.path())).toEqual(Buffer.from(pixel, 'base64'));
  expect(attemptedRemote).toEqual([]);

  await input.fill('c3RhcmZvcmdl');
  await expect(preview).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Preview image' })).toBeDisabled();

  const encoding = page.getByPlaceholder('File in base64 will be here');
  await page.locator('input[type="file"]').setInputFiles({ name: 'star.txt', mimeType: 'text/plain', buffer: Buffer.from('星轨') });
  await expect(encoding).toHaveValue(/;base64,5pif6L2o$/);
});

test('recomputes the automatic extension when pasted data changes', async ({ page }) => {
  await page.goto('/base64-file-converter');
  const input = page.getByPlaceholder('Put your base64 file string here...');
  await input.fill(pixel);
  await expect(page.getByPlaceholder('Auto: .png')).toBeVisible();
  await input.fill('c3RhcmZvcmdl');
  await expect(page.getByPlaceholder('Auto: .txt')).toBeVisible();

  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download file' }).click();
  const textFile = await pending;
  expect(textFile.suggestedFilename()).toBe('file.txt');
  expect(await readFile(await textFile.path(), 'utf8')).toBe('starforge');
});

test('keeps a manually chosen extension when pasted data changes', async ({ page }) => {
  await page.goto('/base64-file-converter');
  const input = page.getByPlaceholder('Put your base64 file string here...');
  await input.fill(pixel);
  await page.getByRole('textbox', { name: 'Extension', exact: true }).fill('.log');
  await input.fill('YQ==');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download file' }).click();
  expect((await pending).suggestedFilename()).toBe('file.log');
});
