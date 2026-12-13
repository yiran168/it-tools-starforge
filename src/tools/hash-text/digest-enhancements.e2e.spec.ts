import { expect, test } from '@playwright/test';

test('compares a standard SHA3 digest and tolerates a bad encoding query', async ({ page }) => {
  await page.goto('/hash-text?encoding=Utf8');
  const hash = 'a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a';
  await expect(page.getByRole('textbox', { name: 'SHA3-256', exact: true })).toHaveValue(hash);
  await page.getByTestId('digest-expected').fill(hash.toUpperCase());
  await expect(page.getByRole('status')).toContainText('Matches: SHA3-256');
});

test('validates the chosen hex HMAC key format', async ({ page }) => {
  await page.goto('/hmac-generator');
  await page.getByTestId('hmac-key-format').selectOption('hex');
  await page.getByTestId('hmac-secret').fill('f');
  await expect(page.getByRole('alert')).toContainText('complete hexadecimal bytes');
  await expect(page.getByTestId('hmac-output')).toHaveValue('');
  await expect(page.getByRole('button', { name: 'Copy to clipboard', exact: true })).toBeDisabled();
  await page.getByTestId('hmac-secret').fill('00');
  await expect(page.getByTestId('hmac-output')).toHaveValue(/^[\da-f]{64}$/);
});
