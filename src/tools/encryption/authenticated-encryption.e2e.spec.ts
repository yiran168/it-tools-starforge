import { expect, test } from '@playwright/test';

test('encrypts and decrypts locally in the authenticated mode while retaining legacy controls', async ({ page }) => {
  await page.goto('/encryption');
  await expect(page.getByRole('textbox', { name: 'Your text:', exact: true })).toBeVisible();
  await page.getByText('AES-GCM authenticated encryption', { exact: true }).click();
  const raw = page.getByTestId('cipher-input');
  const result = page.getByTestId('cipher-output');
  await raw.fill('星轨 test');
  await page.getByTestId('cipher-passphrase').fill('Synthetic QA only');
  await page.getByRole('button', { name: 'Encrypt with AES-GCM' }).click();
  await expect(result).toHaveValue(/^sf1\./);
  const sealed = await result.inputValue();
  await page.getByTestId('cipher-mode').selectOption('decrypt');
  await raw.fill(sealed);
  await page.getByRole('button', { name: 'Decrypt with AES-GCM' }).click();
  await expect(result).toHaveValue('星轨 test');
});
