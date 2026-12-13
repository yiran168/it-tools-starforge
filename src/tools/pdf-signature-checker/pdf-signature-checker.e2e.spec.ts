import { Buffer } from 'node:buffer';
import { expect, test } from '@playwright/test';

test.describe('Tool - Pdf signature checker', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pdf-signature-checker');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('PDF signature checker - IT Tools');
  });
});

test('distinguishes non-PDF input from a missing signature marker and clears the file', async ({ page }) => {
  await page.goto('/pdf-signature-checker');
  const input = page.locator('input[type="file"]');
  const status = page.getByTestId('signature-status');
  await input.setInputFiles({ name: 'synthetic.pdf', mimeType: 'application/pdf', buffer: Buffer.from('synthetic') });
  await expect(status).toHaveText('No PDF header found.');
  await input.setInputFiles({ name: 'header.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7\n%%EOF') });
  await expect(status).toContainText('No supported signature detected');
  await page.getByRole('button', { name: 'Clear file' }).click();
  await expect(status).toHaveCount(0);
});
