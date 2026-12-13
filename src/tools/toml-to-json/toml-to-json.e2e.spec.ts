import { expect, test } from '@playwright/test';

test.describe('Tool - TOML to JSON', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/toml-to-json');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('TOML to JSON - IT Tools');
  });

  test('TOML is parsed and outputs clean JSON', async ({ page }) => {
    await page.getByTestId('input').fill(`
foo = "bar"

# This is a comment

[list]
  name = "item"
[list.another]
  key = "value"
    `.trim());

    const generatedJson = await page.getByTestId('area-content').innerText();

    expect(generatedJson.trim()).toEqual(
      `
{
   "foo": "bar",
   "list": {
      "name": "item",
      "another": {
         "key": "value"
      }
   }
}
   `.trim(),
    );
  });
});

test('outputs compact JSON and indented YAML from TOML', async ({ page }) => {
  const input = page.getByTestId('input');
  const output = page.getByTestId('area-content');
  await page.goto('/toml-to-json');
  await input.fill('x = nan\ny = 9223372036854775807');
  await page.getByLabel('Compact JSON').check();
  await expect(output).toHaveText('{"x":"NaN","y":"9223372036854775807"}');
  await page.goto('/toml-to-yaml');
  await input.fill('[table]\nz = 2\na = 1');
  await page.getByLabel(/Sort keys/).check();
  await page.getByLabel(/Four-space/).check();
  await expect(output).toContainText(/table:\n {4}a: 1\n {4}z: 2/);
});
