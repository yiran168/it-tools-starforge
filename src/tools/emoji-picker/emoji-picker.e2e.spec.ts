import { expect, test } from '@playwright/test';

test('looks up an entire joined emoji by all of its code points', async ({ page }) => {
  await page.goto('/emoji-picker');
  const search = page.getByPlaceholder('Search emojis', { exact: false });
  await search.fill('U+1F469 U+200D U+1F4BB');
  await expect(page.getByText('Search result', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '👩‍💻' }).or(page.getByText('👩‍💻', { exact: true }))).toBeVisible();
  await expect(page.getByRole('button', { name: '0x1f469 0x200d 0x1f4bb', exact: true })).toBeVisible();
});
