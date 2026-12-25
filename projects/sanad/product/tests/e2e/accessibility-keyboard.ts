import { expect, type Page } from '@playwright/test';
import { expectFocusOutline, message } from './accessibility-helpers';
import {
  HARDENING_ACCOUNTS,
  HARDENING_PASSWORD,
  type HardeningSeeds,
} from './hardening-env';

export async function runKeyboardJourney(
  page: Page,
  locale: 'en' | 'ar',
  seeds: HardeningSeeds,
): Promise<void> {
  // Sign in using only the keyboard.
  await page.goto(`/${locale}/sign-in`, { waitUntil: 'load' });
  await page.locator('input[name="email"]').focus();
  await page.keyboard.type(HARDENING_ACCOUNTS.user.email);
  await page.keyboard.press('Tab');
  await page.keyboard.type(HARDENING_PASSWORD);
  await page.keyboard.press('Enter');
  await page.waitForURL(/\/(en|ar)\/home$/);
  await page.goto(`/${locale}/home`, { waitUntil: 'load' });
  await expect(page.locator('h1').first()).toBeVisible();

  // Skip link is the first focusable element and moves focus to main.
  await page.evaluate(() => {
    (document.activeElement as HTMLElement | null)?.blur();
  });
  await page.keyboard.press('Tab');
  const firstFocus = await page.evaluate(() => ({
    tag: document.activeElement?.tagName ?? '',
    href:
      (document.activeElement as HTMLAnchorElement | null)?.getAttribute(
        'href',
      ) ?? '',
  }));
  expect(firstFocus.tag).toBe('A');
  expect(firstFocus.href).toBe('#main-content');
  await expectFocusOutline(page, `${locale} skip link`);
  await page.keyboard.press('Enter');
  await expect
    .poll(() => page.evaluate(() => document.activeElement?.id ?? ''))
    .toBe('main-content');

  // Describe a problem and create it with the keyboard.
  await page.goto(`/${locale}/projects/new?category=appliances`, {
    waitUntil: 'load',
  });
  await expect(page.getByTestId('new-project-form')).toBeVisible();
  const goal = page.locator('textarea[name="goal"]');
  await goal.focus();
  await page.keyboard.type(
    locale === 'ar'
      ? 'الحنفية في المطبخ تقطر بعد إغلاقها بإحكام وأريد فحص الجلدة'
      : 'The kitchen tap keeps dripping after I close it tightly and I want to check the washer',
  );
  let createFocused = false;
  for (let index = 0; index < 120; index += 1) {
    await page.keyboard.press('Tab');
    const submitState = await page.evaluate(() => {
      const active = document.activeElement as HTMLElement | null;
      return {
        type: active?.getAttribute('type') ?? '',
        inForm: Boolean(active?.closest('[data-testid="new-project-form"]')),
      };
    });
    if (submitState.type === 'submit' && submitState.inForm) {
      createFocused = true;
      break;
    }
  }
  expect(createFocused).toBe(true);
  await expectFocusOutline(page, `${locale} create project button`);
  const [createResponse] = await Promise.all([
    page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/projects' &&
        response.request().method() === 'POST',
    ),
    page.keyboard.press('Enter'),
  ]);
  expect(createResponse.ok()).toBe(true);
  const created = (await createResponse.json()) as {
    project?: { id?: string };
  };
  expect(created.project?.id).toBeTruthy();
  await page.waitForURL(
    new RegExp(`/${locale}/projects/${created.project!.id}$`),
  );

  // Open the guide and finish a step using only the keyboard.
  await page.goto(`/${locale}/projects/${seeds.projectId}`, {
    waitUntil: 'load',
  });
  const openGuide = page.getByTestId('guide-open-button');
  await expect(openGuide).toBeVisible();
  await openGuide.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(
    new RegExp(`/${locale}/projects/${seeds.projectId}/guide`),
  );
  if (!/\/guide\/step\//.test(page.url())) {
    const continueGuide = page.getByTestId('guide-continue-button');
    await expect(continueGuide).toBeVisible();
    await continueGuide.focus();
    await page.keyboard.press('Enter');
  }
  await expect(page.getByTestId('step-page')).toBeVisible();

  let focusedTestId = '';
  for (let index = 0; index < 120; index += 1) {
    await page.keyboard.press('Tab');
    focusedTestId = await page.evaluate(
      () =>
        (document.activeElement as HTMLElement | null)?.getAttribute(
          'data-testid',
        ) ?? '',
    );
    if (focusedTestId === 'done-when-checkbox') break;
  }
  expect(focusedTestId).toBe('done-when-checkbox');
  const doneCheckbox = page.getByTestId('done-when-checkbox');
  if (await doneCheckbox.isChecked()) {
    await page.keyboard.press('Space');
    await expect(doneCheckbox).not.toBeChecked();
    await expect
      .poll(
        async () => await page.getByTestId('pending-save-indicator').count(),
      )
      .toBe(0);
  }
  await page.keyboard.press('Space');
  await expect(doneCheckbox).toBeChecked();
  await expect
    .poll(
      async () => await page.getByTestId('pending-save-indicator').count(),
    )
    .toBe(0);
  focusedTestId = '';
  for (let index = 0; index < 120; index += 1) {
    await page.keyboard.press('Tab');
    focusedTestId = await page.evaluate(
      () =>
        (document.activeElement as HTMLElement | null)?.getAttribute(
          'data-testid',
        ) ?? '',
    );
    if (focusedTestId === 'step-next-button') break;
  }
  expect(focusedTestId).toBe('step-next-button');
  await expectFocusOutline(page, `${locale} next step button`);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(
    new RegExp(`/${locale}/projects/${seeds.projectId}/guide/step/`),
  );

  // Send a post for sharing with the keyboard.
  await page.goto(`/${locale}/community/new?project=${seeds.projectId}`, {
    waitUntil: 'load',
  });
  const shareTitle = page.getByTestId('share-title-input');
  await expect(shareTitle).toBeVisible();
  await shareTitle.focus();
  await page.keyboard.press('Control+A');
  await page.keyboard.type(
    locale === 'ar'
      ? 'نظفت فلتر مضخة التصريف واختفى E18'
      : 'Cleaned the drain pump filter and E18 went away',
  );
  let audienceFocused = false;
  for (let index = 0; index < 100; index += 1) {
    await page.keyboard.press('Tab');
    const field = await page.evaluate(() => {
      const active = document.activeElement as HTMLInputElement | null;
      return {
        name: active?.getAttribute('name') ?? '',
        value: active?.getAttribute('value') ?? '',
      };
    });
    if (field.name === 'audience' && field.value === 'everyone') {
      audienceFocused = true;
      break;
    }
  }
  expect(audienceFocused).toBe(true);
  await page.keyboard.press('Space');
  await expect(
    page.locator('input[name="audience"][value="everyone"]'),
  ).toBeChecked();
  let shareSubmitFocused = false;
  for (let index = 0; index < 80; index += 1) {
    await page.keyboard.press('Tab');
    const isSubmit = await page.evaluate(
      () =>
        (document.activeElement as HTMLElement | null)?.getAttribute(
          'data-testid',
        ) === 'share-submit-button',
    );
    if (isSubmit) {
      shareSubmitFocused = true;
      break;
    }
  }
  expect(shareSubmitFocused).toBe(true);
  const [shareResponse] = await Promise.all([
    page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/community/posts' &&
        response.request().method() === 'POST',
    ),
    page.keyboard.press('Enter'),
  ]);
  expect(shareResponse.ok()).toBe(true);
  await expect(page.getByTestId('share-submitted')).toBeVisible();
  await expect(
    page
      .getByTestId('share-submitted')
      .locator('xpath=ancestor::*[@role="status"]'),
  ).toHaveCount(1);

  // Dialog traps focus, Escape closes, and focus returns to its opener.
  await page.goto(`/${locale}/profile`, { waitUntil: 'load' });
  const opener = page.getByRole('button', {
    name: message(locale, 'accounts', 'profile.deleteButton'),
  });
  await opener.scrollIntoViewIfNeeded();
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('dialog[open]')).toBeVisible();
  for (let index = 0; index < 10; index += 1) {
    await page.keyboard.press('Tab');
    const inside = await page.evaluate(() => {
      const active = document.activeElement;
      return Boolean(active?.closest('dialog[open]'));
    });
    expect(inside).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(opener).toBeFocused();

  // Arabic tabs follow the reading direction with ArrowLeft.
  if (locale === 'ar') {
    await page.goto('/ar/saved', { waitUntil: 'load' });
    const tabs = page.getByRole('tab');
    await expect(tabs.first()).toBeVisible();
    const firstTab = tabs.nth(0);
    const secondTab = tabs.nth(1);
    await firstTab.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(secondTab).toBeFocused();
    await expect(secondTab).toHaveAttribute('aria-selected', 'true');
  }

  // Answer the lesson quiz by keyboard.
  await page.goto(`/${locale}/academy/lesson/${seeds.lessonSlug}`, {
    waitUntil: 'load',
  });
  const quiz = page.getByTestId('lesson-quiz');
  await expect(quiz).toBeVisible();
  const questions = quiz.locator('[data-quiz-question]');
  const questionCount = await questions.count();
  expect(questionCount).toBeGreaterThan(0);
  for (let index = 0; index < questionCount; index += 1) {
    const firstOption = questions
      .nth(index)
      .locator('input[type="radio"]')
      .first();
    await firstOption.focus();
    await page.keyboard.press('Space');
  }
  const submit = quiz.locator('button[type="submit"]');
  await submit.focus();
  const [quizResponse] = await Promise.all([
    page.waitForResponse(
      (response) =>
        response.url().includes(`/api/lessons/`) &&
        response.url().includes('/quiz') &&
        response.request().method() === 'POST',
    ),
    page.keyboard.press('Enter'),
  ]);
  expect(quizResponse.status()).toBe(200);
}
