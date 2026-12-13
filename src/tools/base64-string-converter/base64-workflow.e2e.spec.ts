import { expect, test } from '@playwright/test';

test('opens binary data as hex, passes it between both sides, and refuses damaged Base64', async ({ page }) => {
  await page.goto('/base64-string-converter');
  const input = page.getByRole('textbox', { name: 'Base64 string to decode' });
  await input.fill('AP/+');
  await page.getByTestId('base64-inspect').click();
  await expect(page.getByTestId('base64-decoded-size')).toHaveText('3 bytes');
  await page.getByTestId('base64-use-encoding').click();
  await expect(page.getByTestId('base64-encode-mode')).toHaveValue('hex');
  await expect(page.getByRole('textbox', { name: 'Base64 of string' })).toHaveValue('AP/+');
  await page.getByRole('switch').first().click();
  await page.getByTestId('base64-use-decoding').click();
  await expect(input).toHaveValue('AP_-');
  await expect(page.getByRole('switch').last()).toBeChecked();
  await expect(input).toBeFocused();
  await input.fill('Y?Q');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByTestId('base64-use-encoding')).toBeDisabled();
});
