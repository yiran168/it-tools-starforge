import { expect, test } from '@playwright/test';
import { siteLinksPath } from '../site-links';

const github = 'https://github.com/example/starforge';
const sponsor = 'https://ko-fi.com/example';
const x = 'https://x.com/example';

test('configured links reach the homepage, about and commands', async ({ page }) => {
  await page.route(`**${siteLinksPath}`, route => route.fulfill({ json: { github, sponsor, x } }));
  await page.goto('/');
  await expect(page.locator('.sf-support a')).toHaveCount(3);
  await expect(page.locator(`.sf-bar a[href="${github}"]`)).toBeVisible();
  await page.locator('.sf-trigger').click();
  const input = page.getByRole('dialog').getByRole('combobox');
  await input.fill('> report');
  const report = page.getByRole('option', { name: /Report a bug/ });
  await expect(report).toBeVisible();
  const popupOpened = page.waitForEvent('popup');
  await page.context().route('https://github.com/**', route => route.fulfill({ body: 'GitHub feedback' }));
  await report.click();
  const popup = await popupOpened;
  await expect(popup).toHaveURL(`${github}/issues/new/choose`);
  await popup.close();
  await page.goto('/about');
  await expect(page.locator('.sf-about-links a')).toHaveCount(3);
  await expect(page.locator('.sf-about-links a').nth(1)).toHaveAttribute('href', sponsor);
  await expect(page.locator('.sf-about-links a').nth(2)).toHaveAttribute('href', x);
  await expect(page.getByText('Variables and Secrets', { exact: false }).first()).toBeVisible();
});

test('missing and unsafe links stay hidden and leave tools usable', async ({ page }) => {
  await page.route(`**${siteLinksPath}`, route => route.fulfill({ json: { x: 'javascript:alert(1)', sponsor: 'not a URL' } }));
  const response = page.waitForResponse(response => response.url().endsWith(siteLinksPath));
  await page.goto('/json-prettify');
  await response;
  await expect(page.locator('.sf-rail-footer a[href*="ko-fi"], .sf-rail-footer a[href*="x.com"]')).toHaveCount(0);
  await expect(page.getByTestId('banner-search')).toBeVisible();
});
