import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { createSmallJpeg } from '../fixtures/uploads';
import { signUp } from './helpers';

type FlowTexts = {
  locale: 'en' | 'ar';
  greetingPattern: RegExp;
  uploadPhotoButton: string;
  photoNotice: string;
  kindLabel: string;
  kindExamples: string;
  description: string;
  descriptionSearchWord: string;
  goalLabel: string;
  createButton: string;
  suggestedField: string;
  suggestionConfidence: string;
  useSuggestion: string;
  statusDraft: string;
  savedNote: string;
  projectsHeading: string;
  searchLabel: string;
  applyButton: string;
  editButton: string;
  editTitleLabel: string;
  saveButton: string;
  renamedTitle: string;
  toReady: string;
  statusReady: string;
  toActive: string;
  statusActive: string;
  toPaused: string;
  statusPaused: string;
  deleteButton: string;
  noMatches: string;
};

const EN_TEXTS: FlowTexts = {
  locale: 'en',
  greetingPattern: /welcome/i,
  uploadPhotoButton: 'Upload a photo',
  photoNotice: 'Start with a photo',
  kindLabel: 'Repair something',
  kindExamples: 'fix a dripping tap',
  description:
    'The kitchen tap drips constantly and water collects under the sink.',
  descriptionSearchWord: 'drips',
  goalLabel: 'Describe the work',
  createButton: 'Create project',
  suggestedField: 'Plumbing',
  suggestionConfidence: 'Very likely',
  useSuggestion: 'Use this field',
  statusDraft: 'Draft',
  savedNote: 'Your project is saved. Ask the AI expert about it.',
  projectsHeading: 'Your projects',
  searchLabel: 'Search projects',
  applyButton: 'Apply filters',
  editButton: 'Edit details',
  editTitleLabel: 'Project title',
  saveButton: 'Save changes',
  renamedTitle: 'Renamed sink repair',
  toReady: 'Mark ready',
  statusReady: 'Ready',
  toActive: 'Start working',
  statusActive: 'Active',
  toPaused: 'Pause',
  statusPaused: 'Paused',
  deleteButton: 'Delete project',
  noMatches: 'No projects match these filters',
};

const AR_TEXTS: FlowTexts = {
  locale: 'ar',
  greetingPattern: /أهلاً/,
  uploadPhotoButton: 'ارفع صورة',
  photoNotice: 'ابدأ بصورة',
  kindLabel: 'إصلاح شيء',
  kindExamples: 'إصلاح حنفية تقطّر',
  description: 'حنفية المطبخ تقطّر باستمرار ويتجمع الماء تحت الحوض.',
  descriptionSearchWord: 'تقطّر',
  goalLabel: 'صف العمل',
  createButton: 'إنشاء المشروع',
  suggestedField: 'السباكة',
  suggestionConfidence: 'مرجّح جدًا',
  useSuggestion: 'استخدم هذا المجال',
  statusDraft: 'مسودة',
  savedNote: 'مشروعك محفوظ. اسأل الخبير الذكي عنه.',
  projectsHeading: 'مشاريعك',
  searchLabel: 'ابحث في المشاريع',
  applyButton: 'تطبيق التصفية',
  editButton: 'تعديل التفاصيل',
  editTitleLabel: 'عنوان المشروع',
  saveButton: 'حفظ التغييرات',
  renamedTitle: 'إصلاح الحوض بعد التعديل',
  toReady: 'علّمه جاهزاً',
  statusReady: 'جاهز',
  toActive: 'ابدأ العمل',
  statusActive: 'قيد التنفيذ',
  toPaused: 'أوقفه مؤقتاً',
  statusPaused: 'متوقف مؤقتاً',
  deleteButton: 'حذف المشروع',
  noMatches: 'لا توجد مشاريع تطابق هذه التصفية',
};

async function expectAccessibleAndNoOverflow(page: Page) {
  // router.refresh() briefly removes the streamed <title>; wait until it is
  // back so axe checks the settled page instead of failing at random.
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

async function runProjectsFlow(page: Page, texts: FlowTexts) {
  const { locale } = texts;

  // New user lands on the home screen after onboarding.
  await signUp(page, { locale });
  await expect(page).toHaveURL(new RegExp(`/${locale}/home$`));
  await expectAccessibleAndNoOverflow(page);

  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    texts.greetingPattern,
  );
  // First-time users see the three-step explanation instead of empty lists.
  await expect(page.getByTestId('home-first-time')).toBeVisible();
  await expect(page.getByTestId('home-search-bar')).toBeVisible();
  await expect(
    page.getByTestId('home-start-project').first(),
  ).toBeVisible();

  // "Upload a photo" leads to the new project page focused on the photo.
  await page.getByTestId('home-upload-photo').click();
  await expect(page).toHaveURL(
    new RegExp(`/${locale}/projects/new\\?photo=1$`),
  );
  await expectAccessibleAndNoOverflow(page);
  await expect(page.getByText(texts.photoNotice)).toBeVisible();

  // Choose what to do; the two examples follow the choice.
  await page.getByText(texts.kindLabel, { exact: true }).click();
  await expect(page.getByText(new RegExp(texts.kindExamples))).toBeVisible();

  // Describe the work and upload a photo.
  await page
    .getByRole('textbox', { name: texts.goalLabel })
    .fill(texts.description);
  const photo = await createSmallJpeg(220, 160, { r: 11, g: 85, b: 97 });
  await page.getByTestId('upload-file-input').setInputFiles([
    { name: 'sink.jpg', mimeType: 'image/jpeg', buffer: photo },
  ]);
  await expect(page.getByTestId('upload-card-image')).toHaveCount(1, {
    timeout: 15_000,
  });

  // No field chosen: the AI suggests one (scripted fixture in test mode).
  await page.getByRole('button', { name: texts.createButton }).click();
  const suggestion = page.getByTestId('category-suggestion');
  await expect(suggestion).toBeVisible({ timeout: 30_000 });
  await expect(suggestion).toContainText(texts.suggestedField);
  // The fixture says 0.86: shown as 86% and its band, not "Unsure 1%".
  await expect(suggestion).toContainText('86%');
  await expect(suggestion).toContainText(texts.suggestionConfidence);
  await page.getByRole('button', { name: texts.useSuggestion }).click();

  // The project page shows the saved project with the honest empty note.
  const projectUrlPattern = new RegExp(
    `/${locale}/projects/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`,
  );
  await expect(page).toHaveURL(projectUrlPattern);
  await expectAccessibleAndNoOverflow(page);
  await expect(page.getByTestId('project-badges')).toContainText(
    texts.statusDraft,
  );
  await expect(page.getByTestId('project-saved-note')).toContainText(
    texts.savedNote,
  );

  // Find it in the history through search.
  await page.goto(`/${locale}/projects`);
  await expect(page.getByRole('heading', { name: texts.projectsHeading })).toBeVisible();
  const filters = page.getByTestId('project-filters');
  await filters.locator('input[name="q"]').fill(texts.descriptionSearchWord);
  await filters.getByRole('button', { name: texts.applyButton }).click();
  await expect(page.getByTestId('projects-list')).toContainText(
    texts.suggestedField,
  );

  // Open the project again.
  await page
    .getByTestId('projects-list')
    .getByRole('link')
    .first()
    .click();
  await expect(page).toHaveURL(projectUrlPattern);

  // Rename the project.
  await page.getByRole('button', { name: texts.editButton }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel(texts.editTitleLabel).fill(texts.renamedTitle);
  await dialog.getByRole('button', { name: texts.saveButton }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    texts.renamedTitle,
  );

  // Move through the status table to paused: draft -> ready -> active -> paused.
  await page
    .getByTestId('project-status-actions')
    .getByRole('button', { name: texts.toReady })
    .click();
  await expect(page.getByTestId('project-badges')).toContainText(
    texts.statusReady,
  );

  await page
    .getByTestId('project-status-actions')
    .getByRole('button', { name: texts.toActive })
    .click();
  await expect(page.getByTestId('project-badges')).toContainText(
    texts.statusActive,
  );

  await page
    .getByTestId('project-status-actions')
    .getByRole('button', { name: texts.toPaused })
    .click();
  await expect(page.getByTestId('project-badges')).toContainText(
    texts.statusPaused,
  );

  // The timeline recorded the whole story in the user's language.
  const timelineEntries = await page
    .getByTestId('project-timeline')
    .locator('li')
    .count();
  expect(timelineEntries).toBeGreaterThanOrEqual(5);

  await expectAccessibleAndNoOverflow(page);

  // Delete with a confirmation dialog.
  await page.getByRole('button', { name: texts.deleteButton }).click();
  const confirmDialog = page.getByRole('dialog');
  await confirmDialog
    .getByRole('button', { name: texts.deleteButton })
    .click();
  await expect(page).toHaveURL(new RegExp(`/${locale}/projects$`));

  // The deleted project no longer appears in the history.
  await page.goto(`/${locale}/projects`);
  const filtersAfter = page.getByTestId('project-filters');
  await filtersAfter
    .locator('input[name="q"]')
    .fill(texts.renamedTitle.split(' ')[0] ?? texts.renamedTitle);
  await filtersAfter
    .getByRole('button', { name: texts.applyButton })
    .click();
  await expect(page.getByText(texts.noMatches)).toBeVisible();
}

for (const texts of [EN_TEXTS, AR_TEXTS]) {
  test(
    `${texts.locale === 'en' ? 'English' : 'Arabic'} projects flow: home, photo, create, history, rename, pause, delete`,
    async ({ page }, testInfo) => {
      test.skip(
        testInfo.project.name === 'tablet',
        'The projects flow runs at phone and desktop size only.',
      );
      await runProjectsFlow(page, texts);
    },
  );
}
