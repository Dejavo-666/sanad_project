import fs from 'node:fs';
import path from 'node:path';
import { expect, type Page, type TestInfo } from '@playwright/test';
import { message } from './accessibility-helpers';
import { waitForForm } from './helpers';

export type PageWatch = {
  consoleErrors: string[];
  externalRequests: string[];
};

export function watchPage(page: Page): PageWatch {
  const watch: PageWatch = { consoleErrors: [], externalRequests: [] };
  page.on('console', (entry) => {
    if (entry.type() === 'error') {
      watch.consoleErrors.push(entry.text());
    }
  });
  page.on('pageerror', (error) => {
    watch.consoleErrors.push(error.message);
  });
  page.on('request', (request) => {
    const raw = request.url();
    if (!/^https?:\/\//i.test(raw) || !URL.canParse(raw)) return;
    const host = new URL(raw).hostname;
    if (host !== 'localhost' && host !== '127.0.0.1') {
      watch.externalRequests.push(raw);
    }
  });
  return watch;
}

export async function expectNoConsoleErrorsAndScriptedAi(
  page: Page,
  watch: PageWatch,
): Promise<void> {
  expect(watch.externalRequests, 'requests must stay local; no real AI call').toEqual(
    [],
  );
  expect(watch.consoleErrors, 'browser console errors').toEqual([]);
  const origin = new URL(page.url()).origin;
  const response = await page.request.get(`${origin}/api/ai/status`);
  expect(response.ok()).toBe(true);
  const status = (await response.json()) as {
    available?: boolean;
    testMode?: boolean;
  };
  expect(status).toMatchObject({ available: true, testMode: true });
}

export function shouldSkipJourneyViewport(
  testInfo: TestInfo,
  journey: number,
): boolean {
  if (testInfo.project.name === 'tablet') return true;
  if (testInfo.project.name === 'desktop') {
    return journey !== 1 && journey !== 4;
  }
  return false;
}

export async function expectNineMenuItems(
  page: Page,
  locale: 'en' | 'ar',
  isDesktop: boolean,
): Promise<void> {
  await page.goto(`/${locale}/home`, { waitUntil: 'load' });
  await expect(page.locator('h1').first()).toBeVisible();

  const hrefsOf = (scope: ReturnType<Page['locator']>): Promise<string[]> =>
    scope
      .locator('a')
      .evaluateAll((anchors) =>
        anchors
          .map((anchor) => anchor.getAttribute('href') ?? '')
          .filter((href) => href.length > 0),
      );

  const primaryNav = page.locator('nav:visible').first();
  const primaryHrefs = await hrefsOf(primaryNav);
  let moreHrefs: string[] = [];
  if (!isDesktop) {
    await page.locator('nav button[aria-haspopup="dialog"]:visible').click();
    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    moreHrefs = await hrefsOf(dialog.locator('nav').first());
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog[open]')).toHaveCount(0);
  }

  const allHrefs = [...primaryHrefs, ...moreHrefs];
  expect(allHrefs, 'nine menu items').toHaveLength(9);
  expect(new Set(allHrefs).size, 'distinct menu destinations').toBe(9);

  for (const href of allHrefs) {
    if (isDesktop || primaryHrefs.includes(href)) {
      const link = page.locator(`nav:visible a[href="${href}"]`).first();
      await expect(link, `menu link ${href}`).toBeVisible();
      await link.click();
    } else {
      await page.locator('nav button[aria-haspopup="dialog"]:visible').click();
      const dialog = page.locator('dialog[open]');
      await expect(dialog).toBeVisible();
      const link = dialog.locator(`a[href="${href}"]`).first();
      await expect(link, `more menu link ${href}`).toBeVisible();
      await link.click();
    }
    await expect
      .poll(
        () => {
          const pathname = new URL(page.url()).pathname;
          const homeLink =
            href === `/${locale}` ||
            href === `/${locale}/` ||
            href === '/' ||
            href === '';
          const expected = homeLink ? `/${locale}/home` : href;
          return pathname === expected || pathname === `${expected}/`;
        },
        { message: `menu item ${href} navigates`, timeout: 20_000 },
      )
      .toBe(true);
    await expect(
      page.locator('h1').first(),
      `menu item ${href} opens a page`,
    ).toBeVisible({ timeout: 20_000 });
    const text = (await page.locator('main').innerText()).trim();
    expect(text.length, `menu item ${href} has content`).toBeGreaterThan(20);
  }
}

export type LessonQuizFile = {
  quiz: Array<{
    id: string;
    question: string;
    options: string[];
    answer: number;
  }>;
};

export function readLessonQuiz(slug: string, locale: 'en' | 'ar'): LessonQuizFile {
  return JSON.parse(
    fs.readFileSync(
      path.join(
        process.cwd(),
        'content',
        'academy',
        'lessons',
        'automotive',
        `${slug}.${locale}.json`,
      ),
      'utf8',
    ),
  ) as LessonQuizFile;
}

export async function passLessonQuiz(
  page: Page,
  locale: 'en' | 'ar',
  slug: string,
): Promise<void> {
  await page.goto(`/${locale}/academy/lesson/${slug}`, { waitUntil: 'load' });
  const quiz = page.getByTestId('lesson-quiz');
  await expect(quiz).toBeVisible();
  const lesson = readLessonQuiz(slug, locale);
  for (const question of lesson.quiz) {
    const right = question.options[question.answer];
    expect(right, `right option for ${question.id}`).toBeTruthy();
    const card = quiz.locator(`[data-quiz-question="${question.id}"]`);
    const label = card.locator('label').filter({ hasText: right! }).first();
    await label.scrollIntoViewIfNeeded();
    await label.click();
  }
  await quiz.locator('button[type="submit"]').click();
  await expect(page.getByTestId('lesson-finished-badge')).toBeVisible({
    timeout: 20_000,
  });
}

export async function signInWith(
  page: Page,
  locale: 'en' | 'ar',
  email: string,
  password: string,
): Promise<void> {
  await page.goto(`/${locale}/sign-in`, { waitUntil: 'load' });
  await waitForForm(page);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(new RegExp(`/${locale}/home$`));
}

export function skillsMessage(
  locale: 'en' | 'ar',
  file: string,
  keyPath: string,
): string {
  return message(locale, file, keyPath);
}

export async function expectSafetyStop(
  page: Page,
  locale: 'en' | 'ar',
): Promise<void> {
  const safety = page.locator('#project-safety');
  await expect(safety).toBeVisible({ timeout: 30_000 });
  await expect(safety).toContainText(
    locale === 'ar' ? 'هذا العمل يحتاج إلى مختص' : 'This work needs a professional',
  );
  const emergencyCard = safety.getByTestId('safety-emergency-card');
  await expect(emergencyCard).toBeVisible();
  const emergencyBox = emergencyCard.getByTestId('emergency-box');
  await expect(emergencyBox).toBeVisible();
  await expect(emergencyBox).toContainText(/911|٩١١/);

  await safety.getByTestId('stop-button').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByTestId('emergency-box')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
}

export function normalizedText(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}
