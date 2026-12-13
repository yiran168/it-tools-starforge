import { expect, test } from '@playwright/test';

test('suggests and applies a close passing foreground without replacing the background', async ({ page }) => {
  await page.goto('/contrast-checker');
  const fg = page.getByTestId('contrast-fg');
  const bg = page.getByTestId('contrast-bg');
  await fg.fill('#777777');
  await bg.fill('#ffffff');
  await expect(page.getByTestId('contrast-ratio')).toContainText('4.48');
  await page.getByRole('button', { name: 'Apply suggestion' }).click();
  await expect(fg).toHaveValue('#767676');
  await expect(bg).toHaveValue('#ffffff');
  await expect(page.getByText('Current colors meet the target.')).toBeVisible();
  await fg.fill('#777777');
  await bg.fill('#777777');
  await page.getByLabel('Target').selectOption('7');
  await expect(page.getByText('Change the background to reach this target.')).toBeVisible();
});
