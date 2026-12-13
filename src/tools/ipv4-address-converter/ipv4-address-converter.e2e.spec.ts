import { expect, test } from '@playwright/test';

test('converts hexadecimal and mapped addresses and clears overflow', async ({ page }) => {
  await page.goto('/ipv4-address-converter');
  const input = page.getByPlaceholder('The ipv4 address...');
  const output = page.getByPlaceholder('Set a correct ipv4 address').first();
  await input.fill('0xC0000201');
  await expect(output).toHaveValue('192.0.2.1');
  await input.fill('::ffff:ffff:ffff');
  await expect(output).toHaveValue('255.255.255.255');
  await input.fill('4294967296');
  await expect(output).toHaveValue('');
});
