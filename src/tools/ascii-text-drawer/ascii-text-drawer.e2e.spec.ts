import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

test('ASCII art works without a font CDN and recovers from an optional font failure', async ({ page }) => {
  const fontRequests: string[] = [];
  await page.route('https://unpkg.com/figlet@1.6.0/fonts/**', (route) => {
    fontRequests.push(route.request().url());
    return route.abort();
  });
  await page.goto('/ascii-text-drawer');
  const output = page.getByTestId('area-content');
  await expect(output).not.toBeEmpty();
  const initial = await output.innerText();
  await page.getByRole('textbox', { name: 'Your text:' }).fill('TEST');
  await expect(output).not.toHaveText(initial);
  expect(fontRequests).toEqual([]);

  const font = page.locator('.c-select-input');
  await font.click();
  await page.locator('.c-select-dropdown-option').getByText('Slant', { exact: true }).click();
  await expect(page.getByText('Could not load this font.', { exact: false })).toBeVisible();
  expect(fontRequests).toHaveLength(1);

  await font.click();
  await page.locator('.c-select-dropdown-option').getByText('Standard', { exact: true }).click();
  await expect(output).not.toBeEmpty();
});

test('spacing changes the artwork and TXT preserves the exact layout', async ({ page }) => {
  await page.goto('/ascii-text-drawer');
  const output = page.getByTestId('area-content');
  const initial = await output.textContent();
  await page.getByRole('radio', { name: 'Full width' }).check();
  await expect(output).not.toHaveText(initial ?? '');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download TXT' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('ascii-art.txt');
  expect(await readFile(await file.path(), 'utf8')).toBe(await output.textContent());
});
