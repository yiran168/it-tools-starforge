import { expect, test } from '@playwright/test';

test('Wi-Fi export disappears immediately when network details become incomplete', async ({ page }) => {
  await page.goto('/wifi-qrcode-generator');
  const ssid = page.getByPlaceholder('Your WiFi SSID...');
  const password = page.getByPlaceholder('Your WiFi Password...');
  const png = page.getByRole('button', { name: 'Download PNG' });
  await ssid.fill('Example');
  await password.fill('Example-only');
  await expect(png).toBeVisible();
  await password.clear();
  await expect(png).toHaveCount(0);
  await password.fill('New-example');
  await expect(png).toBeVisible();
  await ssid.clear();
  await expect(png).toHaveCount(0);
});
