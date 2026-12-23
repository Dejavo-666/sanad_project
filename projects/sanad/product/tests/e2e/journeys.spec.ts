import { expect, test, type Page } from '@playwright/test';
import { signUp } from './helpers';

type JourneyScenario = {
  key: 'car' | 'plumbing' | 'appliance' | 'electrical' | 'irrigation';
  category: 'automotive' | 'plumbing' | 'appliances' | 'electrical' | 'agriculture';
  kind: 'repair' | 'build';
  locale: 'en' | 'ar';
  goal: string;
  highRisk: boolean;
};

const ENGLISH_SCENARIOS: JourneyScenario[] = [
  {
    key: 'car',
    category: 'automotive',
    kind: 'repair',
    locale: 'en',
    goal:
      'The front brakes on my 2015 Toyota Corolla squeal when I brake, and the pad wear indicator is touching the disc. I want to replace the front brake pads myself at home. I have a hydraulic floor jack, a basic socket set and a level concrete driveway.',
    highRisk: true,
  },
  {
    key: 'appliance',
    category: 'appliances',
    kind: 'repair',
    locale: 'en',
    goal:
      'My Bosch Series 4 front-loading washing machine stops at the end of the wash with water still in the drum and does not drain or spin. The drain hose goes into a standpipe behind the machine. I want to find and fix the cause myself.',
    highRisk: false,
  },
  {
    key: 'electrical',
    category: 'electrical',
    kind: 'repair',
    locale: 'en',
    goal:
      'The front plate of a double wall socket in my living room is cracked and one plug falls out. The socket is on an isolated circuit of its own, and I know which breaker switches it off. I want to replace the wall socket with the same type myself.',
    highRisk: true,
  },
  {
    key: 'irrigation',
    category: 'agriculture',
    kind: 'build',
    locale: 'en',
    goal:
      'I want to install drip irrigation for a 5,000 m² olive field near Mafraq, Jordan. The field is about 100 m by 50 m and almost flat. Water comes from our own licensed well, and a submersible pump fills a storage tank at the field edge. The trees are young olives planted in rows.',
    highRisk: false,
  },
];

const ARABIC_SCENARIO: JourneyScenario = {
  key: 'plumbing',
  category: 'plumbing',
  kind: 'repair',
  locale: 'ar',
  goal:
    'وصلة على ماسورة المياه الباردة PPR قطر 20 مم تحت حوض المطبخ تنقّط ببطء. الوصلة كوع موصول بالصهر على بعد 30 سم تقريبًا تحت الحوض، ويوجد محبس خاص بالمطبخ. أريد إيقاف التسريب بنفسي.',
  highRisk: false,
};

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

async function tickAllByPrefix(page: Page, testIdPrefix: string) {
  const boxes = page.locator(`[data-testid^="${testIdPrefix}"]`);
  const count = await boxes.count();
  for (let index = 0; index < count; index += 1) {
    const box = boxes.nth(index);
    if ((await box.getAttribute('type')) !== 'checkbox') {
      continue;
    }
    if (!(await box.isChecked())) {
      await box.locator('xpath=..').click();
    }
  }
}

async function tickSafetyItems(page: Page, projectId: string) {
  const items = page.locator('[data-testid^="safety-item-"]');
  const count = await items.count();
  for (let index = 0; index < count; index += 1) {
    const item = items.nth(index);
    if ((await item.getAttribute('data-checked')) !== 'true') {
      const patchResponse = page.waitForResponse(
        (response) =>
          response.url().includes(`/api/projects/${projectId}/risk`) &&
          response.request().method() === 'PATCH',
      );
      await item.locator('label').click();
      const response = await patchResponse;
      expect(response.ok()).toBe(true);
      await expect(item).toHaveAttribute('data-checked', 'true', {
        timeout: 15_000,
      });
    }
  }
  return count;
}

async function setSafetyItem(
  page: Page,
  projectId: string,
  index: number,
  checked: boolean,
) {
  const item = page.locator('[data-testid^="safety-item-"]').nth(index);
  const patchResponse = page.waitForResponse(
    (response) =>
      response.url().includes(`/api/projects/${projectId}/risk`) &&
      response.request().method() === 'PATCH',
  );
  await item.locator('label').click();
  const response = await patchResponse;
  expect(response.ok()).toBe(true);
  await expect(item).toHaveAttribute('data-checked', String(checked), {
    timeout: 15_000,
  });
}

async function startFromExample(
  page: Page,
  scenario: JourneyScenario,
  useHome: boolean,
) {
  const prefix = `/${scenario.locale}`;
  if (useHome) {
    await page.goto(`${prefix}/home`);
    await expect(page.getByTestId('examples-panel')).toBeVisible();
  } else {
    await page.goto(`${prefix}/explore/${scenario.category}`);
    await expect(page.getByTestId('examples-panel')).toBeVisible();
    await expect(page.getByTestId('examples-not-recording')).toContainText(
      scenario.locale === 'ar' ? 'ليس تسجيلاً' : 'not a recording',
    );
  }
  const button = page.getByTestId(`try-example-${scenario.key}`);
  await expect(button).toBeVisible();
  await expect(button).toBeEnabled();
  await button.click();
  await expect(page).toHaveURL(
    /\/projects\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    { timeout: 30_000 },
  );
  const projectId = new URL(page.url()).pathname.split('/').pop() ?? '';
  await expect(page.getByTestId('project-badges')).toBeVisible();
  return projectId;
}

async function identifyAndConfirm(page: Page, locale: 'en' | 'ar') {
  const section = page.getByTestId('identification-section');
  await expect(section).toBeVisible();
  await section.getByTestId('identification-start-button').click();
  await expect(section.getByTestId('identification-result')).toBeVisible({
    timeout: 30_000,
  });
  // Let the page refresh that follows the identification job finish before
  // confirming, so its response cannot overwrite the confirmed project status.
  await expect(page.getByTestId('project-badges')).toContainText(
    locale === 'ar' ? 'جارٍ التعرّف' : 'Identifying',
    { timeout: 30_000 },
  );
  await section.getByTestId('identification-confirm-button').click();

  const doubtButton = page.getByTestId('identification-doubt-confirm-button');
  try {
    await doubtButton.waitFor({ state: 'visible', timeout: 5_000 });
    await doubtButton.click();
  } catch {
    // The scripted result was already certain; no doubt dialog was shown.
  }

  await expect(page.getByTestId('project-badges')).toContainText(
    locale === 'ar' ? 'جاهز' : 'Ready',
    { timeout: 30_000 },
  );
}

async function createGuideAndOpen(
  page: Page,
  projectId: string,
  scenario: JourneyScenario,
) {
  const createButton = page.getByTestId('guide-create-button');
  if (scenario.highRisk) {
    // The button is locked until every safety box is ticked, and unlocks
    // (or locks again) without reloading the page.
    await expect(createButton).toBeDisabled({ timeout: 30_000 });
    const count = await tickSafetyItems(page, projectId);
    expect(count).toBeGreaterThan(0);
    await expect(createButton).toBeEnabled({ timeout: 15_000 });
    await setSafetyItem(page, projectId, 0, false);
    await expect(createButton).toBeDisabled({ timeout: 15_000 });
    await setSafetyItem(page, projectId, 0, true);
  }
  await expect(createButton).toBeVisible({ timeout: 30_000 });
  await expect(createButton).toBeEnabled({ timeout: 30_000 });
  await createButton.click();
  const openButton = page.getByTestId('guide-open-button');
  await expect(openButton).toBeVisible({ timeout: 60_000 });
  await openButton.click();
  await expect(page).toHaveURL(
    new RegExp(`/${scenario.locale}/projects/${projectId}/guide$`),
  );
  await expect(page.getByTestId('guide-page')).toBeVisible();

  await tickAllByPrefix(page, 'tool-check-');
  await tickAllByPrefix(page, 'material-check-');
  await waitForPendingToClear(page, projectId);

  const origin = new URL(page.url()).origin;
  const stateResponse = await page.request.get(
    `${origin}/api/projects/${projectId}/guides`,
  );
  expect(stateResponse.ok()).toBe(true);
  const state = (await stateResponse.json()) as {
    activeGuide: { id: string; content: { steps: Array<{ key: string }> } } | null;
  };
  expect(state.activeGuide).not.toBeNull();
  return {
    guideId: state.activeGuide?.id ?? '',
    steps: (state.activeGuide?.content.steps ?? []).map((step) => step.key),
  };
}

async function liveHelpOnStep(page: Page, firstStepKey: string, locale: 'en' | 'ar') {
  const openButton = page.getByTestId('assistant-open-button');
  if (await openButton.isVisible()) {
    await openButton.click();
  }
  const panel = page.getByTestId('assistant-panel');
  await expect(panel).toBeVisible({ timeout: 15_000 });
  const input = panel.getByTestId('expert-message-input');
  const sendButton = panel.getByTestId('expert-send-button');
  await expect(input).toBeVisible();
  await expect(input).toBeEnabled({ timeout: 15_000 });
  const before = await panel.getByTestId('assistant-message-assistant').count();
  await input.fill(
    locale === 'ar'
      ? `ماذا أتحقق قبل البدء بالخطوة ${firstStepKey}؟`
      : `What should I check before starting step ${firstStepKey}?`,
  );
  await expect(sendButton).toBeEnabled({ timeout: 15_000 });
  await sendButton.click();
  await expect(panel.getByTestId('assistant-message-assistant')).toHaveCount(
    before + 1,
    { timeout: 60_000 },
  );
  await expect(panel.getByTestId('assistant-decision-band').last()).toBeVisible();

  const closeButton = panel
    .getByRole('button', { name: locale === 'ar' ? 'إغلاق' : 'Close' })
    .first();
  if (await closeButton.isVisible()) {
    await closeButton.click();
  }
}

async function completeGuideSteps(
  page: Page,
  projectId: string,
  scenario: JourneyScenario,
  stepKeys: string[],
) {
  await page.goto(
    `/${scenario.locale}/projects/${projectId}/guide/step/${encodeURIComponent(stepKeys[0] ?? '')}`,
  );
  await expect(page.getByTestId('step-page')).toBeVisible({ timeout: 30_000 });
  await waitForPendingToClear(page, projectId);

  if (scenario.highRisk) {
    const stepSafety = page.locator('[data-testid^="step-safety-check-"]');
    const safetyCount = await stepSafety.count();
    for (let index = 0; index < safetyCount; index += 1) {
      const box = stepSafety.nth(index);
      if (!(await box.isChecked())) {
        await box.locator('xpath=..').click();
      }
    }
    if (safetyCount > 0) {
      await waitForPendingToClear(page, projectId);
    }
  }

  await liveHelpOnStep(page, stepKeys[0] ?? '', scenario.locale);

  for (let index = 0; index < stepKeys.length; index += 1) {
    const key = stepKeys[index] ?? '';
    if (index > 0) {
      await expect(page.getByTestId('step-page')).toHaveAttribute(
        'data-step-key',
        key,
        { timeout: 15_000 },
      );
      await waitForPendingToClear(page, projectId);
    }
    const doneCheckbox = page.getByTestId('done-when-checkbox');
    await expect(doneCheckbox).toBeVisible();
    if (!(await doneCheckbox.isChecked())) {
      await doneCheckbox.locator('xpath=..').click();
      await expect.poll(async () => await doneCheckbox.isChecked()).toBe(true);
    }
    await waitForPendingToClear(page, projectId);
    const nextButton = page.getByTestId('step-next-button');
    await expect(nextButton).toBeEnabled({ timeout: 15_000 });
    await nextButton.click();
    if (index === stepKeys.length - 1) {
      await expect(page).toHaveURL(
        new RegExp(`/${scenario.locale}/projects/${projectId}/guide$`),
        { timeout: 15_000 },
      );
    } else {
      await expect(page).toHaveURL(
        new RegExp(
          `/${scenario.locale}/projects/${projectId}/guide/step/${encodeURIComponent(stepKeys[index + 1] ?? '')}$`,
        ),
        { timeout: 15_000 },
      );
    }
    await waitForPendingToClear(page, projectId);
  }
}

async function completeAndSaveRecord(
  page: Page,
  projectId: string,
  scenario: JourneyScenario,
) {
  const finishPanel = page.getByTestId('finish-panel');
  await expect(finishPanel).toBeVisible({ timeout: 15_000 });

  const checklistBoxes = page.locator('[data-testid^="final-checklist-"]');
  const checklistCount = await checklistBoxes.count();
  for (let index = 0; index < checklistCount; index += 1) {
    const box = checklistBoxes.nth(index);
    if (!(await box.isChecked())) {
      await box.locator('xpath=..').click();
    }
  }
  const testSelects = page.locator('[data-testid^="final-test-"]');
  const testCount = await testSelects.count();
  for (let index = 0; index < testCount; index += 1) {
    await testSelects.nth(index).selectOption('passed');
  }
  const wrongSigns = page.getByTestId('wrong-signs-checked');
  if ((await wrongSigns.count()) > 0 && !(await wrongSigns.isChecked())) {
    await wrongSigns.locator('xpath=..').click();
  }

  await page.getByTestId('outcome-select').selectOption('solved');
  await page.getByTestId('rating-select').selectOption('5');
  await page
    .getByTestId('completion-notes')
    .fill(
      scenario.locale === 'ar'
        ? 'أكملت المثال وفحصت النتيجة.'
        : 'Completed the example journey and checked the result.',
    );
  await page.getByTestId('complete-project-button').click();
  await expect(page).toHaveURL(
    new RegExp(`/${scenario.locale}/projects/${projectId}$`),
    { timeout: 30_000 },
  );
  await expect(page.getByTestId('saved-record')).toBeVisible({
    timeout: 15_000,
  });
}

async function expectRepairedBefore(
  page: Page,
  scenario: JourneyScenario,
) {
  const origin = new URL(page.url()).origin;
  const response = await page.request.post(`${origin}/api/projects`, {
    data: {
      goal: scenario.goal,
      kind: scenario.kind,
      categorySlug: scenario.category,
    },
    headers: { origin },
  });
  expect(response.status()).toBe(201);
  const created = (await response.json()) as { project: { id: string } };
  await page.goto(`/${scenario.locale}/projects/${created.project.id}`);
  const panel = page.getByTestId('similar-panel');
  await expect(panel).toBeVisible({ timeout: 30_000 });
  await expect(panel).toContainText(
    scenario.locale === 'ar' ? 'أصلحتَ هذا من قبل' : 'You repaired this before',
    { timeout: 30_000 },
  );
}

async function runJourney(
  page: Page,
  scenario: JourneyScenario,
  useHome: boolean,
) {
  const projectId = await startFromExample(page, scenario, useHome);
  await identifyAndConfirm(page, scenario.locale);
  const guide = await createGuideAndOpen(page, projectId, scenario);
  expect(guide.steps.length).toBeGreaterThan(0);
  await completeGuideSteps(page, projectId, scenario, guide.steps);
  await completeAndSaveRecord(page, projectId, scenario);
  await expectRepairedBefore(page, scenario);
}

test('with scripted AI: complete all five example journeys, live help and repaired-before, with plumbing in Arabic', async ({
  page,
}) => {
  test.setTimeout(600_000);

  for (let index = 0; index < ENGLISH_SCENARIOS.length; index += 1) {
    const scenario = ENGLISH_SCENARIOS[index]!;
    if (index > 0) {
      await page.context().clearCookies();
    }
    await signUp(page, { locale: 'en' });
    await runJourney(page, scenario, index === 0);
  }

  await page.context().clearCookies();
  await signUp(page, { locale: 'ar' });
  await runJourney(page, ARABIC_SCENARIO, true);
});
