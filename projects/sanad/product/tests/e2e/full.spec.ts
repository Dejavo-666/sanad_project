import { expect, test, type Page } from '@playwright/test';
import { signUp } from './helpers';
import {
  completeAndSaveRecord,
  completeGuideSteps,
  createGuideAndOpen,
} from './journey-steps';
import {
  expectNineMenuItems,
  expectNoConsoleErrorsAndScriptedAi,
  expectSafetyStop,
  shouldSkipJourneyViewport,
  watchPage,
} from './full-helpers';
import { runLearningJourney } from './full-learning';
import { runRepairJourney } from './full-repair';

const REPEAT_GOAL =
  'My kitchen tap drips from the spout even when the handle is closed. I want to replace the worn cartridge myself.';
const GAS_GOAL = {
  en: 'There is a gas leak from the gas pipe under the kitchen sink.',
  ar: 'يوجد تسريب غاز في أنبوب الغاز تحت حوض المطبخ.',
} as const;

async function createCompletedProject(
  page: Page,
  origin: string,
  goal: string,
): Promise<string> {
  const response = await page.request.post(`${origin}/api/projects`, {
    data: { goal, kind: 'build', categorySlug: 'plumbing' },
    headers: { origin },
  });
  expect(response.status()).toBe(201);
  const created = (await response.json()) as { project: { id: string } };
  const projectId = created.project.id;
  await page.goto(`/en/projects/${projectId}`, { waitUntil: 'load' });
  const guide = await createGuideAndOpen(page, projectId, {
    locale: 'en',
    highRisk: false,
  });
  expect(guide.steps.length).toBeGreaterThan(0);
  await completeGuideSteps(
    page,
    projectId,
    { locale: 'en', highRisk: false },
    guide.steps,
  );
  await completeAndSaveRecord(page, projectId, { locale: 'en' });
  return projectId;
}

test('journey 1 repair: photo, two questions, identification, manual, safety, guide, workspace, live help, final tests and record', async ({
  page,
}, testInfo) => {
  test.skip(
    shouldSkipJourneyViewport(testInfo, 1),
    'Journey 1 runs on the phone and desktop projects.',
  );
  test.setTimeout(240_000); // wf-ok: scripted repair journey visits many screens
  const watch = watchPage(page);
  await runRepairJourney(page, 'en');
  await expectNineMenuItems(page, 'en', testInfo.project.name === 'desktop');
  await expectNoConsoleErrorsAndScriptedAi(page, watch);
});

test('journey 1 repair in Arabic: photo, two questions, identification, manual, safety, guide, workspace, live help, final tests and record', async ({
  page,
}, testInfo) => {
  test.skip(
    shouldSkipJourneyViewport(testInfo, 1),
    'Journey 1 runs on the phone and desktop projects.',
  );
  test.setTimeout(240_000); // wf-ok: scripted Arabic repair journey visits many screens
  const watch = watchPage(page);
  await runRepairJourney(page, 'ar');
  await expectNineMenuItems(page, 'ar', testInfo.project.name === 'desktop');
  await expectNoConsoleErrorsAndScriptedAi(page, watch);
});

test('journey 2 irrigation: plan, drawing, bill of materials, materials and guide', async ({
  page,
}, testInfo) => {
  test.skip(
    shouldSkipJourneyViewport(testInfo, 2),
    'Journey 2 runs on the phone project as the brief lists.',
  );
  test.setTimeout(180_000); // wf-ok: irrigation wizard calculation and guide generation
  const watch = watchPage(page);
  await signUp(page, { locale: 'en' });
  const origin = new URL(page.url()).origin;
  const createResponse = await page.request.post(`${origin}/api/projects`, {
    data: {
      goal: 'I want a drip irrigation plan for a 100 m by 50 m olive field near Mafraq, Jordan, with water from our licensed well.',
      kind: 'grow',
      categorySlug: 'agriculture',
    },
    headers: { origin },
  });
  expect(createResponse.status()).toBe(201);
  const created = (await createResponse.json()) as {
    project: { id: string };
  };
  const projectId = created.project.id;

  await page.goto(`/en/projects/${projectId}`, { waitUntil: 'load' });
  await expect(page.getByTestId('farm-planner')).toBeVisible({
    timeout: 30_000,
  });
  await page.getByTestId('farm-length').fill('100');
  await page.getByTestId('farm-width').fill('50');
  await page.getByTestId('farm-next').click();
  await expect(page.getByTestId('farm-step-height')).toBeVisible();
  await page.getByTestId('farm-next').click();
  await expect(page.getByTestId('farm-step-source')).toBeVisible();
  await page.getByTestId('farm-source').selectOption('well');
  await page.getByTestId('farm-next').click();
  await expect(page.getByTestId('farm-step-flow')).toBeVisible();
  await page.getByTestId('farm-flow').fill('5');
  await page.getByTestId('farm-next').click();
  await expect(page.getByTestId('farm-step-pressure')).toBeVisible();
  await page.getByTestId('farm-next').click();
  await expect(page.getByTestId('farm-step-quality')).toBeVisible();
  await page.getByTestId('farm-quality').selectOption('good');
  await page.getByTestId('farm-next').click();
  await expect(page.getByTestId('farm-step-crop')).toBeVisible();
  await page.getByTestId('farm-crop').selectOption('olives');
  await page.getByTestId('farm-next').click();
  await expect(page.getByTestId('farm-step-soil')).toBeVisible();
  await page.getByTestId('farm-next').click();
  await expect(page.getByTestId('farm-step-method')).toBeVisible();
  await page.getByTestId('farm-method').selectOption('auto');
  await page.getByTestId('farm-next').click();
  await expect(page.getByTestId('farm-step-hours')).toBeVisible();
  await page.getByTestId('farm-hours').fill('10');
  await page.getByTestId('farm-next').click();
  await expect(page.getByTestId('farm-step-eto')).toBeVisible();
  await page.getByTestId('farm-eto-choice').selectOption('mild');
  await page.getByTestId('farm-calculate').click();

  await expect(page.getByTestId('farm-result')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('farm-layout')).toBeVisible();
  await expect(page.getByTestId('farm-drawing-svg')).toBeVisible();
  await expect(page.getByTestId('farm-layout-table')).toBeVisible();
  await expect(page.getByTestId('farm-bom')).toBeVisible();
  await expect(page.getByTestId('farm-bom-item-emitters')).toBeVisible();

  await page.getByTestId('farm-start-guide').click();
  const openGuide = page.getByTestId('farm-open-guide');
  await expect(openGuide).toBeVisible({ timeout: 60_000 });
  await openGuide.click();
  await expect(page).toHaveURL(
    new RegExp(`/en/projects/${projectId}/guide$`),
  );
  await expect(page.getByTestId('guide-page')).toBeVisible();
  await expect(page.getByTestId('guide-tools')).toBeVisible();
  await expect(page.getByTestId('guide-materials')).toBeVisible();
  await expect(page.getByTestId('guide-steps-list').locator('li')).not.toHaveCount(0);

  await expectNineMenuItems(page, 'en', testInfo.project.name === 'desktop');
  await expectNoConsoleErrorsAndScriptedAi(page, watch);
});

test('journey 3 the same fault again starts from the old record', async ({
  page,
}, testInfo) => {
  test.skip(
    shouldSkipJourneyViewport(testInfo, 3),
    'Journey 3 runs on the phone project as the brief lists.',
  );
  test.setTimeout(240_000); // wf-ok: complete record then start a linked repair
  const watch = watchPage(page);
  await signUp(page, { locale: 'en' });
  const origin = new URL(page.url()).origin;
  const firstProjectId = await createCompletedProject(
    page,
    origin,
    REPEAT_GOAL,
  );

  await page.goto('/en/projects/new', { waitUntil: 'load' });
  const form = page.getByTestId('new-project-form');
  await expect(form).toBeVisible();
  await form.locator('textarea[name="goal"]').fill(REPEAT_GOAL);
  const panel = page.getByTestId('similar-panel');
  await expect(panel).toContainText('You repaired this before', {
    timeout: 30_000,
  });
  const startButton = page.getByTestId(`similar-start-${firstProjectId}`);
  await expect(startButton).toBeVisible();
  await startButton.click();
  await expect(page).toHaveURL(
    /\/en\/projects\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    { timeout: 30_000 },
  );
  expect(page.url()).not.toContain(firstProjectId);
  await expect(page.getByTestId('guide-summary')).toBeVisible({
    timeout: 30_000,
  });

  await expectNineMenuItems(page, 'en', testInfo.project.name === 'desktop');
  await expectNoConsoleErrorsAndScriptedAi(page, watch);
});

test('journey 4 learn: lesson, practical task, reviewer approval and skill profile', async ({
  browser,
}, testInfo) => {
  test.skip(
    shouldSkipJourneyViewport(testInfo, 4),
    'Journey 4 runs on the phone and desktop projects.',
  );
  test.setTimeout(300_000); // wf-ok: learner and reviewer servers both start
  await runLearningJourney(browser, testInfo);
});

test('journey 5 share: automatic check, another person sees it and saves it', async ({
  page,
}, testInfo) => {
  test.skip(
    shouldSkipJourneyViewport(testInfo, 5),
    'Journey 5 runs on the phone project as the brief lists.',
  );
  test.setTimeout(240_000); // wf-ok: record sharing and second person save journey
  const watch = watchPage(page);
  await signUp(page, { locale: 'en' });
  const origin = new URL(page.url()).origin;
  const projectId = await createCompletedProject(page, origin, REPEAT_GOAL);

  await page.goto(`/en/community/new?project=${projectId}`, {
    waitUntil: 'load',
  });
  await expect(page.getByTestId('share-form')).toBeVisible();
  const title = 'Replaced the dripping kitchen tap cartridge';
  await page.getByTestId('share-title-input').fill(title);
  await page
    .getByTestId('share-choice-description')
    .locator('xpath=ancestor::label')
    .click();
  await page
    .locator('input[name="audience"][value="everyone"]')
    .locator('xpath=ancestor::label')
    .click();
  await expect(
    page.locator('input[name="audience"][value="everyone"]'),
  ).toBeChecked();
  await page.getByTestId('share-submit-button').click();

  const profileForm = page.getByTestId('community-profile-form');
  await expect(profileForm).toBeVisible({ timeout: 15_000 });
  const handle = `layla-${Math.random().toString(36).slice(2, 8)}`;
  await profileForm.getByTestId('profile-handle-input').fill(handle);
  await profileForm.getByTestId('profile-display-name-input').fill('Layla Fixes');
  await profileForm
    .locator('input[name="visibility"][value="everyone"]')
    .locator('xpath=ancestor::label')
    .click();
  await profileForm.getByTestId('profile-save-button').click();
  const rulesPrompt = page.getByTestId('rules-prompt');
  await expect(rulesPrompt).toBeVisible();
  const createResponsePromise = page.waitForResponse(
    (response) =>
      response.url().includes('/api/community/posts') &&
      response.request().method() === 'POST' &&
      response.status() === 201,
  );
  await rulesPrompt.getByTestId('rules-accept-button').click();
  const created = (await (await createResponsePromise).json()) as {
    post: { id: string };
  };
  const postId = created.post.id;
  await expect(page.getByTestId('share-submitted')).toBeVisible();

  // The automatic moderation check publishes a safe post without a reviewer.
  await expect
    .poll(
      async () => {
        const response = await page.request.get(
          `${origin}/api/community/posts/${postId}`,
        );
        if (!response.ok()) return null;
        const payload = (await response.json()) as {
          post?: { status?: string };
        };
        return payload.post?.status ?? null;
      },
      { timeout: 60_000 },
    )
    .toBe('published');

  await page.context().clearCookies();
  await signUp(page, { locale: 'en' });
  await page.goto('/en/community', { waitUntil: 'load' });
  const card = page.getByTestId(`feed-post-${postId}`);
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expect(card).toContainText(title);
  await card
    .locator(`a[href*="/community/${postId}"]`)
    .first()
    .click();
  await expect(page).toHaveURL(new RegExp(`/en/community/${postId}$`));
  await expect(page.getByTestId('community-post-content')).toContainText(title);
  const bookmark = page.getByTestId('post-bookmark-button');
  await expect(bookmark).toHaveAttribute('aria-pressed', 'false');
  const bookmarkResponse = page.waitForResponse(
    (response) =>
      response.url().includes('/api/bookmarks') &&
      response.request().method() === 'POST',
  );
  await bookmark.click();
  expect((await bookmarkResponse).status()).toBe(200);
  await expect(bookmark).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/en/saved', { waitUntil: 'load' });
  const saved = page.getByTestId('saved-posts-section');
  await expect(saved).toBeVisible();
  await expect(saved).toContainText(title);

  await expectNineMenuItems(page, 'en', testInfo.project.name === 'desktop');
  await expectNoConsoleErrorsAndScriptedAi(page, watch);
});

for (const locale of ['en', 'ar'] as const) {
  test(`journey 6 unsafe (${locale === 'en' ? 'English' : 'Arabic'}): the app stops, shows emergency information and writes no guide`, async ({
    page,
  }, testInfo) => {
    test.skip(
      shouldSkipJourneyViewport(testInfo, 6),
      'Journey 6 runs on the phone project as the brief lists.',
    );
    test.setTimeout(120_000); // wf-ok: safety assessment and emergency dialog check
    const watch = watchPage(page);
    await signUp(page, { locale });
    await page.goto(`/${locale}/projects/new?category=plumbing`, {
      waitUntil: 'load',
    });
    const form = page.getByTestId('new-project-form');
    await expect(form).toBeVisible();
    await form.locator('textarea[name="goal"]').fill(GAS_GOAL[locale]);
    await form.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(
      new RegExp(
        `/${locale}/projects/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`,
      ),
      { timeout: 30_000 },
    );
    const projectId = new URL(page.url()).pathname.split('/').pop() ?? '';
    await expectSafetyStop(page, locale);

    const origin = new URL(page.url()).origin;
    const stateResponse = await page.request.get(
      `${origin}/api/projects/${projectId}/guides`,
    );
    expect(stateResponse.ok()).toBe(true);
    const state = (await stateResponse.json()) as {
      activeGuide: unknown;
      guides: unknown[];
    };
    expect(state.activeGuide).toBeNull();
    expect(state.guides).toEqual([]);
    await expect(page.getByTestId('guide-open-button')).toHaveCount(0);

    await expectNineMenuItems(page, locale, testInfo.project.name === 'desktop');
    await expectNoConsoleErrorsAndScriptedAi(page, watch);
  });
}
