import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('converts quoted non-ASCII CSV, downloads it, and reports malformed rows', async ({ page }) => {
  await page.goto('/csv-to-json');
  const input = page.getByRole('textbox', { name: 'Delimited data' });
  await input.fill('id,notes\n001,"星轨, ""你好"""');
  const expected = [{ id: '001', notes: '星轨, "你好"' }];
  await expect(page.getByRole('textbox', { name: /^JSON ·/ })).toHaveValue(JSON.stringify(expected, null, 2));

  const pendingDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download .json', exact: true }).click();
  const download = await pendingDownload;
  expect(download.suggestedFilename()).toBe('records.json');
  expect(JSON.parse(await readFile(await download.path(), 'utf8'))).toEqual(expected);

  await input.fill('a,b\n1');
  await expect(page.getByRole('alert')).toContainText('Record 2: Rows have different lengths.');
  await expect(page.getByRole('button', { name: 'Download .json', exact: true })).toHaveCount(0);
});

test('builds a TypeScript shape, clears stale output on invalid JSON, and recovers', async ({ page }) => {
  await page.goto('/json-to-typescript');
  const input = page.getByRole('textbox', { name: 'JSON sample' });
  const output = page.getByRole('textbox', { name: 'TypeScript', exact: true });
  await input.fill('[{"id":1,"note":"星轨"},{"id":2}]');
  await expect(output).toHaveValue(/note\?: string;/);
  await input.fill('{invalid}');
  await expect(page.getByRole('alert')).toContainText('Invalid JSON');
  await expect(output).toHaveCount(0);
  await input.fill('true');
  await expect(output).toHaveValue(/type Root = boolean;/);
});

test('calculates contrast from shorthand hex, handles low contrast and rejects invalid colors', async ({ page }) => {
  await page.goto('/contrast-checker');
  const textColor = page.getByRole('textbox', { name: 'Text color', exact: true });
  const background = page.getByRole('textbox', { name: 'Background', exact: true });
  await textColor.fill('#000');
  await background.fill('#fff');
  const ratio = page.getByTestId('contrast-ratio');
  await expect(ratio).toHaveText(/^21(?:\.00)? : 1$/);
  const table = page.getByRole('table');
  await expect(table.getByText('Pass', { exact: true })).toHaveCount(4);
  await background.fill('#000');
  await expect(table.getByText('Fail', { exact: true })).toHaveCount(4);
  await background.fill('red');
  await expect(page.getByRole('alert')).toContainText('3- or 6-digit hex color');
  await expect(ratio).toHaveCount(0);
});
