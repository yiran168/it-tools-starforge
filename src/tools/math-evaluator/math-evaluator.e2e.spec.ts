import { expect, test } from '@playwright/test';

test('shows mathematical notation for complex and multi-line results, not stale output', async ({ page }) => {
  await page.goto('/math-evaluator');
  const input = page.getByPlaceholder('Your math expression', { exact: false });
  const result = page.getByTestId('math-result');
  await input.fill('sqrt(-4)');
  await expect(result).toHaveText('2i');
  await input.fill('a=3\na^2');
  await expect(result).toHaveText('[3, 9]');
  await input.fill('sqrt(');
  await expect(result).toHaveCount(0);
  await expect(page.getByText('Check the expression and try again.')).toBeVisible();
  await input.fill('0');
  await expect(result).toHaveText('0');
});
