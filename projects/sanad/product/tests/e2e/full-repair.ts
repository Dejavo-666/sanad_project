import { expect, type Page } from '@playwright/test';
import { buildArabicManualPdf, buildTwelvePageManualPdf } from '../fixtures/pdf';
import { createSmallJpeg } from '../fixtures/uploads';
import { signUp } from './helpers';
import {
  completeAndSaveRecord,
  completeGuideSteps,
  createGuideAndOpen,
} from './journey-steps';

export async function runRepairJourney(
  page: Page,
  locale: 'en' | 'ar',
): Promise<void> {
  const arabic = locale === 'ar';
  await signUp(page, { locale });

  await page.goto(`/${locale}/projects/new`, { waitUntil: 'load' });
  const form = page.getByTestId('new-project-form');
  await expect(form).toBeVisible();
  await form
    .locator('textarea[name="goal"]')
    .fill(
      arabic
        ? 'غسالتي لا تصرّف الماء وملصق الواجهة غير واضح.'
        : 'My washing machine will not drain and the front label is hard to read.',
    );
  const frontPhoto = await createSmallJpeg(240, 180, { r: 11, g: 85, b: 97 });
  await page.getByTestId('upload-file-input').setInputFiles([
    { name: 'front.jpg', mimeType: 'image/jpeg', buffer: frontPhoto },
  ]);
  await expect(page.getByTestId('upload-card-image')).toHaveCount(1, {
    timeout: 15_000,
  });
  await form.locator('button[type="submit"]').click();

  // Question 1: the scripted classifier suggests the field and kind.
  const suggestion = page.getByTestId('category-suggestion');
  await expect(suggestion).toBeVisible({ timeout: 30_000 });
  await suggestion.getByRole('button').first().click();
  await expect(page).toHaveURL(
    new RegExp(
      `/${locale}/projects/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`,
    ),
  );
  const projectId = new URL(page.url()).pathname.split('/').pop() ?? '';

  // Identification asks question 2 (a rating plate photo), then is confirmed.
  const section = page.getByTestId('identification-section');
  await expect(section).toBeVisible();
  await section.getByTestId('identification-start-button').click();
  await expect(section.getByTestId('identification-result')).toBeVisible({
    timeout: 30_000,
  });
  await expect(section.getByTestId('identification-best-candidate')).toBeVisible();
  await expect(section.getByTestId('identification-needed')).toContainText(
    arabic ? 'للتأكد، أرسل...' : 'To be sure, send...',
  );
  await section.getByTestId('identification-try-again-button').click();
  const uploadPanel = section.getByTestId('identification-upload-panel');
  await expect(uploadPanel).toBeVisible();
  const labelPhoto = await createSmallJpeg(240, 180, { r: 30, g: 30, b: 30 });
  await uploadPanel.getByTestId('upload-file-input').setInputFiles([
    { name: 'label.jpg', mimeType: 'image/jpeg', buffer: labelPhoto },
  ]);
  await expect(section.getByTestId('identification-confidence')).toContainText(
    '97%',
    { timeout: 30_000 },
  );
  await section.getByTestId('identification-confirm-button').click();
  await expect(page.getByTestId('project-badges')).toContainText(
    arabic ? 'جاهز' : 'Ready',
    { timeout: 30_000 },
  );

  // The manual is added through the project's own add-manual dialog.
  await expect(page.getByTestId('project-add-manual')).toBeVisible({
    timeout: 30_000,
  });
  await page.getByTestId('project-add-manual').click();
  const addDialog = page.getByTestId('add-manual-dialog');
  await expect(addDialog).toBeVisible();
  await addDialog.getByTestId('upload-file-input').setInputFiles([
    {
      name: arabic ? 'pump-manual-ar.pdf' : 'washer-manual.pdf',
      mimeType: 'application/pdf',
      buffer: arabic ? buildArabicManualPdf() : buildTwelvePageManualPdf(),
    },
  ]);
  await expect(addDialog.getByTestId('manual-upload-ready')).toBeVisible({
    timeout: 15_000,
  });
  await addDialog.getByTestId('submit-upload-manual').click();
  await expect(addDialog.getByTestId('document-ingest-done')).toBeVisible({
    timeout: 30_000,
  });
  await addDialog
    .getByRole('button', { name: arabic ? 'تم' : 'Done' })
    .click();
  await expect(page.getByTestId('project-manuals-list')).toBeVisible();

  const safety = page.locator('#project-safety');
  await expect(safety).toBeVisible({ timeout: 30_000 });
  await expect(safety.getByTestId('safety-assessment')).toBeVisible();
  await expect(safety.getByTestId('safety-emergency-card')).toBeVisible();

  const guide = await createGuideAndOpen(page, projectId, {
    locale,
    highRisk: false,
  });
  expect(guide.steps.length).toBeGreaterThan(0);
  await completeGuideSteps(
    page,
    projectId,
    { locale, highRisk: false },
    guide.steps,
  );
  await completeAndSaveRecord(page, projectId, { locale });
  await expect(page.getByTestId('saved-record')).toBeVisible();
}
