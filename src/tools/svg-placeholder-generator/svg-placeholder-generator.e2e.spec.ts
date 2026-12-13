import { expect, test } from '@playwright/test';

test('SVG preview contains centered multiline labels and swapped dimensions', async ({ page }) => {
  await page.goto('/svg-placeholder-generator');
  await page.getByPlaceholder('Default is 600x350').fill('A & B\n星轨 <2>');
  await page.getByRole('button', { name: 'Swap width and height' }).click();
  const preview = page.locator('.svg-preview');
  const svg = await preview.evaluate((img: HTMLImageElement) => {
    const bytes = Uint8Array.from(atob(img.src.split(',')[1]), char => char.charCodeAt(0));
    const doc = new DOMParser().parseFromString(new TextDecoder().decode(bytes), 'image/svg+xml');
    return {
      box: doc.documentElement.getAttribute('viewBox'),
      lines: Array.from(doc.querySelectorAll('tspan'), line => [line.textContent, line.getAttribute('y')]),
    };
  });
  expect(svg).toEqual({ box: '0 0 350 600', lines: [['A & B', '284.4'], ['星轨 <2>', '315.6']] });
});
