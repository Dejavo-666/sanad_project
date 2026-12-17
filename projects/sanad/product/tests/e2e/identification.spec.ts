import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { createSmallJpeg } from '../fixtures/uploads';
import { signUp } from './helpers';

type IdentificationTexts = {
  locale: 'en' | 'ar';
  goal: string;
  goalLabel: string;
  createButton: string;
  useSuggestion: string;
  startButton: string;
  neededHeading: string;
  tryAgainButton: string;
  confirmButton: string;
  statusReady: string;
};

const EN_TEXTS: IdentificationTexts = {
  locale: 'en',
  goal: 'My washing machine will not drain and the front label is hard to read.',
  goalLabel: 'Describe the work',
  createButton: 'Create project',
  useSuggestion: 'Use this field',
  startButton: 'Identify this item',
  neededHeading: 'To be sure, send...',
  tryAgainButton: 'Try again with new photos',
  confirmButton: 'Yes, this is it',
  statusReady: 'Ready',
};

const AR_TEXTS: IdentificationTexts = {
  locale: 'ar',
  goal: 'غسالتي لا تصرّف الماء وملصق الواجهة غير واضح.',
  goalLabel: 'صف العمل',
  createButton: 'إنشاء المشروع',
  useSuggestion: 'استخدم هذا المجال',
  startButton: 'تعرّف على هذا المنتج',
  neededHeading: 'للتأكد، أرسل...',
  tryAgainButton: 'أعد المحاولة بصور جديدة',
  confirmButton: 'نعم، هذا هو',
  statusReady: 'جاهز',
};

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

async function runIdentificationFlow(page: Page, texts: IdentificationTexts) {
  const { locale } = texts;
  await signUp(page, { locale });

  await page.goto(`/${locale}/projects/new`);
  await page.getByRole('textbox', { name: texts.goalLabel }).fill(texts.goal);
  const firstPhoto = await createSmallJpeg(240, 180, { r: 11, g: 85, b: 97 });
  await page.getByTestId('upload-file-input').setInputFiles([
    { name: 'front.jpg', mimeType: 'image/jpeg', buffer: firstPhoto },
  ]);
  await expect(page.getByTestId('upload-card-image')).toHaveCount(1, {
    timeout: 15_000,
  });
  await page.getByRole('button', { name: texts.createButton }).click();
  const suggestion = page.getByTestId('category-suggestion');
  await expect(suggestion).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: texts.useSuggestion }).click();
  await expect(page).toHaveURL(
    new RegExp(
      `/${locale}/projects/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`,
    ),
  );

  const section = page.getByTestId('identification-section');
  await expect(section).toBeVisible();
  await section.getByTestId('identification-start-button').click();

  // First result is uncertain and asks for the rating plate.
  await expect(section.getByTestId('identification-best-candidate')).toBeVisible({
    timeout: 30_000,
  });
  await expect(section.getByTestId('identification-needed')).toContainText(
    texts.neededHeading,
  );
  await expect(section.getByTestId('identification-needed')).toContainText(
    /Rating plate photo|صورة لوحة بيانات الجهاز/,
  );

  // Add the second photo and run again; the result becomes confident.
  await section.getByTestId('identification-try-again-button').click();
  const uploadPanel = section.getByTestId('identification-upload-panel');
  await expect(uploadPanel).toBeVisible();
  const secondPhoto = await createSmallJpeg(240, 180, { r: 30, g: 30, b: 30 });
  await uploadPanel.getByTestId('upload-file-input').setInputFiles([
    { name: 'label.jpg', mimeType: 'image/jpeg', buffer: secondPhoto },
  ]);
  await expect(section.getByTestId('identification-confidence')).toContainText(
    '97%',
    { timeout: 30_000 },
  );

  await section.getByTestId('identification-confirm-button').click();
  await expect(page.getByTestId('project-badges')).toContainText(
    texts.statusReady,
    { timeout: 30_000 },
  );
  await expect(section.getByTestId('identification-confidence')).toContainText(
    locale === 'ar' ? 'تم تأكيده' : 'Confirmed by you',
  );
  await expectAccessibleAndNoOverflow(page);
}

for (const texts of [EN_TEXTS, AR_TEXTS]) {
  test(
    `${texts.locale === 'en' ? 'English' : 'Arabic'} identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms`,
    async ({ page }, testInfo) => {
      test.skip(
        testInfo.project.name === 'tablet',
        'The identification flow runs at phone and desktop size only.',
      );
      await runIdentificationFlow(page, texts);
    },
  );
}
