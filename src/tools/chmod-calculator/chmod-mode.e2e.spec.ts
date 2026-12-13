import { expect, test } from '@playwright/test';

test('pastes a file permission mode and keeps results unchanged when input is invalid', async ({ page }) => {
  await page.goto('/chmod-calculator');
  const input = page.getByTestId('chmod-mode');
  await input.fill('drwxr-sr-T+');
  await input.press('Enter');
  const result = page.getByTestId('chmod-octal');
  await expect(result).toHaveText('3754');
  await expect(page.getByTestId('chmod-symbolic')).toHaveText('rwxr-sr-T');
  await input.fill('788');
  await page.getByRole('button', { name: 'Apply mode' }).click();
  await expect(page.getByRole('alert')).toContainText('three or four');
  await expect(result).toHaveText('3754');
});
