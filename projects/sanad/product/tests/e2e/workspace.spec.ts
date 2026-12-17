import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { signUp } from './helpers';

type WorkspaceTexts = {
  locale: 'en' | 'ar';
  goal: string;
};

const EN_TEXTS: WorkspaceTexts = {
  locale: 'en',
  goal: 'Replace the leaking kitchen tap cartridge under the sink.',
};

const AR_TEXTS: WorkspaceTexts = {
  locale: 'ar',
  goal: 'استبدال خرطوشة حنفية المطبخ التي تسرّب الماء تحت الحوض.',
};

type GuideStepInfo = { key: string; title: string };

type ReadyGuide = {
  projectId: string;
  guideId: string;
  steps: GuideStepInfo[];
};

function pendingStorageKey(projectId: string): string {
  return `sanad.workspace.pending.v1:${projectId}`;
}

async function expectAccessibleAndNoOverflow(page: Page) {
  await expect(page).toHaveTitle(/\S/);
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

async function createReadyGuide(
  page: Page,
  texts: WorkspaceTexts,
): Promise<ReadyGuide> {
  const { locale } = texts;
  await signUp(page, { locale });
  const origin = new URL(page.url()).origin;

  const createResponse = await page.request.post(`${origin}/api/projects`, {
    data: {
      goal: texts.goal,
      kind: 'build',
      categorySlug: 'plumbing',
    },
    headers: { origin },
  });
  expect(createResponse.status()).toBe(201);
  const created = (await createResponse.json()) as {
    project: { id: string };
  };
  const projectId = created.project.id;

  await page.goto(`/${locale}/projects/${projectId}`);
  const createButton = page.getByTestId('guide-create-button');
  await expect(createButton).toBeVisible({ timeout: 30_000 });
  await expect(createButton).toBeEnabled({ timeout: 30_000 });
  await createButton.click();

  const openButton = page.getByTestId('guide-open-button');
  await expect(openButton).toBeVisible({ timeout: 60_000 });
  await openButton.click();
  await expect(page).toHaveURL(
    new RegExp(`/${locale}/projects/${projectId}/guide$`),
  );
  await expect(page.getByTestId('guide-page')).toBeVisible();

  const stateResponse = await page.request.get(
    `${origin}/api/projects/${projectId}/guides`,
  );
  expect(stateResponse.ok()).toBe(true);
  const state = (await stateResponse.json()) as {
    activeGuide: { id: string; content: { steps: GuideStepInfo[] } } | null;
  };
  expect(state.activeGuide).not.toBeNull();

  return {
    projectId,
    guideId: state.activeGuide?.id ?? '',
    steps: (state.activeGuide?.content.steps ?? []).map((step) => ({
      key: step.key,
      title: step.title,
    })),
  };
}

async function tickAllCheckboxes(page: Page, testIdPrefix: string) {
  const checks = page.locator(`[data-testid^="${testIdPrefix}"]`);
  const count = await checks.count();
  for (let index = 0; index < count; index += 1) {
    const checkbox = checks.nth(index);
    if (await checkbox.isChecked()) {
      continue;
    }
    await checkbox.locator('xpath=..').click();
  }
  return count;
}

async function completeStepAndAdvance(
  page: Page,
  projectId: string,
  isLast: boolean,
  locale: 'en' | 'ar',
  nextStepKey: string | null,
) {
  const doneCheckbox = page.getByTestId('done-when-checkbox');
  await expect(doneCheckbox).toBeVisible();
  await doneCheckbox.locator('xpath=..').click();
  await expect.poll(async () => await doneCheckbox.isChecked()).toBe(true);
  await waitForPendingToClear(page, projectId);

  const nextButton = page.getByTestId('step-next-button');
  await expect(nextButton).toBeEnabled({ timeout: 15_000 });
  await nextButton.click();

  if (isLast) {
    await expect(page).toHaveURL(new RegExp(`/${locale}/projects/${projectId}/guide$`), {
      timeout: 15_000,
    });
  } else {
    await expect(page).toHaveURL(
      new RegExp(
        `/${locale}/projects/${projectId}/guide/step/${encodeURIComponent(nextStepKey ?? '')}$`,
      ),
      { timeout: 15_000 },
    );
  }
  await waitForPendingToClear(page, projectId);
}

test('Arabic phone: complete a project from the first tool to the last step', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'phone',
    'The Arabic phone flow runs at phone size only.',
  );
  const ready = await createReadyGuide(page, AR_TEXTS);
  await expectAccessibleAndNoOverflow(page);

  await tickAllCheckboxes(page, 'tool-check-');
  await tickAllCheckboxes(page, 'material-check-');
  await waitForPendingToClear(page, ready.projectId);

  const firstStep = ready.steps[0]!;
  await page.getByTestId(`step-link-${firstStep.key}`).click();
  await expect(page).toHaveURL(
    new RegExp(`/${AR_TEXTS.locale}/projects/${ready.projectId}/guide/step/`),
  );
  await expectAccessibleAndNoOverflow(page);

  for (let index = 0; index < ready.steps.length; index += 1) {
    const currentStep = ready.steps[index]!;
    await expect(page.getByTestId('step-page')).toHaveAttribute(
      'data-step-key',
      currentStep.key,
    );
    await completeStepAndAdvance(
      page,
      ready.projectId,
      index === ready.steps.length - 1,
      AR_TEXTS.locale,
      ready.steps[index + 1]?.key ?? null,
    );
  }
  await expect(page.getByTestId('guide-page')).toBeVisible();
});

test('English desktop: complete a project from the first tool to the last step', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'desktop',
    'The English computer flow runs at desktop size only.',
  );
  const ready = await createReadyGuide(page, EN_TEXTS);
  await expectAccessibleAndNoOverflow(page);

  await tickAllCheckboxes(page, 'tool-check-');
  await tickAllCheckboxes(page, 'material-check-');
  await waitForPendingToClear(page, ready.projectId);

  const firstStep = ready.steps[0]!;
  await page.getByTestId(`step-link-${firstStep.key}`).click();
  await expect(page).toHaveURL(
    new RegExp(`/${EN_TEXTS.locale}/projects/${ready.projectId}/guide/step/`),
  );
  await expectAccessibleAndNoOverflow(page);

  for (let index = 0; index < ready.steps.length; index += 1) {
    const currentStep = ready.steps[index]!;
    await expect(page.getByTestId('step-page')).toHaveAttribute(
      'data-step-key',
      currentStep.key,
    );
    await completeStepAndAdvance(
      page,
      ready.projectId,
      index === ready.steps.length - 1,
      EN_TEXTS.locale,
      ready.steps[index + 1]?.key ?? null,
    );
  }
  await expect(page.getByTestId('guide-page')).toBeVisible();
});

test('English desktop: lose the connection during a step and recover', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'desktop',
    'The offline recovery flow runs at desktop size only.',
  );
  const ready = await createReadyGuide(page, EN_TEXTS);
  const firstStep = ready.steps[0]!;
  await page.getByTestId(`step-link-${firstStep.key}`).click();
  await expect(page).toHaveURL(
    new RegExp(`/${EN_TEXTS.locale}/projects/${ready.projectId}/guide/step/`),
  );
  await waitForPendingToClear(page, ready.projectId);

  const doneCheckbox = page.getByTestId('done-when-checkbox');
  await doneCheckbox.locator('xpath=..').click();
  await waitForPendingToClear(page, ready.projectId);

  await page.context().setOffline(true);
  await page.getByTestId('step-next-button').click();

  await expect(page.getByTestId('pending-save-indicator')).toBeVisible({
    timeout: 10_000,
  });
  const stored = await page.evaluate(
    (key) => window.localStorage.getItem(key),
    pendingStorageKey(ready.projectId),
  );
  expect(stored).toContain('"status":"done"');
  expect(stored).toContain(firstStep.key);

  await page.context().setOffline(false);
  const secondStep = ready.steps[1]!;
  await expect(page).toHaveURL(
    new RegExp(
      `/${EN_TEXTS.locale}/projects/${ready.projectId}/guide/step/${encodeURIComponent(secondStep.key)}$`,
    ),
    { timeout: 20_000 },
  );
  await waitForPendingToClear(page, ready.projectId);
});

test('English desktop: print view has every step, tools and sources', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'desktop',
    'The print view flow runs at desktop size only.',
  );
  const ready = await createReadyGuide(page, EN_TEXTS);
  await page.getByTestId('guide-print-view-link').click();
  await expect(page).toHaveURL(
    new RegExp(`/${EN_TEXTS.locale}/projects/${ready.projectId}/guide/print$`),
  );
  await expect(page.getByTestId('print-view')).toBeVisible();
  await expect(page.getByTestId('print-step')).toHaveCount(ready.steps.length);
  for (const step of ready.steps) {
    await expect(page.getByTestId('print-view')).toContainText(step.title);
  }
  expect(await page.getByTestId('print-tool').count()).toBeGreaterThan(0);
  await expect(page.getByTestId('print-view')).toContainText('Sources');
  await expect(page.getByTestId('print-view')).toContainText('Tools');
});

test('English desktop: a step can be finished with the keyboard alone', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'desktop',
    'The keyboard flow runs at desktop size only.',
  );
  const ready = await createReadyGuide(page, EN_TEXTS);
  const firstStep = ready.steps[0]!;
  const secondStep = ready.steps[1]!;
  await page.goto(
    `/${EN_TEXTS.locale}/projects/${ready.projectId}/guide/step/${encodeURIComponent(firstStep.key)}`,
  );
  await expect(page.getByTestId('step-page')).toBeVisible();
  await waitForPendingToClear(page, ready.projectId);

  let focusedTestId = '';
  for (let index = 0; index < 60; index += 1) {
    await page.keyboard.press('Tab');
    focusedTestId = await page.evaluate(
      () =>
        (document.activeElement as HTMLElement | null)?.getAttribute(
          'data-testid',
        ) ?? '',
    );
    if (focusedTestId === 'done-when-checkbox') {
      break;
    }
  }
  expect(focusedTestId).toBe('done-when-checkbox');
  await page.keyboard.press('Space');
  await waitForPendingToClear(page, ready.projectId);

  focusedTestId = '';
  for (let index = 0; index < 80; index += 1) {
    await page.keyboard.press('Tab');
    focusedTestId = await page.evaluate(
      () =>
        (document.activeElement as HTMLElement | null)?.getAttribute(
          'data-testid',
        ) ?? '',
    );
    if (focusedTestId === 'step-next-button') {
      break;
    }
  }
  expect(focusedTestId).toBe('step-next-button');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(
    new RegExp(
      `/${EN_TEXTS.locale}/projects/${ready.projectId}/guide/step/${encodeURIComponent(secondStep.key)}$`,
    ),
    { timeout: 15_000 },
  );
});
