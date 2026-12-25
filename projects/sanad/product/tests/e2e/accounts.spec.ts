import crypto from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { signUp, waitForForm } from './helpers';

const E2E_ORIGIN = 'http://localhost:3100';

async function expectAccessibleAndNoOverflow(page: Page) {
  const axeResults = await new AxeBuilder({ page }).analyze();
  const blocking = axeResults.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(blocking).toEqual([]);

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
}

test('English sign-up, onboarding, sign-out, sign-in, language preference memory, export, and deletion', async ({
  page,
}) => {
  const suffix = crypto.randomUUID().slice(0, 8);
  const name = `Samir ${suffix}`;
  const email = `en-${suffix}@example.com`;
  const password = 'WorkshopPassword123!';

  // Visit sign-up page and verify accessibility
  await page.goto('/en/sign-up');
  await expectAccessibleAndNoOverflow(page);

  await waitForForm(page);
  await page.locator('input[name="name"]').fill(name);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);

  // Attempting to submit without 18+ confirmation shows inline error
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('form').getByRole('alert')).toBeVisible();
  await expect(page).toHaveURL(/\/en\/sign-up$/);

  // Confirm 18+ and complete sign-up
  await page
    .locator('label', { has: page.locator('input[name="adultConfirmed"]') })
    .click();
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/en\/onboarding$/);
  await waitForForm(page);

  // Step 1: Verify Jordan is listed first and searchable list works
  const firstCountryCode = await page
    .locator('button[data-country-code]')
    .first()
    .getAttribute('data-country-code');
  expect(firstCountryCode).toBe('JO');

  // Selecting US proposes USD + imperial, then switching back to Jordan proposes JOD + metric
  await page.locator('input[type="search"]').fill('United States');
  await page.locator('button[data-country-code="US"]').click();
  await page.locator('input[type="search"]').fill('Jordan');
  await page.locator('button[data-country-code="JO"]').click();
  await page.locator('input[name="city"]').fill('Amman');
  await expectAccessibleAndNoOverflow(page);

  await page.getByRole('button', { name: 'Continue' }).click();

  // Step 2: Verify proposed JOD currency and metric units
  await expect(page.locator('select[name="currency"]')).toHaveValue('JOD');
  await expect(
    page.locator('input[name="onboarding-units"][value="metric"]'),
  ).toBeChecked();
  await page.getByRole('button', { name: 'Continue' }).click();

  // Step 3: Select "Some experience" (stored as intermediate) and an optional interest
  await page
    .locator('label', {
      has: page.locator(
        'input[name="onboarding-experience"][value="intermediate"]',
      ),
    })
    .click();
  await page.getByRole('button', { name: 'Finish setup' }).click();

  // Lands on temporary home greeting
  await expect(page).toHaveURL(/\/en\/home$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(name);

  // Navigate to profile
  await page
    .getByRole('link', { name: 'Manage profile and settings' })
    .click();
  await expect(page).toHaveURL(/\/en\/profile$/);
  await expectAccessibleAndNoOverflow(page);

  // Sign out from English interface and sign back in
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/sign-in$/);

  await waitForForm(page);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/en\/home$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(name);

  await page
    .getByRole('link', { name: 'Manage profile and settings' })
    .click();
  await expect(page).toHaveURL(/\/en\/profile$/);

  // Change language to Arabic and save -> interface switches to RTL Arabic
  await page
    .locator('label', {
      has: page.locator('input[name="profile-locale"][value="ar"]'),
    })
    .click();
  await page.getByRole('button', { name: 'Save changes' }).click();

  await expect(page).toHaveURL(/\/ar\/profile$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

  // Sign out and sign back in from /en/sign-in -> remembers Arabic and lands on /ar/home
  await page.getByRole('button', { name: 'تسجيل الخروج', exact: true }).click();
  await expect(page).toHaveURL(/\/ar\/sign-in$/);

  await page.goto('/en/sign-in');
  await expectAccessibleAndNoOverflow(page);
  await waitForForm(page);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('button[type="submit"]').click();

  await expect(page).toHaveURL(/\/ar\/home$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

  // Verify data export contains profile and no password hash
  const exportResponse = await page.request.get('/api/account/export');
  expect(exportResponse.status()).toBe(200);
  expect(exportResponse.headers()['content-disposition']).toContain(
    'attachment',
  );
  const exportText = await exportResponse.text();
  expect(exportText).toContain(email);
  expect(exportText).toContain('JOD');
  expect(exportText).not.toContain(password);
  expect(exportText).not.toContain('"password"');

  // Delete account on Arabic profile page: wrong password fails, right password + حذف succeeds
  await page.goto('/ar/profile');
  await page.getByRole('button', { name: 'حذف حسابي' }).click();

  const dialog = page.locator('dialog[open]');
  await expect(dialog).toBeVisible();

  await dialog.locator('input[name="deletePassword"]').fill('WrongPassword999!');
  await dialog.locator('input[name="deleteConfirmation"]').fill('حذف');
  await dialog.locator('button[type="submit"]').click();

  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(dialog).toBeVisible();

  await dialog.locator('input[name="deletePassword"]').fill(password);
  await dialog.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/ar\/sign-in$/);

  // Deleted account can no longer sign in
  await waitForForm(page);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('form').getByRole('alert')).toBeVisible();
  await expect(page).toHaveURL(/\/ar\/sign-in$/);
});

test('Arabic sign-up helper, sign-out, sign-in, and password change', async ({
  page,
}) => {
  const user = await signUp(page, { locale: 'ar' });
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    user.name,
  );

  // Open profile in Arabic and change password
  await page.goto('/ar/profile');
  await expectAccessibleAndNoOverflow(page);

  const nextPassword = 'NewWorkshopPassword456!';
  await waitForForm(page);
  await page.locator('input[name="currentPassword"]').fill(user.password);
  await page.locator('input[name="newPassword"]').fill(nextPassword);
  await page.locator('input[name="confirmPassword"]').fill(nextPassword);
  await page.getByRole('button', { name: 'تحديث كلمة المرور' }).click();
  await expect(page.getByText('تم تحديث كلمة المرور')).toBeVisible();

  // Sign out everywhere and sign back in with the new password
  await page.getByRole('button', { name: 'تسجيل الخروج من جميع الأجهزة' }).click();
  await expect(page).toHaveURL(/\/ar\/sign-in$/);

  await waitForForm(page);
  await page.locator('input[name="email"]').fill(user.email);
  await page.locator('input[name="password"]').fill(nextPassword);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/ar\/home$/);
});

test('direct API checks: age gate, identical sign-in errors, rate limiting, and Origin protection', async ({
  request,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'desktop',
    'API-level checks run once on the desktop project',
  );

  const suffix = crypto.randomUUID().slice(0, 8);
  const directEmail = `direct-${suffix}@example.com`;
  const directPassword = 'DirectApiPassword123!';

  // 1. Direct sign-up without adultConfirmed fails
  const missingAgeRes = await request.post('/api/auth/sign-up/email', {
    headers: { Origin: E2E_ORIGIN },
    data: {
      name: 'No Age User',
      email: directEmail,
      password: directPassword,
    },
  });
  expect(missingAgeRes.status()).toBe(400);

  // 2. Direct sign-up WITH adultConfirmed: true succeeds
  const validSignUpRes = await request.post('/api/auth/sign-up/email', {
    headers: { Origin: E2E_ORIGIN },
    data: {
      name: 'Direct User',
      email: directEmail,
      password: directPassword,
      adultConfirmed: true,
    },
  });
  expect(validSignUpRes.status()).toBe(200);

  // 3. Wrong password and unknown email produce the exact same message
  const wrongPasswordRes = await request.post('/api/auth/sign-in/email', {
    headers: { Origin: E2E_ORIGIN },
    data: {
      email: directEmail,
      password: 'NotTheRightPassword1!',
    },
  });
  expect(wrongPasswordRes.status()).toBe(401);
  const wrongPasswordBody = (await wrongPasswordRes.json()) as {
    message?: string;
    error?: { message?: string };
  };

  const unknownEmailRes = await request.post('/api/auth/sign-in/email', {
    headers: { Origin: E2E_ORIGIN },
    data: {
      email: `unknown-${suffix}@example.com`,
      password: 'NotTheRightPassword1!',
    },
  });
  expect(unknownEmailRes.status()).toBe(401);
  const unknownEmailBody = (await unknownEmailRes.json()) as {
    message?: string;
    error?: { message?: string };
  };

  expect(wrongPasswordBody.message).toBeTruthy();
  expect(wrongPasswordBody.message).toBe(unknownEmailBody.message);

  // 4. The 11th sign-in attempt for the same email is rate-limited (429)
  const rateLimitEmail = `ratelimit-${suffix}@example.com`;
  for (let attempt = 1; attempt <= 10; attempt += 1) {
    const attemptRes = await request.post('/api/auth/sign-in/email', {
      headers: { Origin: E2E_ORIGIN },
      data: {
        email: rateLimitEmail,
        password: 'WrongPassword123!',
      },
    });
    expect(attemptRes.status(), `Attempt ${attempt} should not be rate limited`).toBe(401);
  }

  const eleventhRes = await request.post('/api/auth/sign-in/email', {
    headers: { Origin: E2E_ORIGIN },
    data: {
      email: rateLimitEmail,
      password: 'WrongPassword123!',
    },
  });
  expect(eleventhRes.status()).toBe(429);

  // 5. Foreign Origin and missing Origin without Sec-Fetch-Site are rejected with 403
  const foreignOriginRes = await request.patch('/api/profile', {
    headers: { Origin: 'https://evil.example' },
    data: { city: 'Injected' },
  });
  expect(foreignOriginRes.status()).toBe(403);

  const missingOriginRes = await request.patch('/api/profile', {
    data: { city: 'Injected' },
  });
  expect(missingOriginRes.status()).toBe(403);

  const foreignAuthOriginRes = await request.post('/api/auth/sign-in/email', {
    headers: { Origin: 'https://evil.example' },
    data: { email: directEmail, password: directPassword },
  });
  expect(foreignAuthOriginRes.status()).toBe(403);

  const missingAuthOriginRes = await request.post('/api/auth/sign-in/email', {
    data: { email: directEmail, password: directPassword },
  });
  expect(missingAuthOriginRes.status()).toBe(403);
});
