import { expect, test, type Page } from '@playwright/test';
import { signUp } from './helpers';

type Locale = 'en' | 'ar';
type ExampleKey = 'car' | 'plumbing' | 'appliance' | 'electrical' | 'irrigation';
type GuideStepInfo = { key: string; title: string };

const EXAMPLE_KEYS: readonly ExampleKey[] = [
  'car',
  'plumbing',
  'appliance',
  'electrical',
  'irrigation',
];

const PROJECT_URL = (locale: Locale) =>
  new RegExp(
    `/${locale}/projects/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$`,
  );

function pendingStorageKey(projectId: string): string {
  return `sanad.workspace.pending.v1:${projectId}`;
}

async function waitForPendingToClear(page: Page, projectId: string) {
  await expect
    .poll(
      async () =>
        await page.evaluate(
          (key) => window.localStorage.getItem(key),
          pendingStorageKey(projectId),
        ),
      { timeout: 15_000 },
    )
    .toBeNull();
}

async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
}

/** Starts an example from the first-time home page and returns the project id. */
async function startExampleFromHome(
  page: Page,
  locale: Locale,
  key: ExampleKey,
): Promise<string> {
  const card = page.getByTestId('try-examples-home');
  await expect(card).toBeVisible({ timeout: 15_000 });
  const start = card.getByTestId(`example-start-${key}`);
  await expect(start).toBeEnabled();
  await start.click();
  await expect(page).toHaveURL(PROJECT_URL(locale), { timeout: 30_000 });
  const match = PROJECT_URL(locale).exec(new URL(page.url()).pathname);
  expect(match).not.toBeNull();
  return match?.[1] ?? '';
}

/** Runs identification and confirms the best answer, as a person would. */
async function confirmIdentificationIfAsked(page: Page, locale: Locale) {
  const section = page.getByTestId('identification-section');
  if ((await section.count()) === 0) return;
  await expect(section).toBeVisible();
  await section.getByTestId('identification-start-button').click();
  await expect(section.getByTestId('identification-best-candidate')).toBeVisible({
    timeout: 60_000,
  });
  const confirmButton = section.getByTestId('identification-confirm-button');
  const doubtConfirm = page.getByTestId('identification-doubt-confirm-button');
  const confidence = section.getByTestId('identification-confidence');
  const confirmedText = locale === 'ar' ? 'تم تأكيده' : 'Confirmed by you';
  // The scripted answer is only "likely", so the app asks once more before it
  // takes the confirmation. A click made before the page is ready is lost, so
  // each pass clicks whichever button is showing until the answer is confirmed.
  await expect(async () => {
    const text = (await confidence.textContent()) ?? '';
    if (!text.includes(confirmedText)) {
      if (await doubtConfirm.isVisible()) {
        await doubtConfirm.click();
      } else if ((await confirmButton.isVisible()) && (await confirmButton.isEnabled())) {
        await confirmButton.click();
      }
    }
    await expect(confidence).toContainText(confirmedText, { timeout: 3_000 });
  }).toPass({ timeout: 60_000, intervals: [1_000, 2_000, 3_000] });
}

/** Ticks every box of a high-risk safety checklist, one saved tick at a time. */
async function tickSafetyChecklist(page: Page, projectId: string) {
  const safety = page.locator('#project-safety');
  await expect(safety).toBeVisible({ timeout: 30_000 });
  const checklist = safety.getByTestId('safety-checklist');
  if ((await checklist.count()) === 0) return;
  const labels = checklist.locator('label');
  const count = await labels.count();
  for (let index = 0; index < count; index += 1) {
    const input = labels.nth(index).locator('input[type="checkbox"]');
    if ((await input.count()) > 0 && (await input.isChecked())) continue;
    const saved = page.waitForResponse(
      (response) =>
        response.url().includes(`/api/projects/${projectId}/risk`) &&
        response.request().method() === 'PATCH',
    );
    await labels.nth(index).click();
    expect((await saved).ok()).toBe(true);
  }
  await expect(safety.getByTestId('safety-confirmed')).toBeVisible({
    timeout: 15_000,
  });
  // KNOWN APP BUG (on main too, outside task 20): SafetyPanel saves each tick
  // but never refreshes the page, and GuideSection decides on the server
  // whether "Create guide" is allowed, so the button stays locked until the
  // page loads again. Remove this reload once SafetyPanel refreshes the page.
  await page.reload();
  await expect(page.locator('#project-safety').getByTestId('safety-confirmed')).toBeVisible({
    timeout: 30_000,
  });
}

async function createAndOpenGuide(
  page: Page,
  locale: Locale,
  projectId: string,
): Promise<GuideStepInfo[]> {
  const createButton = page.getByTestId('guide-create-button');
  await expect(createButton).toBeEnabled({ timeout: 30_000 });
  await createButton.click();
  const openButton = page.getByTestId('guide-open-button');
  await expect(openButton).toBeVisible({ timeout: 60_000 });
  await openButton.click();
  await expect(page).toHaveURL(
    new RegExp(`/${locale}/projects/${projectId}/guide$`),
  );
  const origin = new URL(page.url()).origin;
  const state = await page.request.get(`${origin}/api/projects/${projectId}/guides`);
  expect(state.ok()).toBe(true);
  const body = (await state.json()) as {
    activeGuide: { content: { steps: GuideStepInfo[] } } | null;
  };
  const steps = body.activeGuide?.content.steps ?? [];
  expect(steps.length).toBeGreaterThan(0);
  return steps.map((step) => ({ key: step.key, title: step.title }));
}

async function askLiveHelp(page: Page, locale: Locale) {
  const openButton = page.getByTestId('assistant-open-button');
  if (await openButton.isVisible()) {
    await openButton.click();
  }
  const panel = page.getByTestId('assistant-panel');
  await expect(panel).toBeVisible({ timeout: 15_000 });
  await panel
    .getByTestId('expert-message-input')
    .fill(locale === 'ar' ? 'ماذا أتحقق قبل أن أبدأ؟' : 'What should I check before I start?');
  await panel.getByTestId('expert-send-button').click();
  await expect(panel.getByTestId('assistant-message-assistant')).toHaveCount(1, {
    timeout: 60_000,
  });
  await expect(panel.getByTestId('assistant-decision-band').last()).toBeVisible({
    timeout: 60_000,
  });
  const closeButton = panel
    .getByRole('button', { name: locale === 'ar' ? 'إغلاق' : 'Close' })
    .first();
  if (await closeButton.isVisible()) {
    await closeButton.click();
  }
}

/** On a high-risk job the first step waits until every safety item and safety tool is ticked. */
async function tickHighRiskGate(page: Page, projectId: string) {
  const gate = page.getByTestId('high-safety-gate');
  if ((await gate.count()) === 0) return;
  const boxes = gate.locator(
    '[data-testid^="step-safety-check-"], [data-testid^="step-safety-tool-check-"]',
  );
  const count = await boxes.count();
  for (let index = 0; index < count; index += 1) {
    const box = boxes.nth(index);
    if (await box.isChecked()) continue;
    await box.locator('xpath=..').click();
    await expect.poll(async () => await box.isChecked()).toBe(true);
    await waitForPendingToClear(page, projectId);
  }
}

async function completeSteps(
  page: Page,
  locale: Locale,
  projectId: string,
  steps: readonly GuideStepInfo[],
) {
  for (let index = 0; index < steps.length; index += 1) {
    const step = steps[index]!;
    await page.goto(
      `/${locale}/projects/${projectId}/guide/step/${encodeURIComponent(step.key)}`,
    );
    await expect(page.getByTestId('step-page')).toBeVisible();
    await waitForPendingToClear(page, projectId);
    if (index === 0) {
      await tickHighRiskGate(page, projectId);
      await askLiveHelp(page, locale);
    }
    const doneCheckbox = page.getByTestId('done-when-checkbox');
    await doneCheckbox.locator('xpath=..').click();
    await expect.poll(async () => await doneCheckbox.isChecked()).toBe(true);
    await waitForPendingToClear(page, projectId);
    const nextButton = page.getByTestId('step-next-button');
    await expect(nextButton).toBeEnabled({ timeout: 15_000 });
    await nextButton.click();
    const next = steps[index + 1];
    await expect(page).toHaveURL(
      next
        ? new RegExp(
            `/${locale}/projects/${projectId}/guide/step/${encodeURIComponent(next.key)}$`,
          )
        : new RegExp(`/${locale}/projects/${projectId}/guide$`),
      { timeout: 15_000 },
    );
    await waitForPendingToClear(page, projectId);
  }
}

async function finishProject(page: Page, locale: Locale, projectId: string) {
  await expect(page.getByTestId('finish-panel')).toBeVisible({ timeout: 15_000 });
  const checklist = page.locator('[data-testid^="final-checklist-"]');
  const count = await checklist.count();
  for (let index = 0; index < count; index += 1) {
    const box = checklist.nth(index);
    if (!(await box.isChecked())) {
      await box.locator('xpath=..').click();
    }
  }
  const tests = page.locator('[data-testid^="final-test-"]');
  const testCount = await tests.count();
  for (let index = 0; index < testCount; index += 1) {
    await page.getByTestId(`final-test-${index}`).selectOption('passed');
  }
  const wrongSigns = page.getByTestId('wrong-signs-checked');
  if ((await wrongSigns.count()) > 0 && !(await wrongSigns.isChecked())) {
    await wrongSigns.locator('xpath=..').click();
    await expect(wrongSigns).toBeChecked();
  }
  await page.getByTestId('outcome-select').selectOption('solved');
  await page.getByTestId('rating-select').selectOption('5');
  await page
    .getByTestId('completion-notes')
    .fill(
      locale === 'ar'
        ? 'أنهيت العمل واختبرته ولا يوجد تسريب.'
        : 'Finished the job and tested it; everything works.',
    );
  await page.getByTestId('complete-project-button').click();
  await expect(page).toHaveURL(new RegExp(`/${locale}/projects/${projectId}$`), {
    timeout: 20_000,
  });
  await expect(page.getByTestId('saved-record')).toBeVisible({ timeout: 15_000 });
}

async function runJourney(
  page: Page,
  locale: Locale,
  key: ExampleKey,
): Promise<string> {
  await signUp(page, { locale });
  const projectId = await startExampleFromHome(page, locale, key);
  await confirmIdentificationIfAsked(page, locale);
  await tickSafetyChecklist(page, projectId);
  const steps = await createAndOpenGuide(page, locale, projectId);
  await completeSteps(page, locale, projectId, steps);
  await finishProject(page, locale, projectId);
  return projectId;
}

test.describe('complete journeys for the five examples', () => {
  for (const key of EXAMPLE_KEYS) {
    test(`English desktop: ${key} example from start to saved record with live help @workspace-desktop`, async ({
      page,
    }) => {
      test.setTimeout(240_000);
      const projectId = await runJourney(page, 'en', key);

      if (key === 'appliance') {
        // A second, similar problem shows the earlier repair from the person's records.
        const again =
          'Water stays in the drum of my front loader after the cycle ends; it will not pump out or spin.';
        await page.goto(`/en/projects/new?text=${encodeURIComponent(again)}`);
        const panel = page.getByTestId('similar-panel');
        await expect(panel).toBeVisible({ timeout: 30_000 });
        await expect(panel).toContainText('You repaired this before');
        await expect(page.getByTestId(`similar-start-${projectId}`)).toBeVisible();
      }
    });
  }

  test('Arabic desktop: plumbing example from start to saved record, with live help and the earlier repair shown again @workspace-desktop', async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const projectId = await runJourney(page, 'ar', 'plumbing');
    const again =
      'الماء يرشح من كوع PPR ملحوم على ماسورة التغذية أسفل مجلى المطبخ. كيف أصلح الوصلة التي تسرّب؟';
    await page.goto(`/ar/projects/new?text=${encodeURIComponent(again)}`);
    const panel = page.getByTestId('similar-panel');
    await expect(panel).toBeVisible({ timeout: 30_000 });
    await expect(panel).toContainText('أصلحتَ هذا من قبل');
    await expect(page.getByTestId(`similar-start-${projectId}`)).toBeVisible();
  });
});

for (const locale of ['en', 'ar'] as const) {
  test(`${locale === 'en' ? 'English' : 'Arabic'}: try an example from the home page and from a category page`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await signUp(page, { locale });
    const home = page.getByTestId('try-examples-home');
    await expect(home).toBeVisible({ timeout: 15_000 });
    for (const key of EXAMPLE_KEYS) {
      await expect(home.getByTestId(`example-card-${key}`)).toBeVisible();
    }
    await expect(page.locator('html')).toHaveAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
    await expectNoSidewaysScroll(page);

    await page.goto(`/${locale}/explore/plumbing`);
    const category = page.getByTestId('try-examples-category');
    await expect(category).toBeVisible({ timeout: 15_000 });
    await expect(category.getByTestId('example-card-plumbing')).toBeVisible();
    await expect(category.getByTestId('example-card-car')).toHaveCount(0);
    await expectNoSidewaysScroll(page);

    await category.getByTestId('example-start-plumbing').click();
    await expect(page).toHaveURL(PROJECT_URL(locale), { timeout: 30_000 });
    await expect(page.locator('h1').first()).toBeVisible();
    await expectNoSidewaysScroll(page);
  });
}
