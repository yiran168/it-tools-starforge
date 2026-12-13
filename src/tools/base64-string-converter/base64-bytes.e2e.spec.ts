import { expect, test } from '@playwright/test';

test('converts non-UTF-8 bytes without replacing them with Unicode characters', async ({ page }) => {
  await page.goto('/base64-string-converter');
  await page.getByTestId('base64-encode-mode').selectOption('hex');
  await page.getByRole('textbox', { name: 'Hexadecimal bytes', exact: true }).fill('00 ff fe');
  await expect(page.getByRole('textbox', { name: 'Base64 of string' })).toHaveValue('AP/+');
  await page.getByTestId('base64-decode-mode').selectOption('hex');
  await page.getByRole('textbox', { name: 'Base64 string to decode' }).fill('AP/+');
  await expect(page.getByRole('textbox', { name: 'Hexadecimal bytes', exact: true }).last()).toHaveValue('00 ff fe');
});
