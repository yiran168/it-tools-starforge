import { expect, test } from '@playwright/test';

test('compares time zones for a fixed instant and respects an explicit input format', async ({ page }) => {
  await page.goto('/date-converter');
  const source = page.getByTestId('date-time-converter-input');
  await source.fill('2025-03-09T07:00:00Z');
  await expect(page.getByTestId('zone-first-output')).toHaveValue('2025-03-09 15:00:00.000 UTC+08:00');
  await expect(page.getByTestId('zone-second-output')).toHaveValue('2025-03-09 03:00:00.000 UTC-04:00');
  await page.getByTestId('zone-first').getByRole('combobox').click();
  await page.getByTestId('zone-first').getByRole('combobox').fill('Kathmandu');
  await page.getByRole('option', { name: 'Asia/Kathmandu', exact: true }).click();
  await expect(page.getByTestId('zone-first-output')).toHaveValue('2025-03-09 12:45:00.000 UTC+05:45');
  await page.setViewportSize({ width: 320, height: 820 });
  await expect.poll(() => page.getByTestId('ISO 8601').evaluate(el => el.clientWidth)).toBeGreaterThan(175);
  await expect(page.getByTestId('zone-first-output')).toHaveValue('2025-03-09 12:45:00.000 UTC+05:45');
  await expect(page.getByTestId('zone-first-output')).toHaveAttribute('rows', '2');
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.getByTestId('date-time-converter-format-select').getByRole('combobox').click();
  await page.getByRole('option', { name: 'Timestamp', exact: true }).click();
  await expect(page.getByTestId('date-auto')).not.toBeChecked();
  await source.fill('123');
  await expect(page.getByTestId('Timestamp')).toHaveValue('123');
  await page.getByTestId('date-auto').check();
  await expect(page.getByTestId('Timestamp')).toHaveValue('123000');
  await page.getByTestId('date-freeze').click();
  await expect(source).toHaveValue(/^\d{13}$/);
  await page.getByTestId('date-live').click();
  await expect(source).toHaveValue('');
});
