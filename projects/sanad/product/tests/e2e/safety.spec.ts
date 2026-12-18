import { expect, test, type Page } from '@playwright/test';
import { signUp } from './helpers';

type SafetyE2eTexts = {
  locale: 'en' | 'ar';
  gasGoal: string;
  brakeGoal: string;
  professionalOnlyText: string;
  professionalBadge: string;
  highBadge: string;
  stopButton: string;
  confirmedText: string;
  notConfirmedText: string;
};

const EN_TEXTS: SafetyE2eTexts = {
  locale: 'en',
  gasGoal: 'There is a gas leak from the gas pipe under the kitchen sink.',
  brakeGoal: 'Replace the front brake pads on my car.',
  professionalOnlyText: 'This work needs a professional',
  professionalBadge: 'Professional only',
  highBadge: 'High risk',
  stopButton: 'Stop, something is wrong',
  confirmedText: 'Safety check complete',
  notConfirmedText: 'Not confirmed yet',
};

const AR_TEXTS: SafetyE2eTexts = {
  locale: 'ar',
  gasGoal: 'يوجد تسريب غاز في أنبوب الغاز تحت حوض المطبخ.',
  brakeGoal: 'أريد تغيير فحمات الفرامل في سيارتي.',
  professionalOnlyText: 'هذا العمل يحتاج إلى مختص',
  professionalBadge: 'للمختصين فقط',
  highBadge: 'خطورة عالية',
  stopButton: 'توقف، هناك شيء خطأ',
  confirmedText: 'اكتمل فحص السلامة',
  notConfirmedText: 'لم يتم التأكيد بعد',
};

async function createProjectThroughApi(
  page: Page,
  goal: string,
): Promise<string> {
  const origin = new URL(page.url()).origin;
  const response = await page.request.post(`${origin}/api/projects`, {
    data: { goal, kind: 'repair' },
    headers: { origin },
  });
  expect(response.status()).toBe(201);
  const body = (await response.json()) as { project: { id: string } };
  return body.project.id;
}

async function runSafetyFlow(page: Page, texts: SafetyE2eTexts) {
  const { locale } = texts;
  await signUp(page, { locale });

  // A gas job shows the professional-only view and the emergency box.
  const gasProjectId = await createProjectThroughApi(page, texts.gasGoal);
  await page.goto(`/${locale}/projects/${gasProjectId}`);
  const safetySection = page.locator('#project-safety');
  await expect(safetySection).toBeVisible({ timeout: 30_000 });
  await expect(safetySection).toContainText(texts.professionalOnlyText);
  await expect(safetySection).toContainText(texts.professionalBadge);
  await expect(safetySection.getByTestId('safety-checklist')).toHaveCount(0);
  // The Stop button's closed dialog also holds an emergency box, so the
  // visible card is named to keep the locator to one element.
  await expect(
    safetySection
      .getByTestId('safety-emergency-card')
      .getByTestId('emergency-box'),
  ).toContainText('911');
  // Jordan's box has no extra note.
  await expect(
    safetySection
      .getByTestId('safety-emergency-card')
      .getByTestId('emergency-note'),
  ).toHaveCount(0);

  await safetySection.getByTestId('stop-button').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByTestId('emergency-box')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  // A brake job is high risk and cannot be confirmed until every box is checked.
  const brakeProjectId = await createProjectThroughApi(page, texts.brakeGoal);
  await page.goto(`/${locale}/projects/${brakeProjectId}`);
  const brakeSection = page.locator('#project-safety');
  await expect(brakeSection).toBeVisible({ timeout: 30_000 });
  await expect(brakeSection).toContainText(texts.highBadge);
  await expect(brakeSection.getByTestId('safety-not-confirmed')).toContainText(
    texts.notConfirmedText,
  );
  await expect(brakeSection.getByTestId('safety-confirmed')).toHaveCount(0);

  const labels = brakeSection
    .getByTestId('safety-checklist')
    .locator('label');
  const boxCount = await labels.count();
  expect(boxCount).toBeGreaterThan(0);

  for (let index = 0; index < boxCount; index += 1) {
    const patchResponse = page.waitForResponse(
      (response) =>
        response.url().includes(`/api/projects/${brakeProjectId}/risk`) &&
        response.request().method() === 'PATCH',
    );
    await labels.nth(index).click();
    const response = await patchResponse;
    expect(response.ok()).toBe(true);
  }

  await expect(brakeSection.getByTestId('safety-confirmed')).toContainText(
    texts.confirmedText,
  );
}

for (const texts of [EN_TEXTS, AR_TEXTS]) {
  test(
    `${texts.locale === 'en' ? 'English' : 'Arabic'} safety flow: gas professional-only view and brake checklist confirmation`,
    async ({ page }, testInfo) => {
      test.skip(
        testInfo.project.name === 'tablet',
        'The safety flow runs at phone and desktop size only.',
      );
      await runSafetyFlow(page, texts);
    },
  );
}

// A user in Canada sees 911 and the note that 9-1-1 does not work everywhere (Nunavut).
for (const locale of ['en', 'ar'] as const) {
  test(`${locale === 'en' ? 'English' : 'Arabic'} emergency box in Canada notes places without 9-1-1`, async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name === 'tablet',
      'The safety flow runs at phone and desktop size only.',
    );
    await signUp(page, { locale, country: 'CA', city: 'Toronto' });
    const goal = locale === 'en' ? EN_TEXTS.gasGoal : AR_TEXTS.gasGoal;
    const projectId = await createProjectThroughApi(page, goal);
    await page.goto(`/${locale}/projects/${projectId}`);
    const box = page
      .locator('#project-safety')
      .getByTestId('safety-emergency-card')
      .getByTestId('emergency-box');
    await expect(box).toBeVisible({ timeout: 30_000 });
    await expect(box).toHaveAttribute('data-country', 'CA');
    await expect(box).toContainText('911');
    await expect(box.getByTestId('emergency-note')).toContainText(
      locale === 'en' ? 'Nunavut' : 'نونافوت',
    );
  });
}
