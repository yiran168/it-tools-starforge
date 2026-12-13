import { expect, test } from '@playwright/test';

for (const scheme of ['light', 'dark'] as const) {
  test(`keeps tool text readable under the ${scheme} theme and artwork separate`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: scheme === 'light' ? 1280 : 390, height: 850 });
    await page.goto('/base64-file-converter');
    const art = page.locator('.sf-tool-chapter .sf-accent-art');
    await expect(art).toBeVisible();
    await expect(page.locator('#sf-main')).not.toBeFocused();
    await expect(art).toHaveCSS('background-image', /nova-line\.svg/);
    await expect(page.locator('.tool-content .sf-accent-art')).toHaveCount(0);

    const input = page.getByPlaceholder('Put your base64 file string here...');
    await input.fill('c3RhcmZvcmdl');
    await expect(input).toHaveValue('c3RhcmZvcmdl');
    await expect(page.getByRole('button', { name: 'Download file' })).toBeEnabled();
    await input.clear();
    await expect(page.getByRole('button', { name: 'Download file' })).toBeDisabled();

    const caption = page.getByText('or', { exact: true }).first();
    const ratios = await caption.evaluate((el) => {
      function rgb(value: string) {
        return (value.match(/[\d.]+/g) ?? []).map(Number);
      }
      function lightness(color: number[]) {
        return color.slice(0, 3).map(n => n / 255)
          .map(n => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
          .reduce((sum, n, i) => sum + n * [0.2126, 0.7152, 0.0722][i], 0);
      }
      let background = getComputedStyle(el).backgroundColor;
      for (let parent = el.parentElement; rgb(background)[3] === 0 && parent; parent = parent.parentElement) {
        background = getComputedStyle(parent).backgroundColor;
      }
      const colors = [getComputedStyle(el).color, background].map(value => lightness(rgb(value))).sort((a, b) => b - a);
      let opacity = 1;
      for (let current: Element | null = el; current; current = current.parentElement) {
        opacity *= Number(getComputedStyle(current).opacity);
      }
      return { contrast: (colors[0] + 0.05) / (colors[1] + 0.05), opacity };
    });
    expect(ratios.contrast).toBeGreaterThanOrEqual(4.5);
    expect(ratios.opacity).toBe(1);
  });
}

test('shows the mascot on narrow screens and connects the installable icons', async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/json-prettify');
  const mascot = page.locator('.sf-brand-small img');
  await expect(mascot).toBeVisible();
  await expect(mascot).toHaveAttribute('src', '/starforge-conductor-v2.svg');
  expect(await mascot.evaluate(async (img) => {
    if (!(img instanceof HTMLImageElement)) {
      return false;
    }
    await img.decode();
    return img.naturalWidth > 0;
  })).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  const mark = await request.get('/starforge-conductor-v2.svg');
  expect(mark.ok()).toBe(true);
  expect(await mark.text()).toContain('Starforge railway conductor');
  const response = await request.get('/manifest.webmanifest');
  expect(response.ok()).toBe(true);
  expect((await response.json()).icons).toEqual(expect.arrayContaining([
    { src: '/starforge-conductor-v2-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/starforge-conductor-v2-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ]));
});

test('focus mode keeps an in-progress tool mounted, restores art and persists only the preference', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/base64-string-converter');
  const input = page.getByRole('textbox', { name: 'String to encode' });
  const mode = page.getByTestId('tool-focus');
  const banner = page.locator('.sf-tool-chapter .sf-accent-art');
  await input.fill('express-241');
  await input.evaluate(el => el.setAttribute('data-mounted', 'original'));
  await mode.focus();
  await mode.press('Enter');
  await expect(mode).toBeFocused();
  await expect(mode).toHaveAccessibleName('Show art');
  await expect(mode).toHaveAttribute('aria-pressed', 'true');
  await expect(banner).toHaveCount(0);
  await expect(page.getByTestId('banner-search')).toBeVisible();
  await expect(input).toHaveValue('express-241');
  await expect(input).toHaveAttribute('data-mounted', 'original');
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('express-241');
  await page.reload();
  await expect(mode).toHaveAttribute('aria-pressed', 'true');
  await expect(input).toHaveValue('');
  await input.fill('new value');
  await mode.click();
  await expect(mode).toHaveAccessibleName('Focus');
  await expect(banner).toBeVisible();
  await expect(input).toHaveValue('new value');
  const train = banner.locator('img');
  await train.hover();
  await expect(train).toHaveCSS('animation-name', 'none');
});

test('keyboard and language changes preserve the selected category drawers', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 920 });
  await page.goto('/');
  const groups = page.locator('#sf-stations .sf-group');
  const control = page.locator('.sf-toggle-groups');
  await control.focus();
  await control.press('Space');
  await expect(page.locator('#sf-stations .sf-group[aria-expanded="false"]')).toHaveCount(0);
  await expect(control).toHaveAccessibleName('Collapse all');
  await groups.first().press('Enter');
  await page.getByRole('combobox', { name: 'Language', exact: true }).selectOption('zh');
  await expect(groups.first()).toHaveAttribute('aria-expanded', 'false');
  await expect(groups.nth(1)).toHaveAttribute('aria-expanded', 'true');
  await expect(control).toHaveAccessibleName('全部展开');
  await control.click();
  await control.click();
  await expect(page.locator('#sf-stations .sf-group[aria-expanded="true"]')).toHaveCount(0);
});
