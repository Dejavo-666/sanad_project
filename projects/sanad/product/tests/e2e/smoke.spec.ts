import { expect, test } from '@playwright/test';

test('redirects / to /en/sign-in', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/en\/sign-in$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
});

test('renders /ar with rtl direction and Arabic text', async ({ page }) => {
  await page.goto('/ar');

  await expect(page).toHaveURL(/\/ar\/sign-in$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'تسجيل الدخول',
  );
  await expect(page.locator('main')).toContainText(/[\u0600-\u06FF]/);
});

test('switches language from /en/sign-in to /ar/sign-in and back', async ({
  page,
}) => {
  await page.goto('/en/sign-in');
  await expect(page).toHaveURL(/\/en\/sign-in$/);

  await page.getByRole('link', { name: 'العربية' }).click();
  await expect(page).toHaveURL(/\/ar\/sign-in$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'تسجيل الدخول',
  );

  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/sign-in$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
});

test('returns 404 for unknown locale /fr', async ({ page }) => {
  const response = await page.goto('/fr');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('returns ok from /api/health', async ({ request }) => {
  const response = await request.get('/api/health');

  expect(response.status()).toBe(200);
  await expect(response.json()).resolves.toEqual({ ok: true, app: 'sanad' });
});

test('applies 1.6 line height on /en and 1.8 on /ar', async ({ page }) => {
  await page.goto('/en/sign-in');
  const enRatio = await page
    .locator('main p')
    .first()
    .evaluate((el) => {
      const style = window.getComputedStyle(el);
      return parseFloat(style.lineHeight) / parseFloat(style.fontSize);
    });
  expect(enRatio).toBeCloseTo(1.6, 1);

  await page.goto('/ar/sign-in');
  const arRatio = await page
    .locator('main p')
    .first()
    .evaluate((el) => {
      const style = window.getComputedStyle(el);
      return parseFloat(style.lineHeight) / parseFloat(style.fontSize);
    });
  expect(arRatio).toBeCloseTo(1.8, 1);
});
