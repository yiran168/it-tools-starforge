import { expect, test } from '@playwright/test';

test('URL batch mode preserves blank rows and reports the exact invalid rows', async ({ page }) => {
  await page.goto('/url-encoder');
  await page.getByTestId('url-lines').check();
  await page.getByTestId('url-strict').check();
  const value = 'one two\n\n星*+';
  await page.getByTestId('encode-input').fill(value);
  await expect(page.getByTestId('encode-output')).toHaveValue('one%20two\n\n%E6%98%9F%2A%2B');
  await page.getByRole('button', { name: 'Use for decoding' }).click();
  await expect(page.getByTestId('decode-output')).toHaveValue(value);
  await page.getByTestId('decode-input').fill('one%20two\n%0\n\n%FF');
  await expect(page.getByText(/Invalid rows: 2, 4/)).toBeVisible();
  await expect(page.getByTestId('decode-output')).toHaveValue('');
});
