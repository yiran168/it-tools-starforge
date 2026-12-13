import { expect, test } from '@playwright/test';

test('names and shapes a readonly item type without leaking invalid source into exports', async ({ page }) => {
  await page.goto('/json-to-typescript');
  await page.getByTestId('typescript-input').fill('[{"state":"go"},{"state":"stop"}]');
  await page.getByTestId('type-name').fill('Step');
  await page.getByLabel('Deep readonly').check();
  await page.getByLabel('Use string literals').check();
  await page.getByLabel('Infer array item type').check();
  const output = page.getByTestId('workbench-output');
  await expect(output).toHaveValue('export type Step = {\n  readonly state: "go" | "stop";\n};');
  await page.getByTestId('type-name').fill('bad name');
  await expect(output).toHaveCount(0);
  await expect(page.getByRole('alert')).toContainText('A–Z');
  await page.getByTestId('type-name').fill('Step');
  await expect(output).toHaveValue(/readonly state/);
});
