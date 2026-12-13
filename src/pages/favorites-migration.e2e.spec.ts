import { expect, test } from '@playwright/test';

test('migrates ordered legacy favorites on the same origin and preserves them across language and reload', async ({ page, baseURL }) => {
  const origin = new URL(baseURL ?? 'http://localhost:5050').origin;
  await page.addInitScript(({ origin }) => {
    if (location.origin === origin && !sessionStorage.getItem('favorite-fixture-seeded')) {
      sessionStorage.setItem('favorite-fixture-seeded', 'true');
      localStorage.setItem('favoriteToolsName', JSON.stringify([
        'Base64 字符串编码/解码',
        '/JSON-VIEWER/',
        'QR Code generator',
        'JSON prettify and format',
        'Unrecognized legacy favorite',
      ]));
    }
  }, { origin });

  const expected = ['/base64-string-converter', '/json-prettify', '/qrcode-generator'];
  const cards = page.locator('#sf-results a.sf-tool-link');
  const paths = () => cards.evaluateAll(links => links.map(link => link.getAttribute('href')));

  await page.goto('/');
  await page.getByRole('button', { name: 'Favorites', exact: true }).click();
  await expect.poll(paths).toEqual(expected);
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('favoriteToolsName') ?? '[]')))
    .toEqual([...expected, 'Unrecognized legacy favorite']);

  await page.getByRole('combobox', { name: 'Language', exact: true }).selectOption('zh');
  await expect.poll(paths).toEqual(expected);
  await page.reload();
  await page.getByRole('button', { name: '我的收藏', exact: true }).click();
  await expect.poll(paths).toEqual(expected);

  await page.goto('/json-viewer');
  await expect(page).toHaveURL(/\/json-prettify$/);
  await expect(page.getByRole('textbox', { name: '输入 JSON' })).toBeVisible();
});
