import { expect, test } from '@playwright/test';

test('keeps large IDs intact and toggles strict parsing without losing input', async ({ page }) => {
  await page.goto('/json-minify');
  const input = page.getByTestId('input');
  await input.fill(' { "id": 9007199254740993 } ');
  await expect(page.getByTestId('workbench-output')).toHaveValue('{"id":9007199254740993}');
  await input.fill('{id: 1}');
  await page.getByLabel(/Strict JSON only/).check();
  await expect(page.getByText('Enter valid strict JSON.')).toBeVisible();
  await expect(input).toHaveValue('{id: 1}');
  await page.getByLabel(/Strict JSON only/).uncheck();
  await expect(page.getByTestId('workbench-output')).toHaveValue('{"id":1}');
});

test('round-trips JSON Lines and diagnoses the physical row without stale output', async ({ page }) => {
  await page.goto('/json-minify');
  const input = page.getByTestId('input');
  const mode = page.getByTestId('json-mode');
  const output = page.getByTestId('workbench-output');
  const lines = '{"a":1.00}\n{"id":9007199254740993}';
  await mode.selectOption('fromLines');
  await input.fill(`${lines}\n\n{`);
  await expect(page.getByRole('alert')).toContainText('line 4');
  await expect(output).toHaveCount(0);
  await input.fill(lines);
  await expect(output).toHaveValue('[{"a":1.00},{"id":9007199254740993}]');
  await input.fill(await output.inputValue());
  await mode.selectOption('toLines');
  await expect(output).toHaveValue(lines);
});
