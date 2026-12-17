import { expect, test, type Page } from '@playwright/test';
import { signUp } from './helpers';

type GuideStepInfo = { key: string; title: string };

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

async function createReadyGuide(
  page: Page,
  goal: string,
): Promise<{ projectId: string; guideId: string; steps: GuideStepInfo[] }> {
  await signUp(page, { locale: 'en' });
  const origin = new URL(page.url()).origin;
  const createResponse = await page.request.post(`${origin}/api/projects`, {
    data: {
      goal,
      kind: 'build',
      categorySlug: 'appliances',
    },
    headers: { origin },
  });
  expect(createResponse.status()).toBe(201);
  const created = (await createResponse.json()) as {
    project: { id: string };
  };
  const projectId = created.project.id;

  await page.goto(`/en/projects/${projectId}`);
  const createButton = page.getByTestId('guide-create-button');
  await expect(createButton).toBeVisible({ timeout: 30_000 });
  await expect(createButton).toBeEnabled({ timeout: 30_000 });
  await createButton.click();
  const openButton = page.getByTestId('guide-open-button');
  await expect(openButton).toBeVisible({ timeout: 60_000 });
  await openButton.click();
  await expect(page).toHaveURL(
    new RegExp(`/en/projects/${projectId}/guide$`),
  );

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

async function completeGuideSteps(
  page: Page,
  projectId: string,
  steps: readonly GuideStepInfo[],
) {
  for (let index = 0; index < steps.length; index += 1) {
    const step = steps[index]!;
    await page.goto(
      `/en/projects/${projectId}/guide/step/${encodeURIComponent(step.key)}`,
    );
    await expect(page.getByTestId('step-page')).toBeVisible();
    await waitForPendingToClear(page, projectId);
    const doneCheckbox = page.getByTestId('done-when-checkbox');
    await doneCheckbox.locator('xpath=..').click();
    await expect.poll(async () => await doneCheckbox.isChecked()).toBe(true);
    await waitForPendingToClear(page, projectId);
    const nextButton = page.getByTestId('step-next-button');
    await expect(nextButton).toBeEnabled({ timeout: 15_000 });
    await nextButton.click();
    if (index === steps.length - 1) {
      await expect(page).toHaveURL(
        new RegExp(`/en/projects/${projectId}/guide$`),
        { timeout: 15_000 },
      );
    } else {
      await expect(page).toHaveURL(
        new RegExp(
          `/en/projects/${projectId}/guide/step/${encodeURIComponent(steps[index + 1]!.key)}$`,
        ),
        { timeout: 15_000 },
      );
    }
    await waitForPendingToClear(page, projectId);
  }
}

test('English desktop: finish a project, see the earlier repair on a new project, and start from it @workspace-desktop', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const firstGoal =
    'Clean a blocked washing machine drain filter so the machine drains properly again.';
  const ready = await createReadyGuide(page, firstGoal);
  await completeGuideSteps(page, ready.projectId, ready.steps);

  await expect(page.getByTestId('finish-panel')).toBeVisible({
    timeout: 15_000,
  });
  const checklistChecks = page.locator('[data-testid^="final-checklist-"]');
  const checklistCount = await checklistChecks.count();
  for (let index = 0; index < checklistCount; index += 1) {
    const checkbox = checklistChecks.nth(index);
    if (!(await checkbox.isChecked())) {
      await checkbox.locator('xpath=..').click();
    }
  }
  await page.getByTestId('final-test-0').selectOption('passed');
  await page.getByTestId('outcome-select').selectOption('solved');
  await page.getByTestId('rating-select').selectOption('5');
  await page
    .getByTestId('completion-notes')
    .fill('Cleaned the filter and ran a rinse cycle with no leaks.');
  await page.getByTestId('complete-project-button').click();
  await expect(page).toHaveURL(
    new RegExp(`/en/projects/${ready.projectId}$`),
    { timeout: 20_000 },
  );
  await expect(page.getByTestId('saved-record')).toBeVisible({
    timeout: 15_000,
  });

  const secondGoal =
    'The washing machine will not empty water and water stays inside the drum.';
  await page.goto(`/en/projects/new?text=${encodeURIComponent(secondGoal)}`);
  const panel = page.getByTestId('similar-panel');
  await expect(panel).toBeVisible({ timeout: 30_000 });
  await expect(panel).toContainText('From your own records');
  await expect(panel).toContainText('You repaired this before');
  await expect(panel).toContainText('What solved it');

  const startButton = page.getByTestId(`similar-start-${ready.projectId}`);
  await expect(startButton).toBeVisible();
  await startButton.click();
  await expect(page).toHaveURL(
    /\/en\/projects\/[0-9a-f-]{36}$/,
    { timeout: 20_000 },
  );
  expect(page.url()).not.toContain(`/projects/${ready.projectId}`);
  await expect(page.getByTestId('guide-summary')).toBeVisible({
    timeout: 15_000,
  });
});
