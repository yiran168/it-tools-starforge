import { expect, test } from '@playwright/test';

test('requires an explicit action before generating keys', async ({ page }) => {
  await page.goto('/rsa-key-pair-generator');
  const generate = page.getByRole('button', { name: 'Generate key pair', exact: true });
  await expect(generate).toBeEnabled();
  await page.getByTestId('rsa-bits').selectOption('3072');
  await expect(page.getByRole('button', { name: 'Clear', exact: true })).toBeDisabled();
  await expect(page.getByTestId('area-content')).toHaveCount(0);
});
