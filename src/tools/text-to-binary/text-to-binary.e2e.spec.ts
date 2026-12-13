import { expect, test } from '@playwright/test';

test.describe('Tool - Text to ASCII binary', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/text-to-binary');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('Text to ASCII binary - IT Tools');
  });

  test('Text to binary conversion', async ({ page }) => {
    await page.getByTestId('text-to-binary-input').fill('it-tools');
    const binary = await page.getByTestId('text-to-binary-output').inputValue();

    expect(binary).toEqual('01101001 01110100 00101101 01110100 01101111 01101111 01101100 01110011');
  });

  test('Binary to text conversion', async ({ page }) => {
    await page.getByTestId('binary-to-text-input').fill('01101001 01110100 00101101 01110100 01101111 01101111 01101100 01110011');
    const text = await page.getByTestId('binary-to-text-output').inputValue();

    expect(text).toEqual('it-tools');
  });
});

test('round-trips Chinese and emoji and lets users decode legacy bytes', async ({ page }) => {
  await page.goto('/text-to-binary');
  const input = page.getByTestId('text-to-binary-input');
  const output = page.getByTestId('text-to-binary-output');
  const encodedInput = page.getByTestId('binary-to-text-input');
  const decoded = page.getByTestId('binary-to-text-output');
  await input.fill('星🚀');
  await expect(output).toHaveValue('11100110 10011000 10011111 11110000 10011111 10011010 10000000');
  await encodedInput.fill(await output.inputValue());
  await expect(decoded).toHaveValue('星🚀');
  await encodedInput.fill('11101001');
  await expect(page.getByText('Enter valid UTF-8 bytes.', { exact: false })).toBeVisible();
  await expect(decoded).toHaveValue('');
  await page.getByTestId('binary-encoding').selectOption('legacy');
  await expect(decoded).toHaveValue('é');
});
