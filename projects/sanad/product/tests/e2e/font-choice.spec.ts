import { expect, test } from '@playwright/test';
import { signUp } from './helpers';

test('a signed-in user picks Tajawal and the choice persists after reload', async ({
  page,
}) => {
  await signUp(page, { locale: 'en' });
  await page.goto('/en/profile');

  const html = page.locator('html');
  const preview = page.getByTestId('arabic-font-preview');
  const tajawalRadio = page.locator(
    'input[name="arabic-font"][value="tajawal"]',
  );

  // Without the cookie, Cairo is the default.
  await expect(html).toHaveAttribute('data-ar-font', 'cairo');
  await expect(preview).toBeVisible();
  await expect(preview).toContainText('أهلاً بك في سند');

  const initialFontFamily = await preview.evaluate(
    (element) => getComputedStyle(element).fontFamily,
  );
  expect(initialFontFamily).toContain('IBM Plex Sans');
  expect(initialFontFamily).toContain('Cairo');

  await page
    .locator('label', { has: tajawalRadio })
    .click();

  await expect(html).toHaveAttribute('data-ar-font', 'tajawal');
  await expect(tajawalRadio).toBeChecked();

  const updatedFontFamily = await preview.evaluate(
    (element) => getComputedStyle(element).fontFamily,
  );
  expect(updatedFontFamily).toMatch(/^"?IBM Plex Sans"?, "?Tajawal"?/);

  // The choice stays after a full reload.
  await page.reload();
  await expect(html).toHaveAttribute('data-ar-font', 'tajawal');
  await expect(tajawalRadio).toBeChecked();

  const reloadedFontFamily = await preview.evaluate(
    (element) => getComputedStyle(element).fontFamily,
  );
  expect(reloadedFontFamily).toMatch(/^"?IBM Plex Sans"?, "?Tajawal"?/);

  // Without the cookie again, the page falls back to Cairo.
  await page.context().clearCookies({ name: 'sanad_ar_font' });
  await page.reload();
  await expect(html).toHaveAttribute('data-ar-font', 'cairo');
});
