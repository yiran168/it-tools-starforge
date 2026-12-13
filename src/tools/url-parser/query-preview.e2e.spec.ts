import { expect, test } from '@playwright/test';

test('edits a URL locally without losing duplicates, flags or escapes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/url-parser');
  const source = page.getByTestId('url-source');
  const preview = page.getByTestId('url-preview');
  const input = 'https://me:demo@example.test/?color=a%20b&color=blue&flag&utm_source=test#top';
  await source.fill(input);
  await page.getByTestId('url-remove-tracking').click();
  await expect(preview).toHaveValue('https://example.test/?color=a%20b&color=blue&flag#top');
  await page.getByRole('checkbox', { name: 'Keep entry 2' }).uncheck();
  await page.getByTestId('url-new-name').fill('lang');
  await page.getByTestId('url-new-value').fill('字 +');
  await page.getByTestId('url-add').click();
  await expect(preview).toHaveValue('https://example.test/?color=a%20b&flag&lang=%E5%AD%97+%2B#top');
  await expect(source).toHaveValue(input);
  await page.getByTestId('url-reset').click();
  await page.getByRole('checkbox', { name: 'Include username and password' }).check();
  await expect(preview).toHaveValue(input);
  await expect.poll(() => page.getByLabel('Hostname', { exact: true }).evaluate(el => el.clientWidth)).toBeGreaterThan(135);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await source.fill('not a url');
  await expect(preview).toHaveCount(0);
  await expect(page.locator('.url-parameter')).toHaveCount(0);
});
