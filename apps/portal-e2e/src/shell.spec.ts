import { expect, test } from '@playwright/test';

test('portal shell renders with design tokens', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Portal');
  await expect(page.getByRole('main')).toBeVisible();

  // Body uses the canvas token (#E6E6E6); proves Tailwind + theme.css compiled.
  const bg = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  expect(bg).toBe('rgb(230, 230, 230)');
});
