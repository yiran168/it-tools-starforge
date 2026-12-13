import { expect, test } from '@playwright/test';

test('shows the selected text size and clips a byte budget without breaking emoji', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/text-statistics');
  const input = page.getByTestId('stats-input');
  const value = 'A👩‍💻星';
  await input.fill(value);
  await input.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(1, 6));
  await expect(page.getByTestId('stats-selection')).toContainText('11 bytes');
  await page.getByTestId('stats-unit').selectOption('bytes');
  await page.getByTestId('stats-limit').fill('11');
  await expect(page.getByTestId('stats-prefix')).toHaveValue('A');
  await page.getByTestId('stats-limit').fill('12');
  await expect(page.getByTestId('stats-prefix')).toHaveValue('A👩‍💻');
  await expect(input).toHaveValue(value);
  await page.getByTestId('stats-limit').fill('-1');
  await expect(page.getByTestId('stats-prefix')).toHaveCount(0);
  await expect(page.getByText('Enter a valid positive whole number.')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
