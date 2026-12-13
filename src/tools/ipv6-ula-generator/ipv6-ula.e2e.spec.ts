import { expect, test } from '@playwright/test';

test('generates private IPv6 blocks without requiring a MAC address in random mode', async ({ page }) => {
  await page.goto('/ipv6-ula-generator');
  await page.getByTestId('ula-mac').fill('wrong');
  await expect(page.getByRole('alert')).toContainText('complete MAC address');
  await page.getByTestId('ula-source').selectOption('random');
  const prefix = page.getByRole('textbox', { name: 'ULA prefix' });
  await expect(prefix).toHaveValue(/^fd[\da-f]{2}:[\da-f]{4}:[\da-f]{4}::\/48$/);
  const previous = await prefix.inputValue();
  await page.getByRole('button', { name: 'Generate another prefix' }).click();
  await expect(prefix).not.toHaveValue(previous);
});
