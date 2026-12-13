import { expect, test } from '@playwright/test';

test('rejects truncated inputs and generates hashes only after a request', async ({ page }) => {
  await page.goto('/bcrypt');
  const input = page.getByTestId('bcrypt-input');
  await input.fill('🚀'.repeat(19));
  await expect(page.getByRole('alert')).toContainText('72 UTF-8 bytes');
  await expect(page.getByRole('button', { name: 'Generate hash' })).toBeDisabled();
  await input.fill('sample');
  const output = page.getByTestId('bcrypt-output');
  await expect(output).toHaveValue('');
  await page.getByRole('button', { name: 'Generate hash' }).click();
  await expect(output).toHaveValue(/^\$2[aby]\$10\$[./A-Za-z0-9]{53}$/);
  await input.fill('new example');
  await expect(output).toHaveValue('');
});
