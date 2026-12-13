import { expect, test } from '@playwright/test';

test('preserves YAML comments across a document stream', async ({ page }) => {
  await page.goto('/yaml-prettify');
  const raw = '# note\na: 1\n---\nfalse';
  await page.getByTestId('input').fill(raw);
  await page.getByLabel(/Keep comments/).check();
  await expect(page.getByTestId('area-content')).toHaveText(raw);
});
