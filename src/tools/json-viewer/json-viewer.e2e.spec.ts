import { Buffer } from 'node:buffer';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('JSON formatter preserves valid scalar values and translates existing errors', async ({ page }) => {
  await page.goto('/json-viewer');
  await expect(page).toHaveURL(/\/json-prettify$/);

  const input = page.getByRole('textbox', { name: 'Input JSON' });
  const output = page.getByTestId('area-content');
  for (const literal of ['false', 'null', '0', '""']) {
    await input.fill(literal);
    await expect(output).toHaveText(literal);
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
  }

  await input.fill('{');
  await expect(input).toHaveAccessibleDescription('Enter valid JSON or JSON5.');
  await expect(output).toBeEmpty();

  await page.getByRole('combobox', { name: 'Language' }).selectOption('zh');
  const translatedInput = page.getByRole('textbox', { name: '输入 JSON' });
  await expect(translatedInput).toHaveValue('{');
  await expect(translatedInput).toHaveAccessibleDescription('请输入有效的 JSON 或 JSON5。');
  await translatedInput.fill('   ');
  await expect(translatedInput).not.toHaveAttribute('aria-invalid', 'true');
  await expect(output).toBeEmpty();

  await page.getByRole('combobox', { name: '语言' }).selectOption('de');
  await expect(input).toHaveValue('   ');
});

test('selects a subtree and recovers from a missing pointer without editing the source', async ({ page }) => {
  await page.goto('/json-prettify');
  const raw = '{"items":[{"name":"first"}]}';
  const input = page.getByRole('textbox', { name: 'Input JSON' });
  const pointer = page.getByRole('textbox', { name: /JSON Pointer/ });
  const output = page.getByTestId('area-content');
  await input.fill(raw);
  await pointer.fill('/items/0/name');
  await expect(output).toHaveText('"first"');
  await pointer.fill('/items/1');
  await expect(pointer).toHaveAccessibleDescription('Path not found. Array indexes start at 0.');
  await expect(output).toBeEmpty();
  await pointer.clear();
  await expect(output).toContainText('"items"');
  await expect(input).toHaveValue(raw);
});

test('opens a local file, drills through escaped keys and downloads an exact selection', async ({ page }) => {
  await page.goto('/json-prettify');
  const raw = '{"a/b":[{"id":9007199254740993}]}';
  await page.getByLabel('Open local file').setInputFiles({ name: 'record.json', mimeType: 'application/json', buffer: Buffer.from(raw) });
  await page.getByRole('button', { name: '"a/b"', exact: true }).click();
  await page.getByRole('button', { name: '[0]', exact: true }).click();
  await page.getByRole('button', { name: '"id"', exact: true }).click();
  const pointer = page.getByRole('textbox', { name: /JSON Pointer/ });
  await expect(pointer).toHaveValue('/a~1b/0/id');
  await expect(page.getByTestId('area-content')).toHaveText('9007199254740993');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download .json', exact: true }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('selection.json');
  expect(await readFile(await download.path(), 'utf8')).toBe('9007199254740993');
  await page.getByRole('button', { name: 'Parent', exact: true }).click();
  await expect(pointer).toHaveValue('/a~1b/0');
  await page.getByRole('button', { name: 'Root', exact: true }).click();
  await expect(pointer).toHaveValue('');
  await expect(page.getByRole('textbox', { name: 'Input JSON' })).toHaveValue(raw);
  expect(await page.evaluate(() => localStorage.getItem('json-prettify:raw-json'))).toBeNull();
});

test('keeps an old draft private until explicitly restored and deleted', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('json-prettify:raw-json', '{"draft":true}'));
  await page.goto('/json-prettify');
  const input = page.getByRole('textbox', { name: 'Input JSON' });
  await expect(input).not.toHaveValue('{"draft":true}');
  await page.getByRole('button', { name: 'Restore old draft' }).click();
  await expect(input).toHaveValue('{"draft":true}');
  await input.fill('{"edited":true}');
  expect(await page.evaluate(() => localStorage.getItem('json-prettify:raw-json'))).toBe('{"draft":true}');
  await page.getByRole('button', { name: 'Delete old draft' }).click();
  expect(await page.evaluate(() => localStorage.getItem('json-prettify:raw-json'))).toBeNull();
  await expect(input).toHaveValue('{"edited":true}');
});
