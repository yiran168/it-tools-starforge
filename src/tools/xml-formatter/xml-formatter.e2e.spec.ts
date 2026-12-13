import { expect, test } from '@playwright/test';

test.describe('Tool - XML formatter', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/xml-formatter');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('XML formatter - IT Tools');
  });

  test('XML is converted into a human readable format', async ({ page }) => {
    await page.getByTestId('input').fill('<foo><bar>baz</bar><bar>baz</bar></foo>');

    const formattedXml = await page.getByTestId('area-content').innerText();

    expect(formattedXml.trim()).toEqual(`
<foo>
  <bar>baz</bar>
  <bar>baz</bar>
</foo>`.trim());
  });
});

test('minifies XML and round-trips ordered XML nodes via JSON', async ({ page }) => {
  const xml = '<r>one<a/>two<b/><a/></r>';
  const input = page.getByTestId('input');
  const output = page.getByTestId('area-content');
  await page.goto('/xml-formatter');
  await input.fill('<root>\n <tag>two words</tag>\n</root>');
  await page.getByLabel('Minify XML').check();
  await expect(output).toHaveText('<root><tag>two words</tag></root>');
  await page.goto('/xml-to-json');
  await input.fill(xml);
  await page.getByLabel(/Preserve node order/).check();
  await expect(output).toContainText('"elements"');
  const json = await output.innerText();
  await page.goto('/json-to-xml');
  await page.getByLabel(/Ordered input/).check();
  await input.fill(json);
  await expect(output).toHaveText(xml);
});
