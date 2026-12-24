import crypto from 'node:crypto';
import { expect, type Page } from '@playwright/test';

/**
 * Waits until React answers on this form. On a busy machine a test types faster
 * than the page's scripts start, and what it types then is not noticed.
 */
export async function waitForForm(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const field = document.querySelector('main input');
    return field !== null && Object.keys(field).some((key) => key.startsWith('__reactProps$'));
  });
}

export type SignUpOptions = {
  locale?: 'en' | 'ar';
  name?: string;
  email?: string;
  password?: string;
  country?: string;
  city?: string;
  experience?: 'beginner' | 'intermediate' | 'advanced';
};

export type SignedUpUser = {
  name: string;
  email: string;
  password: string;
  locale: 'en' | 'ar';
};

export async function signUp(
  page: Page,
  options: SignUpOptions = {},
): Promise<SignedUpUser> {
  const locale = options.locale ?? 'en';
  const suffix = crypto.randomUUID().slice(0, 8);
  const name =
    options.name ?? (locale === 'ar' ? `ليلى ${suffix}` : `Layla ${suffix}`);
  const email = options.email ?? `e2e-${suffix}@example.com`;
  const password = options.password ?? 'WorkshopPass123!';
  const country = options.country ?? 'JO';
  const city = options.city ?? (locale === 'ar' ? 'عمّان' : 'Amman');
  const experience = options.experience ?? 'beginner';

  await page.goto(`/${locale}/sign-up`);
  await expect(page).toHaveURL(new RegExp(`/${locale}/sign-up$`));
  await waitForForm(page);

  await page.locator('input[name="name"]').fill(name);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page
    .locator('label', { has: page.locator('input[name="adultConfirmed"]') })
    .click();

  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(new RegExp(`/${locale}/onboarding$`));
  await waitForForm(page);

  // Step 1: Country (Jordan is first) and city
  if (country !== 'JO') {
    await page.locator('input[type="search"]').fill(country);
  }
  await page.locator(`button[data-country-code="${country}"]`).click();
  await page.locator('input[name="city"]').fill(city);

  const nextLabel = locale === 'ar' ? 'متابعة' : 'Continue';
  await page.getByRole('button', { name: nextLabel }).click();

  // Step 2: Language, units, currency
  await expect(page.locator('select[name="currency"]')).toBeVisible();
  await page.getByRole('button', { name: nextLabel }).click();

  // Step 3: Experience and optional interests
  await page
    .locator('label', {
      has: page.locator(
        `input[name="onboarding-experience"][value="${experience}"]`,
      ),
    })
    .click();

  const finishLabel = locale === 'ar' ? 'إنهاء الإعداد' : 'Finish setup';
  await page.getByRole('button', { name: finishLabel }).click();

  await expect(page).toHaveURL(new RegExp(`/${locale}/home$`));

  return { name, email, password, locale };
}
