import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
  buildArabicManualPdf,
  buildTwelvePageManualPdf,
} from '../fixtures/pdf';
import { signUp } from './helpers';

type DocumentsE2eTexts = {
  locale: 'en' | 'ar';
  projectGoal: string;
  goalLabel: string;
  createButton: string;
  useSuggestion: string;
  addManualButton: string;
  fileName: string;
  buildPdf: () => Buffer;
  searchQuery: string;
  expectedPage: number;
  expectedSnippet: string;
  closeDone: string;
  stageLabelPattern: RegExp;
  stageDone: string;
  savedHeading: string;
};

const EN_FLOW: DocumentsE2eTexts = {
  locale: 'en',
  projectGoal: 'Check Bosch washing machine error E18 drain pump.',
  goalLabel: 'Describe the work',
  createButton: 'Create project',
  useSuggestion: 'Use this field',
  addManualButton: 'Add a manual',
  fileName: 'bosch-wae24460.pdf',
  buildPdf: buildTwelvePageManualPdf,
  searchQuery: 'E18 drain pump impeller',
  expectedPage: 7,
  expectedSnippet: 'E18',
  closeDone: 'Done',
  stageLabelPattern:
    /Waiting to start…|Reading pages…|Indexing for search…|Ready to search/,
  stageDone: 'Ready to search',
  savedHeading: 'Saved manuals and guides',
};

const AR_FLOW: DocumentsE2eTexts = {
  locale: 'ar',
  projectGoal: 'فحص مفتاح ضغط مضخة المياه الزراعية.',
  goalLabel: 'صف العمل',
  createButton: 'إنشاء المشروع',
  useSuggestion: 'استخدم هذا المجال',
  addManualButton: 'إضافة دليل',
  fileName: 'pump-manual-ar.pdf',
  buildPdf: buildArabicManualPdf,
  searchQuery: 'كيف أضبط مفتاح الضغط؟',
  expectedPage: 2,
  expectedSnippet: 'مفتاح الضغط',
  closeDone: 'تم',
  stageLabelPattern:
    /في انتظار البدء…|جارٍ قراءة الصفحات…|جارٍ فهرسة الوثيقة للبحث…|جاهز للبحث/,
  stageDone: 'جاهز للبحث',
  savedHeading: 'الأدلة والوثائق المحفوظة',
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

async function runDocumentsFlow(page: Page, texts: DocumentsE2eTexts) {
  const { locale } = texts;

  await signUp(page, { locale });

  // Create a project so we can test the project's DocumentsSection end-to-end.
  await page.goto(`/${locale}/projects/new`);
  await page
    .getByRole('textbox', { name: texts.goalLabel })
    .fill(texts.projectGoal);
  await page.getByRole('button', { name: texts.createButton }).click();

  const suggestion = page.getByTestId('category-suggestion');
  await expect(suggestion).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: texts.useSuggestion }).click();

  await expect(page).toHaveURL(
    new RegExp(
      `/${locale}/projects/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`,
    ),
  );

  await expect(page.getByTestId('project-manuals-section')).toBeVisible();
  await expectAccessibleAndNoOverflow(page);

  // Open "Add a manual" and upload the test PDF.
  await page.getByTestId('project-add-manual').click();
  const addDialog = page.getByTestId('add-manual-dialog');
  await expect(addDialog).toBeVisible();

  await addDialog.getByTestId('upload-file-input').setInputFiles([
    {
      name: texts.fileName,
      mimeType: 'application/pdf',
      buffer: texts.buildPdf(),
    },
  ]);

  await expect(addDialog.getByTestId('manual-upload-ready')).toBeVisible({
    timeout: 15_000,
  });

  await addDialog.getByTestId('submit-upload-manual').click();

  // See the progress stage indicator with a localized stage label and wait for ingestion to complete.
  const progressBox = addDialog.getByTestId('document-ingest-progress');
  await expect(progressBox).toBeVisible({
    timeout: 15_000,
  });
  await expect(progressBox).toContainText(texts.stageLabelPattern, {
    timeout: 15_000,
  });
  await expect(addDialog.getByTestId('document-ingest-done')).toBeVisible({
    timeout: 30_000,
  });
  await expect(progressBox).toContainText(texts.stageDone);

  await addDialog.getByRole('button', { name: texts.closeDone }).click();

  // The uploaded manual appears in the project's manual list.
  await expect(page.getByTestId('project-manuals-list')).toBeVisible();
  await expect(page.getByTestId('document-card')).toHaveCount(1);

  // Search inside the project's manuals for a passage on a later page.
  const searchPanel = page.getByTestId('document-search-panel');
  await expect(searchPanel).toBeVisible();
  await searchPanel.getByTestId('document-search-input').fill(texts.searchQuery);
  await searchPanel.getByTestId('document-search-submit').click();

  const results = searchPanel.getByTestId('document-search-results');
  await expect(results).toBeVisible({ timeout: 15_000 });
  await expect(results).toContainText(texts.expectedSnippet);

  // Open the cited page from the first matching passage.
  const firstPageLink = results.getByTestId('passage-page-link').first();
  await expect(firstPageLink).toHaveAttribute(
    'data-page',
    String(texts.expectedPage),
  );
  await firstPageLink.click();

  // Viewer opens directly to the cited page in the PDF iframe.
  const viewer = page.getByTestId('document-viewer');
  await expect(viewer).toBeVisible();
  await expect(viewer).toHaveAttribute(
    'data-viewer-page',
    String(texts.expectedPage),
  );
  const frame = viewer.getByTestId('document-pdf-frame');
  await expect(frame).toBeVisible();
  const frameSrc = await frame.getAttribute('src');
  expect(frameSrc).toMatch(
    new RegExp(`^/api/documents/[^/]+/file#page=${texts.expectedPage}$`),
  );

  // Close the viewer via Escape and visit the Saved page.
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();

  await page.goto(`/${locale}/saved`);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    texts.savedHeading,
  );
  await expect(page.getByTestId('saved-manuals-list')).toBeVisible();
  await expect(page.getByTestId('document-card')).toHaveCount(1);
  await expectAccessibleAndNoOverflow(page);
}

for (const texts of [EN_FLOW, AR_FLOW]) {
  test(
    `${texts.locale === 'en' ? 'English' : 'Arabic'} documents flow: upload PDF, ingest stages, search, open cited page, and Saved library`,
    async ({ page }, testInfo) => {
      test.skip(
        testInfo.project.name === 'tablet',
        'The documents flow runs at phone and desktop size only.',
      );
      await runDocumentsFlow(page, texts);
    },
  );
}
