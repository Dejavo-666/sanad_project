import crypto from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { signUp } from './helpers';

type GuideStepInfo = { key: string; title: string };

type ReadyGuide = {
  projectId: string;
  guideId: string;
  steps: GuideStepInfo[];
};

const EN_TEXTS = {
  locale: 'en' as const,
  goal: 'Replace the leaking kitchen tap cartridge under the sink so the tap stops dripping.',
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

async function createReadyGuide(page: Page): Promise<ReadyGuide> {
  const { locale } = EN_TEXTS;
  await signUp(page, { locale });
  const origin = new URL(page.url()).origin;
  const createResponse = await page.request.post(`${origin}/api/projects`, {
    data: {
      goal: EN_TEXTS.goal,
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

async function finishStep(
  page: Page,
  projectId: string,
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
  if (nextStepKey) {
    await expect(page).toHaveURL(
      new RegExp(
        `/en/projects/${projectId}/guide/step/${encodeURIComponent(nextStepKey)}$`,
      ),
      { timeout: 15_000 },
    );
  } else {
    await expect(page).toHaveURL(
      new RegExp(`/en/projects/${projectId}/guide$`),
      { timeout: 15_000 },
    );
  }
  await waitForPendingToClear(page, projectId);
}

test('English guide: switch to Arabic at step 4, finish, keep progress, switch back', async ({
  page,
}) => {
  const ready = await createReadyGuide(page);
  await expectAccessibleAndNoOverflow(page);

  const toolCount = await tickAllCheckboxes(page, 'tool-check-');
  await tickAllCheckboxes(page, 'material-check-');
  expect(toolCount).toBeGreaterThan(0);
  await waitForPendingToClear(page, ready.projectId);

  const firstStep = ready.steps[0]!;
  await page.getByTestId(`step-link-${firstStep.key}`).click();
  await expect(page.getByTestId('step-page')).toHaveAttribute(
    'data-step-key',
    firstStep.key,
  );
  await waitForPendingToClear(page, ready.projectId);

  for (let index = 0; index < 3; index += 1) {
    const current = ready.steps[index]!;
    await expect(page.getByTestId('step-page')).toHaveAttribute(
      'data-step-key',
      current.key,
    );
    await finishStep(page, ready.projectId, ready.steps[index + 1]?.key ?? null);
  }

  const fourth = ready.steps[3]!;
  expect(fourth.key).toBe('test_tap');
  await expect(page.getByTestId('step-page')).toHaveAttribute(
    'data-step-key',
    'test_tap',
  );
  await waitForPendingToClear(page, ready.projectId);

  await page.getByTestId('guide-language-switch').click();
  await expect(page.getByTestId('step-page')).toContainText(
    'إعادة الماء وفحص التسريب',
    { timeout: 30_000 },
  );
  await expect(page).toHaveURL(
    new RegExp(`/en/projects/${ready.projectId}/guide/step/test_tap$`),
  );

  await finishStep(page, ready.projectId, null);
  await expect(page.getByTestId('guide-page')).toBeVisible();

  for (const step of ready.steps) {
    await expect(page.getByTestId(`step-link-${step.key}`)).toHaveAttribute(
      'data-step-status',
      'done',
    );
  }
  await expect(page.getByTestId('guide-page')).toContainText(
    'إعادة الماء وفحص التسريب',
  );

  await page.getByTestId('guide-language-switch').click();
  await expect(page.getByTestId('guide-page')).toContainText(
    'Restore the water and check for leaks',
    { timeout: 30_000 },
  );
  for (const step of ready.steps) {
    await expect(page.getByTestId(`step-link-${step.key}`)).toHaveAttribute(
      'data-step-status',
      'done',
    );
  }
  await expect(
    page.getByTestId('tool-check-adjustable_spanner'),
  ).toBeChecked();
});

test('Arabic region page: unknown country, Jordan facts, adding a shop, privacy, accessibility', async ({
  page,
  browser,
}) => {
  const user = await signUp(page, { locale: 'ar' });
  const origin = new URL(page.url()).origin;
  const cleared = await page.request.patch(`${origin}/api/profile`, {
    data: { country: null },
    headers: { origin },
  });
  expect(cleared.ok()).toBe(true);

  await page.goto('/ar/region');
  await expect(page.getByTestId('region-page')).toBeVisible();
  const noProfile = page.getByTestId('region-no-profile');
  await expect(noProfile).toBeVisible();
  await expect(noProfile).toContainText('ليس لدينا ملف دولة موثّق');

  const updated = await page.request.patch(`${origin}/api/profile`, {
    data: { country: 'JO', city: 'عمّان', currency: 'JOD', units: 'metric' },
    headers: { origin },
  });
  expect(updated.ok()).toBe(true);
  await page.goto('/ar/region');
  const regionPage = page.getByTestId('region-page');
  await expect(regionPage).toBeVisible();
  await expect(regionPage).toContainText('230');
  await expect(
    regionPage.locator(
      'a[href="https://www.worldstandards.eu/electricity/plug-voltage-by-country/jordan/"]',
    ),
  ).toBeVisible();
  await expect(regionPage).toContainText('انظر إلى المقبس الفعلي');
  await expect(regionPage).toContainText('911');

  const suffix = crypto.randomUUID().slice(0, 8);
  const shopName = `محل الأدوات ${suffix}`;
  await page.getByTestId('supplier-name').fill(shopName);
  await page.getByTestId('supplier-categories').fill('حنفيات وقطع صحية');
  await page
    .getByTestId('supplier-url')
    .fill(`https://example.com/shops/${suffix}`);
  await page.getByTestId('supplier-phone').fill('+962 6 123 4567');
  await page.getByTestId('supplier-submit').click();
  await expect(page.getByTestId('suppliers-list')).toContainText(shopName);
  await expect(page.getByTestId('suppliers-list')).toContainText(
    'بانتظار الموافقة',
  );
  await expectAccessibleAndNoOverflow(page);

  const secondContext = await browser.newContext({ baseURL: origin });
  const secondPage = await secondContext.newPage();
  try {
    const secondUser = await signUp(secondPage, { locale: 'ar' });
    expect(secondUser.email).not.toBe(user.email);
    // The second person lives in the same country and city, so the shop list for
    // Amman is shown to them; the first person's shop still waits for approval and
    // must not be in it.
    const secondUpdated = await secondPage.request.patch(
      `${origin}/api/profile`,
      {
        data: { country: 'JO', city: 'عمّان', currency: 'JOD', units: 'metric' },
        headers: { origin },
      },
    );
    expect(secondUpdated.ok()).toBe(true);
    await secondPage.goto('/ar/region');
    await expect(secondPage.getByTestId('region-page')).toBeVisible();
    const secondList = secondPage.getByTestId('suppliers-list-section');
    await expect(secondList).toBeVisible();
    await expect(secondList).not.toContainText(shopName);
  } finally {
    await secondContext.close();
  }
});
