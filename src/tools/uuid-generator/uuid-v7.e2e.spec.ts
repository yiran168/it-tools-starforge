import { expect, test } from '@playwright/test';

test('generates a UUID v7 and switches formatting without changing the identifier', async ({ page }) => {
  await page.goto('/uuid-generator');
  await page.getByRole('button', { name: 'v7', exact: true }).click();
  const output = page.getByTestId('uuid-output');
  await expect(output).toHaveValue(/^[\da-f]{8}-[\da-f]{4}-7[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/);
  const value = await output.inputValue();
  await page.getByTestId('uuid-format').selectOption('json');
  await expect(output).toHaveValue(JSON.stringify([value], null, 2));
});
