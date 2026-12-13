import { expect, test } from '@playwright/test';

test('rounds to the chosen precision from the original temperature and clears all scales', async ({ page }) => {
  await page.goto('/temperature-converter');
  const field = (id: string) => page.getByTestId(id).locator('input');
  await field('celsius').fill('0');
  await expect(field('fahrenheit')).toHaveValue('32');
  await field('fahrenheit').fill('31');
  await expect(field('celsius')).toHaveValue('-0.56');
  await page.getByTestId('temperature-precision').selectOption('6');
  await expect(field('celsius')).toHaveValue('-0.555556');
  await expect(field('fahrenheit')).toHaveValue('31');
  await field('fahrenheit').clear();
  for (const scale of ['kelvin', 'celsius', 'rankine', 'delisle', 'newton', 'reaumur', 'romer']) {
    await expect(field(scale)).toHaveValue('');
  }
});
