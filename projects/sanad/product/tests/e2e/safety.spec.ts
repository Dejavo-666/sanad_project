import { expect, test, type Page } from '@playwright/test';
import { signUp } from './helpers';
import { identifyItem, tickSafetyItems } from './journey-steps';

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
  kind: 'repair' | 'build' = 'repair',
): Promise<string> {
  const origin = new URL(page.url()).origin;
  const response = await page.request.post(`${origin}/api/projects`, {
    data: { goal, kind },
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

type ChangedJobTexts = {
  locale: 'en' | 'ar';
  repairGoal: string;
  gasProduct: string;
  shelfGoal: string;
  brakeTitle: string;
  brakeGoal: string;
  gasTitle: string;
  gasGoal: string;
  editButton: string;
  saveButton: string;
  professionalBadge: string;
  raisedTitle: string;
};

const CHANGED_JOB_TEXTS: ChangedJobTexts[] = [
  {
    locale: 'en',
    repairGoal: 'It gives no heat since yesterday evening and I want to repair it myself.',
    gasProduct: 'Gas water heater',
    shelfGoal: 'I want to put a small picture shelf on the living room wall above the sofa.',
    brakeTitle: 'Replace the front brake pads',
    brakeGoal: 'The brakes of my car squeal and I want to replace the front brake pads.',
    gasTitle: 'Replace the gas pipe',
    gasGoal: 'There is a gas leak behind the cooker and I want to replace the gas pipe.',
    editButton: 'Edit details',
    saveButton: 'Save changes',
    professionalBadge: 'Professional only',
    raisedTitle: 'This job is now judged more dangerous than when the guide was written',
  },
  {
    locale: 'ar',
    repairGoal: 'لا يعطي حرارة منذ مساء أمس وأريد إصلاحه بنفسي.',
    gasProduct: 'سخان ماء يعمل بالغاز',
    shelfGoal: 'أريد تركيب رف صغير للصور على جدار غرفة الجلوس فوق الأريكة.',
    brakeTitle: 'تغيير فحمات الفرامل الأمامية',
    brakeGoal: 'تصدر فرامل سيارتي صريراً وأريد تغيير فحمات الفرامل الأمامية.',
    gasTitle: 'تغيير أنبوب الغاز',
    gasGoal: 'يوجد تسريب غاز خلف الموقد وأريد تغيير أنبوب الغاز.',
    editButton: 'تعديل التفاصيل',
    saveButton: 'حفظ التغييرات',
    professionalBadge: 'للمختصين فقط',
    raisedTitle: 'يُعدّ هذا العمل الآن أخطر مما كان عند كتابة الدليل',
  },
];

async function editJob(page: Page, texts: ChangedJobTexts, title: string, goal: string) {
  await page.getByRole('button', { name: texts.editButton }).click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('input[name="title"]').fill(title);
  await dialog.locator('textarea[name="goal"]').fill(goal);
  await dialog.getByRole('button', { name: texts.saveButton }).click();
  await expect(dialog).toBeHidden();
}

// The normal way through the app: describe the fault, open the page, confirm
// the product. The page must come to show the new level without a reload.
for (const texts of CHANGED_JOB_TEXTS) {
  test(`${texts.locale}: a product confirmed as a gas appliance makes the job professional only`, async ({
    page,
  }) => {
    test.setTimeout(90_000); // wf-ok: identifies the product before confirming it
    await signUp(page, { locale: texts.locale });
    const projectId = await createProjectThroughApi(page, texts.repairGoal);
    await page.goto(`/${texts.locale}/projects/${projectId}`);
    const assessment = page.getByTestId('safety-assessment');
    await expect(assessment).toBeVisible({ timeout: 30_000 });
    await expect(assessment).not.toContainText(texts.professionalBadge);

    await identifyItem(page, texts.locale);
    const section = page.getByTestId('identification-section');
    await section.getByTestId('identification-correct-button').click();
    const dialog = page.getByRole('dialog');
    await dialog
      .getByTestId('identification-correction-dialog')
      .getByRole('textbox')
      .first()
      .fill(texts.gasProduct);
    await dialog.getByTestId('identification-correction-save').click();
    // Without a photo the app is not certain, so it asks once more.
    await page.getByTestId('identification-doubt-confirm-button').click();

    await expect(assessment).toContainText(texts.professionalBadge, { timeout: 30_000 });
    await expect(page.getByTestId('safety-checklist')).toHaveCount(0);
  });

  test(`${texts.locale}: editing the job asks its safety boxes and stops an earlier guide`, async ({
    page,
  }) => {
    test.setTimeout(120_000); // wf-ok: makes a guide, then changes the job twice
    await signUp(page, { locale: texts.locale });
    const projectId = await createProjectThroughApi(page, texts.shelfGoal, 'build');
    await page.goto(`/${texts.locale}/projects/${projectId}`);
    const createButton = page.getByTestId('guide-create-button');
    await expect(createButton).toBeEnabled({ timeout: 30_000 });
    await expect(page.getByTestId('safety-checklist')).toHaveCount(0);

    // Now it is a brake job: the boxes appear, and ticking them works at once.
    await editJob(page, texts, texts.brakeTitle, texts.brakeGoal);
    await expect(page.getByTestId('safety-not-confirmed')).toBeVisible({ timeout: 30_000 });
    await expect(createButton).toBeDisabled();
    expect(await tickSafetyItems(page, projectId)).toBeGreaterThan(0);
    await expect(page.getByTestId('safety-confirmed')).toBeVisible();
    await expect(createButton).toBeEnabled({ timeout: 15_000 });
    await createButton.click();
    await expect(page.getByTestId('guide-open-button')).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId('guide-risk-raised')).toHaveCount(0);

    // Now it is gas work: the guide written for the brakes says stop.
    await editJob(page, texts, texts.gasTitle, texts.gasGoal);
    const assessment = page.getByTestId('safety-assessment');
    await expect(assessment).toContainText(texts.professionalBadge, { timeout: 30_000 });
    await expect(page.getByTestId('guide-summary')).toContainText(texts.professionalBadge);
    await expect(page.getByTestId('guide-risk-raised')).toContainText(texts.raisedTitle);
    await page.getByTestId('guide-open-button').click();
    const guide = page.getByTestId('guide-page');
    await expect(guide.getByTestId('guide-risk-raised')).toContainText(texts.raisedTitle);
    await expect(guide).toContainText(texts.professionalBadge);
    await guide.getByTestId('guide-continue-button').click();
    const step = page.getByTestId('step-page');
    await expect(step.getByTestId('guide-risk-raised')).toContainText(texts.raisedTitle);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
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
