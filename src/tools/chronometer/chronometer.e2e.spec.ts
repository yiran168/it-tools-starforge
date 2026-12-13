import { expect, test } from '@playwright/test';

test('stopwatch retains focus and measures elapsed time across pause, resume and reset', async ({ page }) => {
  await page.clock.install();
  await page.goto('/chronometer');

  const timer = page.getByRole('timer', { name: 'Elapsed time' });
  const start = page.getByRole('button', { name: 'Start', exact: true });
  await start.focus();
  await start.press('Enter');
  const pause = page.getByRole('button', { name: 'Pause', exact: true });
  await expect(pause).toBeFocused();
  await page.clock.runFor(1150);
  await pause.press('Enter');

  const stopped = await timer.innerText();
  expect(stopped).toMatch(/^00:01\./);
  await page.clock.runFor(2000);
  await expect(timer).toHaveText(stopped);

  const resume = page.getByRole('button', { name: 'Resume', exact: true });
  await expect(resume).toBeFocused();
  await resume.press('Enter');
  await page.clock.runFor(1000);
  await expect(timer).toHaveText(/^00:02\./);
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page.clock.runFor(500);
  await expect(timer).toHaveText(/^00:00\./);

  await page.getByRole('combobox', { name: 'Language' }).selectOption('zh');
  await expect(page.getByRole('timer', { name: '已用时间' })).toBeVisible();
  await expect(page.getByRole('button', { name: '暂停', exact: true })).toBeVisible();
});
