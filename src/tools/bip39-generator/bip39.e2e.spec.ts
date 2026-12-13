import { expect, test } from '@playwright/test';

test('converts standard 256-bit test entropy and does not offer invalid checksums for copying', async ({ page }) => {
  await page.goto('/bip39-generator');
  const entropy = page.getByTestId('mnemonic-entropy');
  const words = page.getByTestId('mnemonic-words');
  const copy = page.getByRole('button', { name: 'Copy mnemonic words' });
  await entropy.fill('a'.repeat(20));
  await expect(page.getByRole('alert')).toContainText('32, 40, 48, 56, or 64');
  await expect(words).toHaveValue('');
  await expect(copy).toBeDisabled();

  const allowed = '0'.repeat(64);
  await entropy.fill(allowed);
  await expect(copy).toBeEnabled();
  const generated = await words.inputValue();
  expect(generated.split(' ')).toHaveLength(24);
  await words.fill('abandon '.repeat(12));
  await expect(entropy).toHaveValue('');
  await expect(copy).toBeDisabled();
  await words.fill(generated);
  await expect(entropy).toHaveValue(allowed);
});
