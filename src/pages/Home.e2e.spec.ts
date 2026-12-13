import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

test('draws without replacement from the filtered collection and only opens a tool on request', async ({ page }) => {
  await page.goto('/');
  const search = page.locator('.sf-search input');
  await search.fill('json');
  await search.press('Tab');
  const paths = await page.locator('#sf-results .sf-tool-link').evaluateAll(items => items.map(el => el.getAttribute('href')));
  expect(paths.length).toBeGreaterThan(2);
  const button = page.locator('.sf-draw');
  const link = page.locator('.ticket-link');
  const picked = new Set<string>();
  for (let i = 0; i < 3; i++) {
    await button.click();
    await expect(link).toBeVisible();
    const path = await link.getAttribute('href') ?? '';
    expect(paths).toContain(path);
    expect(picked.has(path)).toBe(false);
    picked.add(path);
  }
  expect(new URL(page.url()).pathname).toBe('/');
  await link.press('Escape');
  await expect(link).toBeHidden();
  await expect(button).toBeFocused();
  await button.click();
  await search.fill('nothing-matches-starforge-00000');
  await expect(button).toBeDisabled();
  await expect(link).toBeHidden();
  await search.press('Escape');

  await page.getByRole('button', { name: 'Favorites', exact: true }).click();
  await expect(button).toBeDisabled();
  await page.locator('.sf-empty button').click();
  await search.fill('json');
  await search.press('Tab');
  await button.click();
  const destination = await link.getAttribute('href');
  await link.click();
  await expect.poll(() => new URL(page.url()).pathname).toBe(destination);
});

test('lets people stop the train and keeps motion off through reload and system preference changes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 810 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => localStorage.setItem('locale', 'zh'));
  await page.goto('/');
  const scene = page.locator('.scene-wrap');
  const isMoving = () => scene.evaluate(el => el.getAnimations({ subtree: true }).some(a => a.playState === 'running'));
  await expect.poll(isMoving).toBe(true);
  await page.getByRole('button', { name: '暂停横幅动画' }).click();
  await expect.poll(isMoving).toBe(false);
  await page.reload();
  const resume = page.getByRole('button', { name: '播放横幅动画' });
  await expect(resume).toBeVisible();
  await expect.poll(isMoving).toBe(false);
  await resume.click();
  await expect.poll(isMoving).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(isMoving).toBe(false);
  await expect(page.locator('.sf-motion')).toHaveCount(0);
  await expect(page.locator('.sf-hero .conductor')).toBeVisible();
  expect(await page.locator('.sf-catalog').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await page.getByRole('button', { name: '回到顶部' }).click();
  await expect(page.locator('.sf-hero')).toBeFocused();
  await expect(page.locator('.sf-hero')).toBeInViewport();
});
