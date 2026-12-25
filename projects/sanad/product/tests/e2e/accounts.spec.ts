import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { watchCspConsole } from './csp-watch';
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

/** The reset link from the newest email to this address (EMAIL_PROVIDER=file writes them to the data folder). */
async function findResetLink(email: string): Promise<string | null> {
  const folder = path.join(process.cwd(), '.data-e2e', 'mail');
  const files = await fs.readdir(folder).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  for (const file of files.sort().reverse()) {
    const mail = await fs.readFile(path.join(folder, file), 'utf8');
    const link = /https?:\/\/\S+\/reset-password\?token=\S+/.exec(mail)?.[0];
    if (link && mail.startsWith(`To: ${email}\n`)) return link;
  }
  return null;
}

test('forgotten password: ask by email, choose a new one, and the link works only once', async ({
  page,
}) => {
  const user = await signUp(page, { locale: 'ar' });
  await page.context().clearCookies();

  // Ask for the link from the sign-in page.
  await page.goto('/ar/sign-in');
  await page.getByRole('link', { name: 'نسيت كلمة المرور؟' }).click();
  await expect(page).toHaveURL(/\/ar\/forgot-password$/);
  await expectAccessibleAndNoOverflow(page);
  await waitForForm(page);
  await page.locator('input[name="email"]').fill('not-an-address');
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('input[name="email"]')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('input[name="email"]').fill(user.email);
  await page.locator('button[type="submit"]').click();
  await expect(page.getByText('افحص بريدك الإلكتروني')).toBeVisible();

  let link: string | null = null;
  await expect
    .poll(async () => (link = await findResetLink(user.email)), { timeout: 20_000 })
    .toContain('/ar/reset-password?token=');

  // Choose a new password.
  const blocked: string[] = [];
  watchCspConsole(page, blocked);
  const answer = await page.goto(link!);
  // The address holds the token, so no copy of the page may be kept.
  expect(answer?.headers()['cache-control']).toContain('no-store');
  expect(answer?.headers()['content-security-policy']).toContain("'nonce-");
  await expect(page).toHaveTitle('اختر كلمة مرور جديدة · سند');
  await waitForForm(page);
  await expect(page.locator('meta[name="referrer"]')).toHaveAttribute('content', 'no-referrer');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expectAccessibleAndNoOverflow(page);
  const nextPassword = 'ForgottenWorkshop456!';
  await page.locator('input[name="newPassword"]').fill(nextPassword);
  await page.locator('input[name="confirmPassword"]').fill(`${nextPassword}x`);
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('input[name="confirmPassword"]')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('input[name="confirmPassword"]').fill(nextPassword);
  await page.locator('button[type="submit"]').click();
  await expect(page.getByText('تم حفظ كلمة المرور الجديدة')).toBeVisible();

  // The same link is refused the second time, with a way to ask again.
  await page.goto(link!);
  await waitForForm(page);
  await page.locator('input[name="newPassword"]').fill('AnotherWorkshop789!');
  await page.locator('input[name="confirmPassword"]').fill('AnotherWorkshop789!');
  await page.locator('button[type="submit"]').click();
  await expect(page.getByText('هذا الرابط لا يعمل')).toBeVisible();
  await expectAccessibleAndNoOverflow(page);
  await expect(page.getByRole('link', { name: 'طلب رابط جديد' })).toHaveAttribute(
    'href',
    '/ar/forgot-password',
  );

  expect(blocked).toEqual([]);

  // The old password is refused, the new one works.
  await page.goto('/ar/sign-in');
  await waitForForm(page);
  await page.locator('input[name="email"]').fill(user.email);
  await page.locator('input[name="password"]').fill(user.password);
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('form').getByRole('alert')).toBeVisible();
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
