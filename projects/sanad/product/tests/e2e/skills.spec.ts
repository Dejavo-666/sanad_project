import fs from 'node:fs';
import path from 'node:path';
import type { ChildProcess } from 'node:child_process';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { resetEnvForTests } from '../../src/lib/env';
import { createSmallJpeg } from '../fixtures/uploads';
import { signUp, waitForForm } from './helpers';
import {
  SKILLS_ORIGIN,
  applyTestEnv,
  makeTempDataDir,
  message,
  readPracticals,
  seedApprovedSubmissionsForLearner,
  seedSkillsAccounts,
  startSkillsServer,
  stopSkillsServer,
  waitForSkillsHealth,
} from './skills-helpers';

const TASK_ID = 'auto-l1-basics-tyre-sidewall-record';
const SEEDED_TASK_IDS = [
  'auto-l1-routine-fluid-reservoir-photo',
  'auto-l2-brakes-cooling-tread-depth-photo',
] as const;
const REVIEWER_A = 'skills-reviewer-a@example.com';
const REVIEWER_B = 'skills-reviewer-b@example.com';
const PASSWORD = 'WorkshopPass123!';

const LEARNER_NOTES = {
  en: 'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V: 205 mm wide, sidewall 55% of the width, radial, fits a 16-inch rim, load index 91, speed rating V. The DOT code ends 2319, so it was made in week 23 of 2019.',
  ar: 'الإطار الأمامي الأيسر في سيارتي هيونداي إلنترا موديل 2016، وهي مركونة على أرض مستوية وفرامل اليد مشدودة. المقاس 205/55 R16 91V: العرض 205 مم، وارتفاع الجدار الجانبي 55% من العرض، والإطار شعاعي ويركب على جنط 16 إنش، ومؤشر الحمل 91، ورمز السرعة V. آخر أربعة أرقام من رمز DOT هي 2319، أي أنه صُنع في الأسبوع 23 من عام 2019.',
};

async function expectAccessibleAndNoOverflow(page: Page) {
  const axeResults = await new AxeBuilder({ page }).analyze();
  const blocking = axeResults.violations.filter(
    (violation) =>
      violation.impact === 'serious' || violation.impact === 'critical',
  );
  expect(blocking).toEqual([]);
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
}

async function signInReviewer(
  page: Page,
  email: string,
  password: string,
): Promise<void> {
  await page.goto('/en/sign-in');
  await waitForForm(page);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/en\/home$/);
}

for (const locale of ['en', 'ar'] as const) {
  test(`skills practical assessment flow in ${locale}`, async ({
    browser,
  }, testInfo) => {
    test.setTimeout(360_000); // wf-ok: self-hosted learner reviewer certificate journey
    const practicals = readPracticals().practicals;
    const mainTask = practicals.find((entry) => entry.id === TASK_ID);
    if (!mainTask) throw new Error('Main practical task missing.');
    const seededTasks = SEEDED_TASK_IDS.map((id) => {
      const found = practicals.find((entry) => entry.id === id);
      if (!found) throw new Error(`Seeded practical ${id} missing.`);
      return found;
    });

    const dataDir = makeTempDataDir();
    applyTestEnv(dataDir);
    let server: ChildProcess | null = null;
    let learnerContext: BrowserContext | null = null;
    let reviewerContext: BrowserContext | null = null;
    let verifyContext: BrowserContext | null = null;

    try {
      const reviewerIds = await seedSkillsAccounts(dataDir, [
        {
          email: REVIEWER_A,
          name: locale === 'ar' ? 'مراجع أول' : 'Reviewer One',
          password: PASSWORD,
          role: 'reviewer',
        },
        {
          email: REVIEWER_B,
          name: locale === 'ar' ? 'مراجع ثانٍ' : 'Reviewer Two',
          password: PASSWORD,
          role: 'reviewer',
        },
      ]);

      server = startSkillsServer(dataDir);
      await waitForSkillsHealth();

      learnerContext = await browser.newContext({
        baseURL: SKILLS_ORIGIN,
        viewport: testInfo.project.use.viewport ?? undefined,
      });
      const learnerPage = await learnerContext.newPage();
      const learner = await signUp(learnerPage, { locale });

      await stopSkillsServer(server);
      server = null;
      await seedApprovedSubmissionsForLearner(
        dataDir,
        learner.email,
        reviewerIds[REVIEWER_B]!,
        SEEDED_TASK_IDS,
      );
      server = startSkillsServer(dataDir);
      await waitForSkillsHealth();

      reviewerContext = await browser.newContext({
        baseURL: SKILLS_ORIGIN,
        viewport: testInfo.project.use.viewport ?? undefined,
      });
      const reviewerPage = await reviewerContext.newPage();
      await signInReviewer(reviewerPage, REVIEWER_A, PASSWORD);

      // Before the third approval the competency badge is absent.
      await learnerPage.goto(`/${locale}/skills`);
      const automotiveBefore = learnerPage.getByTestId(
        'skill-category-automotive',
      );
      await expect(automotiveBefore).toBeVisible();
      await expect(
        automotiveBefore.getByTestId('competency-badge'),
      ).toHaveCount(0);
      await expectAccessibleAndNoOverflow(learnerPage);

      // Learner navigates from the academy field and module to the practical task.
      await learnerPage.goto(`/${locale}/academy`);
      const fieldCard = learnerPage.locator('[data-field-slug="automotive"]');
      await expect(fieldCard).toBeVisible();
      await fieldCard.getByRole('link').first().click();
      await expect(learnerPage).toHaveURL(
        new RegExp(`/${locale}/academy/automotive$`),
      );
      const courseCard = learnerPage.locator(
        '[data-course-slug="auto-l1-basics"]',
      );
      await expect(courseCard).toBeVisible();
      await courseCard.getByRole('link').first().click();
      await expect(learnerPage).toHaveURL(
        new RegExp(`/${locale}/academy/course/auto-l1-basics$`),
      );
      const practicalCard = learnerPage.locator(
        `[data-practical-id="${TASK_ID}"]`,
      );
      await expect(practicalCard).toBeVisible();
      await expect(practicalCard).toContainText(mainTask.title[locale]);
      await practicalCard.getByTestId('practical-do-task').click();
      await expect(learnerPage).toHaveURL(
        new RegExp(`/${locale}/skills/record\\?task=${TASK_ID}$`),
      );
      const form = learnerPage.getByTestId('practical-submission-form');
      await expect(form).toBeVisible();
      await expectAccessibleAndNoOverflow(learnerPage);

      const photoOne = await createSmallJpeg(180, 120, {
        r: 194,
        g: 65,
        b: 12,
      });
      const photoTwo = await createSmallJpeg(200, 140, {
        r: 11,
        g: 85,
        b: 99,
      });
      await form.getByTestId('upload-file-input').setInputFiles([
        {
          name: 'sidewall-close.jpg',
          mimeType: 'image/jpeg',
          buffer: photoOne,
        },
        {
          name: 'wheel-wide.jpg',
          mimeType: 'image/jpeg',
          buffer: photoTwo,
        },
      ]);
      await expect(form.getByTestId('upload-card-image')).toHaveCount(2, {
        timeout: 15_000,
      });
      await form
        .getByTestId('submission-notes-input')
        .fill(LEARNER_NOTES[locale]);
      await form
        .locator('label')
        .filter({ hasText: message(locale, 'practical.ownWorkLabel') })
        .click();
      await expect(form.getByTestId('own-work-checkbox')).toBeChecked();
      const submitPromise = learnerPage.waitForResponse(
        (response) =>
          response.url().includes(`/api/practical/${TASK_ID}/submissions`) &&
          response.request().method() === 'POST',
      );
      await form.getByTestId('practical-submit-button').click();
      const submitResponse = await submitPromise;
      expect(submitResponse.status()).toBe(201);
      await expect(
        form.getByText(message(locale, 'practical.submittedTitle'), {
          exact: true,
        }),
      ).toBeVisible();
      await expectAccessibleAndNoOverflow(learnerPage);

      // Wait for the background AI pre-check through the reviewer API (no page reload).
      await expect
        .poll(
          async () => {
            const response = await reviewerPage.request.get(
              `${SKILLS_ORIGIN}/api/admin/reviews`,
            );
            if (!response.ok()) return null;
            const payload = (await response.json()) as {
              items?: Array<{
                precheck?: { summary?: string } | null;
              }>;
            };
            return payload.items?.[0]?.precheck?.summary ?? null;
          },
          { timeout: 30_000 },
        )
        .toContain('205/55 R16 91V');

      await reviewerPage.goto(`/${locale}/review`);
      await expect(reviewerPage.getByTestId('review-page')).toBeVisible();
      const queueItem = reviewerPage.getByTestId('review-queue-item-0');
      await expect(queueItem).toContainText(mainTask.title[locale]);
      await queueItem
        .getByRole('link', { name: message(locale, 'review.openReview') })
        .click();
      const detail = reviewerPage.getByTestId('review-detail');
      await expect(detail).toBeVisible();
      const precheck = reviewerPage.getByTestId('ai-precheck');
      await expect(precheck).toContainText(
        message(locale, 'review.precheckTitle'),
      );
      await expect(precheck).toContainText('205/55 R16 91V');
      await expect(precheck).toContainText('2319');
      await expectAccessibleAndNoOverflow(reviewerPage);

      for (let index = 0; index < 2; index += 1) {
        await reviewerPage.getByTestId(`review-evidence-open-${index}`).click();
        await expect(reviewerPage.getByTestId('photo-viewer')).toBeVisible();
        await expect(
          reviewerPage.getByTestId('photo-viewer-image'),
        ).toBeVisible();
        await reviewerPage.keyboard.press('Escape');
        await expect(reviewerPage.locator('dialog[open]')).toHaveCount(0);
      }

      const metLabel = message(locale, 'review.markingMet');
      const markingCount = mainTask.markingList[locale].length;
      for (let index = 0; index < markingCount; index += 1) {
        await reviewerPage
          .getByTestId(`marking-item-${index}`)
          .getByRole('radio', { name: metLabel, exact: true })
          .check();
      }
      const decisionPromise = reviewerPage.waitForResponse(
        (response) =>
          response.url().includes('/api/admin/reviews/') &&
          response.url().endsWith('/decision') &&
          response.request().method() === 'POST',
      );
      await reviewerPage.getByTestId('review-approve-button').click();
      const decisionResponse = await decisionPromise;
      expect(decisionResponse.status()).toBe(200);
      await expect(reviewerPage.getByTestId('review-detail')).toHaveAttribute(
        'data-submission-status',
        'approved',
        { timeout: 15_000 },
      );

      // Learner sees the competency badge with all three task names.
      await learnerPage.goto(`/${locale}/skills`);
      const automotiveAfter = learnerPage.getByTestId(
        'skill-category-automotive',
      );
      const competencyBadge = automotiveAfter.getByTestId('competency-badge');
      await expect(competencyBadge).toBeVisible();
      await expect(competencyBadge).toContainText(
        message(locale, 'competency.badge'),
      );
      for (const title of [
        mainTask.title[locale],
        ...seededTasks.map((task) => task.title[locale]),
      ]) {
        await expect(competencyBadge).toContainText(title);
      }
      await expectAccessibleAndNoOverflow(learnerPage);

      const expectedStatement = message(locale, 'statement').replace(
        '{brand}',
        locale === 'ar' ? 'سند' : 'Sanad',
      );

      await learnerPage.goto(`/${locale}/skills/record`);
      await expect(learnerPage.getByTestId('learning-record')).toBeVisible();
      await expect(learnerPage.getByTestId('record-statement')).toHaveText(
        expectedStatement,
      );
      await expectAccessibleAndNoOverflow(learnerPage);
      await learnerPage.goto(`/${locale}/skills`);

      const approvedTasks = learnerPage
        .getByTestId('skill-category-automotive')
        .getByTestId('approved-tasks');
      const approvedItem = approvedTasks
        .locator('li')
        .filter({ hasText: mainTask.title[locale] })
        .first();
      const certificateLink = approvedItem.getByRole('link');
      await expect(certificateLink).toBeVisible();
      await certificateLink.click();
      await expect(learnerPage).toHaveURL(
        new RegExp(`/${locale}/skills/certificate/`),
      );
      await expect(learnerPage.getByTestId('certificate')).toBeVisible();
      await expect(
        learnerPage.getByTestId('certificate-statement'),
      ).toHaveText(expectedStatement);
      await expectAccessibleAndNoOverflow(learnerPage);
      const certificateCode = decodeURIComponent(
        new URL(learnerPage.url()).pathname.split('/').pop() ?? '',
      );

      await learnerPage.evaluate(() => {
        const target = window as Window & { __printCalls?: number };
        target.__printCalls = 0;
        window.print = () => {
          target.__printCalls = (target.__printCalls ?? 0) + 1;
        };
      });
      await learnerPage.getByTestId('certificate-print-button').click();
      expect(
        await learnerPage.evaluate(
          () => (window as Window & { __printCalls?: number }).__printCalls,
        ),
      ).toBe(1);
      const pdfPath = testInfo.outputPath(
        `certificate-${locale}-${testInfo.project.name}.pdf`,
      );
      fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
      await learnerPage.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
      });
      expect(fs.statSync(pdfPath).size).toBeGreaterThan(1000);
      await testInfo.attach(`certificate-${locale}`, {
        path: pdfPath,
        contentType: 'application/pdf',
      });

      verifyContext = await browser.newContext({
        baseURL: SKILLS_ORIGIN,
        viewport: testInfo.project.use.viewport ?? undefined,
      });
      const verifyPage = await verifyContext.newPage();
      const verifyResponse = await verifyPage.goto(
        `/${locale}/verify/${encodeURIComponent(certificateCode)}`,
      );
      expect(verifyResponse?.status()).toBe(200);
      await expect(verifyPage.getByTestId('verify-certificate')).toBeVisible();
      await expect(verifyPage.getByTestId('verify-certificate')).toContainText(
        learner.name,
      );
      await expect(verifyPage.getByTestId('verify-certificate')).toContainText(
        mainTask.title[locale],
      );
      await expect(verifyPage.getByTestId('verify-statement')).toHaveText(
        expectedStatement,
      );
      await expectAccessibleAndNoOverflow(verifyPage);

      const publicSwitch = learnerPage.getByRole('switch');
      await expect(publicSwitch).toHaveAttribute('aria-checked', 'true');
      const togglePromise = learnerPage.waitForResponse(
        (response) =>
          response.url().includes('/api/achievements') &&
          response.request().method() === 'PATCH',
      );
      await publicSwitch.click();
      expect((await togglePromise).status()).toBe(200);
      await expect(
        learnerPage.getByText(message(locale, 'certificate.hiddenNotice')),
      ).toBeVisible();

      const hiddenResponse = await verifyPage.goto(
        `/${locale}/verify/${encodeURIComponent(certificateCode)}`,
      );
      expect(hiddenResponse?.status()).toBe(404);
      await expect(verifyPage.getByTestId('verify-not-found')).toBeVisible();
      await expect(
        verifyPage.getByText(message(locale, 'verify.notFoundTitle')),
      ).toBeVisible();
      await expectAccessibleAndNoOverflow(verifyPage);
    } finally {
      if (server) await stopSkillsServer(server);
      await learnerContext?.close();
      await reviewerContext?.close();
      await verifyContext?.close();
      resetEnvForTests();
      fs.rmSync(dataDir, { recursive: true, force: true });
    }
  });
}
