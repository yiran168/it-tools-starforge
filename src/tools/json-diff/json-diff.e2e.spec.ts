import { expect, test } from '@playwright/test';

test.describe('Tool - JSON diff', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/json-diff');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('JSON diff - IT Tools');
  });

  test('Identical JSONs have a custom result message', async ({ page }) => {
    await page.getByTestId('leftJson').fill('{"foo":"bar"}');
    await page.getByTestId('rightJson').fill('{   "foo":  "bar" }  ');

    const result = await page.getByTestId('diff-result').innerText();

    expect(result).toContain('The provided JSONs are the same');
  });

  test('Different JSONs have differences listed', async ({ page }) => {
    await page.getByTestId('leftJson').fill('{"foo":"bar"}');
    await page.getByTestId('rightJson').fill('{"foo":"buz","baz":"qux"}');

    const result = await page.getByTestId('diff-result').innerText();

    expect(result).toContain('{\nfoo: "bar""buz",\nbaz: "qux",\n},');
  });

  test('Different JSONs have only differences listed when "Only show differences" is checked', async ({ page }) => {
    await page.getByTestId('leftJson').fill('{"foo":"bar"}');
    await page.getByTestId('rightJson').fill('{"foo":"bar","baz":"qux"}');
    await page.getByRole('switch').click();

    const result = await page.getByTestId('diff-result').innerText();

    expect(result).toContain('{\nbaz: "qux",\n},');
  });
});

test('exports left-to-right patch changes', async ({ page }) => {
  await page.goto('/json-diff');
  await page.getByTestId('leftJson').fill('{"a/b":false}');
  await page.getByTestId('rightJson').fill('{"a/b":null}');
  await page.getByLabel(/Export JSON Patch/).check();
  await expect(page.getByTestId('workbench-output')).toHaveValue(JSON.stringify([{ op: 'replace', path: '/a~1b', value: null }], null, 2));
});

test('compares adjacent long IDs and verifies the old value in either direction', async ({ page }) => {
  await page.goto('/json-diff');
  await page.getByTestId('leftJson').fill('{"id":9007199254740992}');
  await page.getByTestId('rightJson').fill('{"id":9007199254740993}');
  await page.getByLabel(/Export JSON Patch/).check();
  await page.getByLabel(/Test old values/).check();
  const output = page.getByTestId('workbench-output');
  await expect(output).toHaveValue(/"test"[\s\S]*9007199254740992[\s\S]*"replace"[\s\S]*9007199254740993/);
  await page.getByRole('button', { name: /Swap inputs/ }).click();
  await expect(output).toHaveValue(/"test"[\s\S]*9007199254740993[\s\S]*"replace"[\s\S]*9007199254740992/);
  await expect(page.getByTestId('diff-result')).not.toContainText('source');
});
