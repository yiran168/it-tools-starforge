import { expect, test } from '@playwright/test';

test('Case conversion and Unicode slugs preserve identifiers', async ({ page }) => {
  await page.goto('/case-converter');
  await page.getByTestId('case-input').fill('星轨 API2Client');
  await expect(page.getByTestId('case-snakeCase')).toHaveValue('星轨_api2_client');

  await page.goto('/slugify-string');
  await page.getByTestId('slug-input').fill('星轨 2026');
  await page.getByRole('checkbox', { name: 'Keep Unicode letters' }).click();
  await expect(page.getByTestId('slug-output')).toHaveValue('星轨-2026');
  await page.getByRole('checkbox', { name: 'Use underscores' }).click();
  await expect(page.getByTestId('slug-output')).toHaveValue('星轨_2026');
});

test('Spaces and emoji survive both numeric character reference forms', async ({ page }) => {
  await page.goto('/text-to-unicode');
  await page.getByTestId('text-to-unicode-input').fill(' ');
  await expect(page.getByTestId('text-to-unicode-output')).toHaveValue('&#32;');
  await page.getByTestId('text-to-unicode-input').fill('😀');
  await expect(page.getByTestId('text-to-unicode-output')).toHaveValue('&#128512;');
  await page.getByTestId('unicode-to-text-input').fill('&#x1f600; &#55357;&#56832;');
  await expect(page.getByTestId('unicode-to-text-output')).toHaveValue('😀 😀');
});

test('Grapheme counts, word abbreviation and digit spelling are interactive', async ({ page }) => {
  await page.goto('/text-statistics');
  await page.getByTestId('stats-input').fill(' 👩‍💻 ');
  await expect(page.getByTestId('stats-characters')).toContainText('3');
  await expect(page.getByTestId('stats-words')).toContainText('1');

  await page.goto('/numeronym-generator');
  await page.getByTestId('word-input').fill('accessibility, localization!');
  await page.getByRole('checkbox', { name: /Abbreviate each word/ }).click();
  await expect(page.getByTestId('numeronym')).toHaveValue('a11y, l10n!');

  await page.goto('/text-to-nato-alphabet');
  await page.getByTestId('nato-input').fill('a9😀');
  await page.getByRole('checkbox', { name: /Spell out digits/ }).click();
  await expect(page.getByTestId('nato-output')).toHaveValue('Alpha Nine 😀');
});

test('Lorem ipsum settings produce copyable HTML, not rendered markup', async ({ page }) => {
  await page.goto('/lorem-ipsum-generator');
  const output = page.getByTestId('lorem-output');
  await expect(output).toHaveValue(/^Lorem ipsum/);
  await page.getByRole('checkbox', { name: 'Generate HTML' }).click();
  await expect(output).toHaveValue(/^<p>Lorem ipsum.*<\/p>$/);
});
