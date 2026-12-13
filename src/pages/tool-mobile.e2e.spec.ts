import { expect, test } from '@playwright/test';
import type { Locator } from '@playwright/test';

test.use({ viewport: { width: 320, height: 800 }, serviceWorkers: 'block' });

async function expectFullyInsideViewport(locator: Locator) {
  await expect(locator).toBeVisible();
  const bounds = await locator.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds?.x ?? -1).toBeGreaterThanOrEqual(0);
  expect((bounds?.x ?? 0) + (bounds?.width ?? 320)).toBeLessThanOrEqual(320);
}

test('UUID and MAC selectors retain fully visible options at 320px', async ({ page }) => {
  await page.goto('/uuid-generator');
  const version = page.getByRole('group', { name: 'UUID version' });
  const v5 = version.getByRole('button', { name: 'v5', exact: true });
  await expectFullyInsideViewport(v5);
  await v5.click();
  await expect(v5).toHaveAttribute('aria-pressed', 'true');

  await page.goto('/mac-address-generator');
  const casing = page.getByRole('group', { name: 'Case:' });
  const lowercase = casing.getByRole('button', { name: 'Lowercase', exact: true });
  await expectFullyInsideViewport(lowercase);
  await lowercase.click();
  await expect(lowercase).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('main pre')).toHaveText(/^[0-9a-f:-]+$/);
});

test('list conversion, encryption and duplicate URL parameters fit narrow forms', async ({ page }) => {
  await page.goto('/list-converter');
  await expectFullyInsideViewport(page.getByPlaceholder('Item suffix'));
  await expectFullyInsideViewport(page.getByPlaceholder('List suffix'));

  await page.goto('/encryption');
  const fields = page.getByLabel('Your secret key:', { exact: true });
  await expect(fields).toHaveCount(2);
  for (const field of await fields.all()) {
    await expectFullyInsideViewport(field);
  }

  await page.goto('/url-parser');
  await page.getByRole('textbox', { name: 'URL to parse' }).fill('https://example.test/?color=red&color=blue&empty=');
  const parameters = page.locator('.url-parameter');
  await expect(parameters).toHaveCount(3);
  for (const [index, value] of ['red', 'blue', ''].entries()) {
    const output = parameters.nth(index).locator('input').last();
    await expect(output).toHaveValue(value);
    await expectFullyInsideViewport(output);
  }
});
