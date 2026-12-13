import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('exports the editor text without HTML markup', async ({ page }) => {
  await page.goto('/html-wysiwyg-editor');
  await page.locator('.tiptap').fill('Starforge 星轨');
  await page.getByTestId('editor-output-mode').selectOption('text');
  await expect(page.getByTestId('area-content')).toHaveText('Starforge 星轨');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download text file' }).click();
  const file = await pending;
  expect(file.suggestedFilename()).toBe('editor.txt');
  expect(await readFile(await file.path(), 'utf8')).toBe('Starforge 星轨');
});
