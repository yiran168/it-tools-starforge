import { expect, test } from '@playwright/test';

test('converts a pasted signed hexadecimal integer in the base converter', async ({ page }) => {
  await page.goto('/base-converter');
  await page.getByPlaceholder('Put your input base here', { exact: false }).fill('16');
  await page.getByPlaceholder('Put your number here', { exact: false }).fill('-0xFF_FF');
  await expect(page.getByRole('textbox', { name: 'Decimal (10)', exact: true })).toHaveValue('-65535');
});
