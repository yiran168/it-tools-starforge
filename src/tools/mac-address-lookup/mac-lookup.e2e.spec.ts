import { expect, test } from '@playwright/test';

test('normalizes dotted MACs and does not identify a vendor from a local address', async ({ page }) => {
  await page.goto('/mac-address-lookup');
  const input = page.getByTestId('mac-vendor-input');
  await input.fill('2037.0612.3456');
  await expect(page.getByTestId('mac-normalized')).toContainText('20:37:06:12:34:56');
  await input.fill('02:37:06:12:34:56');
  await expect(page.getByText(/does not identify a vendor/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy vendor info' })).toBeDisabled();
});

test('renders the MAC form before the optional vendor data arrives', async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/\/assets\/oui-vendors-[^/]+\.js$/, async (route) => {
    await held;
    await route.continue();
  });
  try {
    await page.goto('/mac-address-lookup', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('mac-vendor-input')).toBeVisible();
    await expect(page.getByText('Loading the vendor database…')).toBeVisible();
    await page.getByTestId('mac-vendor-input').fill('02:37:06:12:34:56');
    await expect(page.getByText(/does not identify a vendor/)).toBeVisible();
    release();
    await page.getByTestId('mac-vendor-input').fill('20:37:06:12:34:56');
    await expect(page.getByText('Cisco Systems, Inc', { exact: true })).toBeVisible();
  }
  finally {
    release();
  }
});

test('keeps address validation usable when optional vendor data is unavailable', async ({ page }) => {
  await page.route(/\/assets\/oui-vendors-[^/]+\.js$/, route => route.abort());
  await page.goto('/mac-address-lookup', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText(/vendor database is unavailable/)).toBeVisible();
  const input = page.getByTestId('mac-vendor-input');
  await input.fill('02:37:06:12:34:56');
  await expect(page.getByText(/does not identify a vendor/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy vendor info' })).toBeDisabled();
});
