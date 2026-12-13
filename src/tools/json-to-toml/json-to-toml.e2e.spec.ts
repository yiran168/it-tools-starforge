import { expect, test } from '@playwright/test';

test.describe('Tool - JSON to TOML', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/json-to-toml');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('JSON to TOML - IT Tools');
  });

  test('JSON is parsed and outputs clean TOML', async ({ page }) => {
    await page.getByTestId('input').fill(`
{
   "foo": "bar",
   "list": {
      "name": "item",
      "another": {
         "key": "value"
      }
   }
}
    `.trim());

    const generatedJson = await page.getByTestId('area-content').innerText();

    expect(generatedJson.trim()).toEqual(
      `
foo = "bar"

[list]
name = "item"

  [list.another]
  key = "value"
   `.trim(),
    );
  });
});

test('sorts keys and reports null values in both TOML inputs', async ({ page }) => {
  for (const [route, raw] of [['json-to-toml', '{"z":2,"a":1}'], ['yaml-to-toml', 'z: 2\na: 1']]) {
    await page.goto(`/${route}`);
    const input = page.getByTestId('input');
    await input.fill(raw);
    await page.getByLabel(/Sort keys/).check();
    await expect(page.getByTestId('area-content')).toHaveText('a = 1\nz = 2');
    await input.fill('{"a":null}');
    await expect(page.getByText(/TOML has no null value/)).toBeVisible();
    await expect(input).toHaveValue('{"a":null}');
  }
});
