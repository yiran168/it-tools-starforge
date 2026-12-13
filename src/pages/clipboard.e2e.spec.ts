import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

test('copies actual Unicode Base64 and CSS output to the browser clipboard', async ({ browserName, context, page }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium is used for real clipboard permission automation.');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/base64-string-converter');
  await page.getByRole('textbox', { name: 'String to encode' }).fill('星轨');
  await page.getByRole('button', { name: 'Copy base64', exact: true }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('5pif6L2o');

  await page.goto('/contrast-checker');
  await page.getByRole('button', { name: 'Copy CSS', exact: true }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe('color: #5042a8;\nbackground-color: #f6f4ff;');
});

for (const denial of ['legacy false', 'modern rejected'] as const) {
  test(`does not claim a successful copy when the browser denies it (${denial})`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript((denial) => {
      if (denial === 'legacy false') {
        Object.defineProperty(navigator, 'clipboard', { value: undefined });
        document.execCommand = () => false;
      }
      else {
        Object.defineProperty(navigator, 'clipboard', {
          value: {
            writeText: async () => {
              throw new DOMException('Denied by browser', 'NotAllowedError');
            },
          },
        });
      }
    }, denial);

    await page.goto('/base64-string-converter');
    const result = page.getByRole('textbox', { name: 'Base64 of string' });
    await page.getByRole('textbox', { name: 'String to encode' }).fill('星轨');
    const button = page.getByRole('button', { name: 'Copy base64', exact: true });
    await button.focus();
    await button.click();
    await expect(page.getByText('Could not copy to the clipboard.')).toBeVisible();
    await expect(page.getByText('Base64 string copied to the clipboard')).toHaveCount(0);
    await expect(button).toBeFocused();
    await expect(result).toHaveValue('5pif6L2o');
    expect(errors).toEqual([]);
  });
}
