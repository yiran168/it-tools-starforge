import { expect, test } from '@playwright/test';

const ULID_REGEX = /[0-9A-Z]{26}/;

test.describe('Tool - ULID generator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/ulid-generator');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('ULID generator - IT Tools');
  });

  test('the refresh button generates a new ulid', async ({ page }) => {
    const ulid = await page.getByTestId('ulids').textContent();
    expect(ulid?.trim()).toMatch(ULID_REGEX);

    await page.getByTestId('refresh').click();
    const newUlid = await page.getByTestId('ulids').textContent();
    expect(ulid?.trim()).not.toBe(newUlid?.trim());
    expect(newUlid?.trim()).toMatch(ULID_REGEX);
  });
});

test('reads a ULID timestamp and reports an invalid identifier', async ({ page }) => {
  await page.goto('/ulid-generator');
  const input = page.getByTestId('ulid-read');
  await input.fill('00000000010000000000000000');
  await expect(page.getByTestId('ulid-utc')).toHaveText('1970-01-01T00:00:00.001Z');
  await input.fill('0000000001000000000000000I');
  await expect(page.getByRole('alert')).toContainText('Enter a 26-character ULID');
  await expect(page.getByTestId('ulid-utc')).toHaveCount(0);
});
