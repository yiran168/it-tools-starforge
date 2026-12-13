import { expect, test } from '@playwright/test';

test('copies the actual Arabic value from pasted Roman numerals', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (value: string) => { document.body.dataset.copied = value; } },
    });
  });
  await page.goto('/roman-numeral-converter');
  const input = page.locator('main input').last();
  const copy = page.getByRole('button', { name: 'Copy', exact: true }).last();
  await input.fill(' ⅿⅭⅯⅩⅭⅣ ');
  await copy.click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', '1994');
  await input.clear();
  await expect(copy).toBeDisabled();
});
