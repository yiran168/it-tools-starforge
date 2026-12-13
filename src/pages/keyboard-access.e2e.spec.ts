import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

test('searchable font choices stay in bounds, close cleanly and restore the trigger', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && /TypeError.*undefined/i.test(message.text())) {
      errors.push(message.text());
    }
  });
  await page.route('https://unpkg.com/figlet@1.6.0/fonts/**', route => route.abort());
  await page.goto('/ascii-text-drawer');
  const trigger = page.locator('.c-select-input');
  await trigger.focus();
  await trigger.press('Enter');
  const search = page.getByPlaceholder('Search...');
  await expect(search).toBeFocused();

  await search.fill('none-of-the-fonts-match-zxqy');
  await expect(page.getByText('No results found')).toBeVisible();
  await search.press('ArrowDown');
  await search.press('Enter');
  await expect(search).toBeFocused();
  expect(errors).toEqual([]);
  await search.click();
  await expect(search).toBeFocused();

  await search.fill('Delta Corps Priest 1');
  await expect(page.locator('.c-select-dropdown-option')).toHaveCount(1);
  await search.press('ArrowDown');
  await search.press('Enter');
  await expect(search).toHaveCount(0);
  await expect(trigger).toHaveText('Delta Corps Priest 1');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(errors).toEqual([]);
});

test('command palette traps keyboard focus, announces an empty result and restores focus', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Commands', exact: true });
  await trigger.focus();
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Commands' });
  const search = dialog.getByRole('combobox');
  await expect(search).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(search).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(search).toBeFocused();

  await search.fill('none-of-the-commands-match-zxqy');
  const status = dialog.getByRole('status');
  await expect(status).toHaveText('No matching tools or commands');
  await expect(dialog.getByRole('listbox').getByRole('status')).toHaveCount(0);
  await expect(search).not.toHaveAttribute('aria-activedescendant', /.+/);
  await search.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await page.keyboard.press('Control+k');
  await expect(search).toHaveValue('');
  await search.fill('json to typescript');
  await search.press('Enter');
  await expect(page).toHaveURL(/\/json-to-typescript$/);
  await expect(page.locator('#sf-main')).toBeFocused();
});

test('mobile drawer does not swallow an unavailable command shortcut', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Toggle menu' }).click();
  const shouldRunBrowserDefault = await page.evaluate(() =>
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true })),
  );
  expect(shouldRunBrowserDefault).toBe(true);
  await expect(page.locator('dialog.sf-palette')).toBeHidden();
});

test('searches from the tool banner and returns focus there when dismissed', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/json-prettify');
  const trigger = page.getByTestId('banner-search');
  await expect(trigger).toHaveAccessibleName('Search tools');
  await trigger.click();
  const dialog = page.getByRole('dialog');
  const search = dialog.getByRole('combobox');
  await expect(search).toBeFocused();
  await search.fill('json to typescript');
  await expect(dialog.getByRole('option', { name: /JSON to TypeScript/ })).toBeVisible();
  await search.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(search).toHaveValue('');
  await search.fill('json to typescript');
  await search.press('Enter');
  await expect(page).toHaveURL(/\/json-to-typescript$/);
  await expect(page.getByRole('heading', { name: 'JSON to TypeScript', exact: true })).toBeVisible();
});
