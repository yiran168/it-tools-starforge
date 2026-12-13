import { expect, test } from '@playwright/test';

test('shows the two endpoints of a point-to-point subnet and never wraps at the address limit', async ({ page }) => {
  await page.goto('/ipv4-subnet-calculator');
  const input = page.getByTestId('subnet-input');
  await input.fill('255.255.255.254/31');
  await expect(page.getByTestId('subnet-usable')).toHaveText('2');
  await expect(page.getByRole('button', { name: 'Next block' })).toBeDisabled();
  await page.getByRole('button', { name: 'Previous block' }).click();
  await expect(input).toHaveValue('255.255.255.252/31');
  await input.fill('192.0.2.1/24abc');
  await expect(page.getByTestId('subnet-usable')).not.toBeVisible();
});
