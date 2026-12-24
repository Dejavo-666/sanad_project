import fs from 'node:fs';
import type { ChildProcess } from 'node:child_process';
import {
  expect,
  type Browser,
  type BrowserContext,
  type Page,
  type TestInfo,
} from '@playwright/test';
import { resetEnvForTests } from '../../src/lib/env';
import { createSmallJpeg } from '../fixtures/uploads';
import { signUp } from './helpers';
import {
  expectNineMenuItems,
  expectNoConsoleErrorsAndScriptedAi,
  passLessonQuiz,
  signInWith,
  watchPage,
  type PageWatch,
} from './full-helpers';
import {
  makeTempDataDir,
  message as skillsMessage,
  readPracticals,
  seedApprovedSubmissionsForLearner,
  seedSkillsAccounts,
  startSkillsServer,
  stopSkillsServer,
  waitForSkillsHealth,
} from './skills-helpers';
import { ownPort } from './own-port';

const LEARN_PORT = ownPort(3107);
const LEARN_ORIGIN = `http://localhost:${LEARN_PORT}`;
const PASSWORD = 'WorkshopPass123!';
const REVIEWER_EMAIL = 'learning-reviewer@example.com';
const MAIN_TASK_ID = 'auto-l1-basics-tyre-sidewall-record';
const SEEDED_TASK_IDS = [
  'auto-l1-routine-fluid-reservoir-photo',
  'auto-l2-brakes-cooling-tread-depth-photo',
] as const;
const LESSON_SLUG = 'auto-main-car-parts';
const COURSE_SLUG = 'auto-l1-basics';

const LEARNER_NOTES =
  'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V: 205 mm wide, sidewall 55% of the width, radial, fits a 16-inch rim, load index 91, speed rating V. The DOT code ends 2319, so it was made in week 23 of 2019.';

export async function runLearningJourney(
  browser: Browser,
  testInfo: TestInfo,
): Promise<void> {
  const practicals = readPracticals().practicals;
  const mainTask = practicals.find((entry) => entry.id === MAIN_TASK_ID);
  if (!mainTask) throw new Error(`Missing practical ${MAIN_TASK_ID}.`);

  const dataDir = makeTempDataDir();
  let server: ChildProcess | null = null;
  let learnerContext: BrowserContext | null = null;
  let reviewerContext: BrowserContext | null = null;
  const contexts: BrowserContext[] = [];
  try {
    const reviewerIds = await seedSkillsAccounts(dataDir, [
      {
        email: REVIEWER_EMAIL,
        name: 'Huda Reviewer',
        password: PASSWORD,
        role: 'reviewer',
      },
    ]);
    server = startSkillsServer(dataDir, LEARN_PORT);
    await waitForSkillsHealth(LEARN_ORIGIN);

    const viewport = testInfo.project.use.viewport ?? undefined;
    learnerContext = await browser.newContext({
      baseURL: LEARN_ORIGIN,
      ...(viewport ? { viewport } : {}),
    });
    contexts.push(learnerContext);
    let learnerPage: Page = await learnerContext.newPage();
    let learnerWatch: PageWatch = watchPage(learnerPage);

    const learner = await signUp(learnerPage, { locale: 'en' });

    await learnerPage.close();
    await stopSkillsServer(server);
    server = null;
    await seedApprovedSubmissionsForLearner(
      dataDir,
      learner.email,
      reviewerIds[REVIEWER_EMAIL]!,
      SEEDED_TASK_IDS,
    );
    server = startSkillsServer(dataDir, LEARN_PORT);
    await waitForSkillsHealth(LEARN_ORIGIN);
    learnerPage = await learnerContext.newPage();
    learnerWatch = watchPage(learnerPage);

    // Learn: open a written lesson and pass its quiz.
    await passLessonQuiz(learnerPage, 'en', LESSON_SLUG);

    // Practical task: record the evidence and submit it for review.
    await learnerPage.goto(`/en/academy/course/${COURSE_SLUG}`, {
      waitUntil: 'load',
    });
    const practicalCard = learnerPage.locator(
      `[data-practical-id="${MAIN_TASK_ID}"]`,
    );
    await expect(practicalCard).toBeVisible();
    await practicalCard.getByTestId('practical-do-task').click();
    await expect(learnerPage).toHaveURL(
      new RegExp(`/en/skills/record\\?task=${MAIN_TASK_ID}$`),
    );
    const form = learnerPage.getByTestId('practical-submission-form');
    await expect(form).toBeVisible();
    await form.getByTestId('upload-file-input').setInputFiles([
      {
        name: 'sidewall-close.jpg',
        mimeType: 'image/jpeg',
        buffer: await createSmallJpeg(180, 120, { r: 194, g: 65, b: 12 }),
      },
      {
        name: 'wheel-wide.jpg',
        mimeType: 'image/jpeg',
        buffer: await createSmallJpeg(200, 140, { r: 11, g: 85, b: 99 }),
      },
    ]);
    await expect(form.getByTestId('upload-card-image')).toHaveCount(2, {
      timeout: 15_000,
    });
    await form.getByTestId('submission-notes-input').fill(LEARNER_NOTES);
    await form
      .locator('label')
      .filter({ hasText: skillsMessage('en', 'practical.ownWorkLabel') })
      .click();
    await expect(form.getByTestId('own-work-checkbox')).toBeChecked();
    const submitPromise = learnerPage.waitForResponse(
      (response) =>
        response.url().includes(`/api/practical/${MAIN_TASK_ID}/submissions`) &&
        response.request().method() === 'POST',
    );
    await form.getByTestId('practical-submit-button').click();
    expect((await submitPromise).status()).toBe(201);
    await expect(
      form.getByText(skillsMessage('en', 'practical.submittedTitle'), {
        exact: true,
      }),
    ).toBeVisible();

    reviewerContext = await browser.newContext({
      baseURL: LEARN_ORIGIN,
      ...(viewport ? { viewport } : {}),
    });
    contexts.push(reviewerContext);
    const reviewerPage = await reviewerContext.newPage();
    const reviewerWatch: PageWatch = watchPage(reviewerPage);
    await signInWith(reviewerPage, 'en', REVIEWER_EMAIL, PASSWORD);

    await expect
      .poll(
        async () => {
          const response = await reviewerPage.request.get(
            `${LEARN_ORIGIN}/api/admin/reviews`,
          );
          if (!response.ok()) return null;
          const payload = (await response.json()) as {
            items?: Array<{ precheck?: { summary?: string } | null }>;
          };
          return payload.items?.[0]?.precheck?.summary ?? null;
        },
        { timeout: 30_000 },
      )
      .toContain('205/55 R16 91V');

    await reviewerPage.goto('/en/review', { waitUntil: 'load' });
    await expect(reviewerPage.getByTestId('review-page')).toBeVisible();
    const queueItem = reviewerPage.getByTestId('review-queue-item-0');
    await expect(queueItem).toContainText(mainTask.title.en);
    await queueItem
      .getByRole('link', {
        name: skillsMessage('en', 'review.openReview'),
      })
      .click();
    const detail = reviewerPage.getByTestId('review-detail');
    await expect(detail).toBeVisible();
    const metLabel = skillsMessage('en', 'review.markingMet');
    for (let index = 0; index < mainTask.markingList.en.length; index += 1) {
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
    expect((await decisionPromise).status()).toBe(200);
    await expect(detail).toHaveAttribute('data-submission-status', 'approved', {
      timeout: 15_000,
    });

    // The skill profile shows the verified competency after approval.
    await learnerPage.goto('/en/skills', { waitUntil: 'load' });
    const automotive = learnerPage.getByTestId('skill-category-automotive');
    await expect(automotive).toBeVisible();
    const badge = automotive.getByTestId('competency-badge');
    await expect(badge).toBeVisible();
    await expect(badge).toContainText(
      skillsMessage('en', 'competency.badge'),
    );
    await expect(badge).toContainText(mainTask.title.en);

    await expectNineMenuItems(
      learnerPage,
      'en',
      testInfo.project.name === 'desktop',
    );
    expect(reviewerWatch.externalRequests).toEqual([]);
    expect(reviewerWatch.consoleErrors).toEqual([]);
    await expectNoConsoleErrorsAndScriptedAi(learnerPage, learnerWatch);
  } finally {
    if (server) await stopSkillsServer(server);
    for (const context of contexts) {
      await context.close();
    }
    resetEnvForTests();
    fs.rmSync(dataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  }
}
