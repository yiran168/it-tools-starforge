import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

test('banner search respects candidate selection, width, keyboard focus and a deliberate Enter', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const input = page.locator('.sf-search input');
  await expect(input).toBeVisible();
  await page.keyboard.press('/');
  await expect(input).toBeFocused();
  await input.fill('二维码');
  const popup = page.locator('.sf-search-pop');
  await expect(popup.getByRole('option').first()).toContainText('QR code generator');
  await expect(input).toHaveAttribute('aria-activedescendant', 'sf-suggestion-0');
  await expect(popup).toHaveCSS('animation-name', 'none');
  const rect = await popup.boundingBox();
  expect(rect!.x).toBeGreaterThanOrEqual(0);
  expect(rect!.x + rect!.width).toBeLessThanOrEqual(320);
  expect(rect!.y + rect!.height).toBeLessThanOrEqual(780);

  await input.dispatchEvent('compositionstart');
  await input.press('ArrowDown');
  await input.press('Enter');
  await input.dispatchEvent('compositionend');
  await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true });
  await input.dispatchEvent('keydown', { key: 'Enter', keyCode: 229 });
  await expect(input).toHaveAttribute('aria-activedescendant', 'sf-suggestion-0');
  await expect(input).toBeFocused();
  await input.press('Enter');
  await expect(page).toHaveURL(/\/qrcode-generator$/);
  await expect(page.locator('#sf-main')).toBeFocused();
});

test('quick results follow the active selection, close on Tab and never store the query', async ({ page }) => {
  await page.goto('/');
  const input = page.locator('.sf-search input');
  const popup = page.locator('.sf-search-pop');
  await input.fill('JSON');
  await expect(popup.getByRole('option').first()).toContainText('JSON formatter');
  await input.press('ArrowDown');
  await expect(input).toHaveAttribute('aria-activedescendant', 'sf-suggestion-1');
  await input.press('Alt+ArrowDown');
  await expect(popup.getByRole('listbox')).toBeFocused();
  await page.keyboard.press('PageDown');
  await expect(input).not.toHaveAttribute('aria-activedescendant', 'sf-suggestion-1');
  await page.keyboard.press('Alt+ArrowUp');
  await expect(input).toBeFocused();
  await input.press('Tab');
  await expect(popup).toBeHidden();
  await expect(input).toHaveValue('JSON');
  await input.focus();
  await input.press('Escape');
  await expect(input).toHaveValue('');
  await expect(popup).toBeHidden();
  await input.fill('private-nomatch-385793');
  await expect(popup.getByRole('status')).toHaveText('No matching tools');
  await input.press('Enter');
  await expect(input).toBeFocused();
  await expect(input).not.toHaveAttribute('aria-activedescendant', /.+/);
  const storage = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
  expect(storage).not.toContain('private-nomatch-385793');
  expect(page.url()).not.toContain('private-nomatch-385793');
});

test('palette shares bilingual ranking and supports favorites and commands without activating the IME', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('favoriteToolsName', JSON.stringify(['/json-to-csv', '/qrcode-generator'])));
  await page.goto('/json-prettify');
  await page.getByTestId('banner-search').click();
  const dialog = page.getByRole('dialog');
  const input = dialog.getByRole('combobox');
  const options = dialog.getByRole('option');
  await input.fill('@');
  await expect(options).toHaveCount(2);
  await input.fill('@ 二维码');
  await expect(options).toHaveCount(1);
  await expect(options.first()).toContainText('QR code generator');
  await input.fill('> theme');
  await expect(options.first()).toContainText('Toggle dark mode');
  await input.fill('JSON');
  await expect.poll(() => options.count()).toBeGreaterThan(5);
  await input.press('Alt+ArrowDown');
  await expect(dialog.getByRole('listbox')).toBeFocused();
  await page.keyboard.press('PageDown');
  await expect(input).not.toHaveAttribute('aria-activedescendant', 'sf-option-0');
  await page.keyboard.press('Alt+ArrowUp');
  await expect(input).toBeFocused();
  await input.fill('CSV 转 JSON');
  await input.dispatchEvent('compositionstart');
  await input.press('Enter');
  await input.dispatchEvent('compositionend');
  await expect(input).toBeFocused();
  await input.press('Enter');
  await expect(page).toHaveURL(/\/csv-to-json$/);
});

test.describe('coarse pointer', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 760 } });
  test('opens the chosen suggestion on a single tap', async ({ page }) => {
    await page.goto('/');
    const input = page.locator('.sf-search input');
    await input.tap();
    await input.fill('wifi');
    await page.locator('.sf-search-pop').getByRole('option').first().tap();
    await expect(page).toHaveURL(/\/wifi-qrcode-generator$/);
  });
});
