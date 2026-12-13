import { expect, test } from '@playwright/test';

test('honours inclusive port bounds, rejects reversed limits and restores a preset', async ({ page }) => {
  await page.goto('/random-port-generator');
  const min = page.getByTestId('port-min').locator('input');
  await min.fill('65535');
  await expect(page.getByTestId('random-port')).toHaveText('65535');
  await page.getByTestId('port-max').locator('input').fill('65534');
  await expect(page.getByTestId('random-port')).toHaveCount(0);
  await page.getByRole('button', { name: '49152–65535' }).click();
  await expect(min).toHaveValue('49152');
  await expect(page.getByTestId('random-port')).toBeVisible();
});
