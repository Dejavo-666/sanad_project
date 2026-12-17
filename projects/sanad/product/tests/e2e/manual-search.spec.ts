import { expect, test, type Page } from '@playwright/test';
import { createSmallJpeg } from '../fixtures/uploads';
import { signUp } from './helpers';

type ManualSearchTexts = {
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
  searchButton: string;
};

const EN_TEXTS: ManualSearchTexts = {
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
  searchButton: 'Search the web for official manuals',
};

const AR_TEXTS: ManualSearchTexts = {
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
  searchButton: 'ابحث في الويب عن الأدلة الرسمية',
};

async function createProjectWithConfirmedProduct(
  page: Page,
  texts: ManualSearchTexts,
): Promise<string> {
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
  const projectId = new URL(page.url()).pathname.split('/').pop() ?? '';

  const section = page.getByTestId('identification-section');
  await expect(section).toBeVisible();
  await section.getByTestId('identification-start-button').click();
  await expect(section.getByTestId('identification-best-candidate')).toBeVisible({
    timeout: 30_000,
  });
  await expect(section.getByTestId('identification-needed')).toContainText(
    texts.neededHeading,
  );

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
  return projectId;
}

test('English manual search flow: search, open direct links, add with checks, wrong-model warning', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name === 'tablet',
    'The manual search flow runs at phone and desktop size only.',
  );

  const projectId = await createProjectWithConfirmedProduct(page, EN_TEXTS);
  const panel = page.getByTestId('manual-search-panel');
  // The panel appears after the page refreshes from the confirmed product.
  await expect(panel).toBeVisible({ timeout: 30_000 });
  await expect(panel.getByTestId('manual-search-own-documents')).toBeVisible();

  await panel.getByTestId('manual-search-start').click();
  const result = panel.getByTestId('manual-search-result');
  await expect(result).toBeVisible({ timeout: 30_000 });
  await expect(result.getByTestId('manual-search-answer-text')).toContainText(
    'Zenith ZX-4410B',
  );

  const firstLink = result.getByTestId('manual-search-link').first();
  const firstHref = await firstLink.getAttribute('href');
  expect(firstHref).toBe(
    'https://www.bosch-home.com/manuals/ZX-4410B-service-manual.pdf',
  );
  expect(await firstLink.getAttribute('target')).toBe('_blank');
  expect(await firstLink.getAttribute('rel')).toContain('noopener');
  const allLinks = result.getByTestId('manual-search-link');
  const linkCount = await allLinks.count();
  for (let i = 0; i < linkCount; i += 1) {
    const href = await allLinks.nth(i).getAttribute('href');
    expect(href ?? '').not.toContain('/api/');
  }

  const firstItem = result.getByTestId('manual-search-link-item').first();
  await expect(firstItem.getByTestId('manual-search-link-note')).toContainText(
    'Official site',
  );
  await expect(firstItem.getByTestId('manual-search-link-note')).toContainText(
    'PDF file',
  );
  await expect(result.getByTestId('manual-search-links')).toContainText(
    'Not confirmed as official',
  );
  await expect(result.getByTestId('manual-search-links')).toContainText(
    'source known after opening',
  );

  const suggestionFrames = result.getByTestId('manual-search-suggestions');
  await expect(suggestionFrames).toHaveCount(1);
  await expect(suggestionFrames.first()).toHaveAttribute(
    'sandbox',
    'allow-popups allow-popups-to-escape-sandbox',
  );
  const srcdoc = await suggestionFrames.first().getAttribute('srcdoc');
  expect(srcdoc).toContain('Related searches');
  const scriptRan = await page.evaluate(
    () =>
      (window as unknown as { __manualSearchPwned?: boolean })
        .__manualSearchPwned === true,
  );
  expect(scriptRan).toBe(false);

  // The user opens the link and confirms both checks before adding.
  await expect(firstItem.getByTestId('manual-search-add-button')).toContainText(
    'I opened it and it is the right one. Add it',
  );
  await firstItem.getByTestId('manual-search-add-button').click();
  const confirm = result.getByTestId('manual-search-add-confirm');
  await expect(confirm).toBeVisible();
  const submit = confirm.getByTestId('manual-search-add-submit');
  await expect(submit).toBeDisabled();
  await page
    .locator('label', { has: page.getByTestId('manual-search-add-for-model') })
    .click();
  await page
    .locator('label', { has: page.getByTestId('manual-search-add-may-use') })
    .click();
  await expect(submit).toBeEnabled();

  const wrongDoc = {
    id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
    title: 'Zenith ZX-4410B Service Manual',
    publisher: 'Zenith',
    sourceType: 'user',
    sourceUrl: firstHref,
    uploadId: null,
    mime: 'text/html',
    models: ['SMH-9999'],
    language: 'en',
    pages: 3,
    status: 'ready',
    errorCode: null,
    suggestedMeta: null,
    unreadablePages: [],
    hasFile: false,
    fileUrl: null,
    fits: false,
    createdAt: '2026-12-15T10:00:00.000Z',
    updatedAt: '2026-12-15T10:00:00.000Z',
  };
  const captured: { posted: Record<string, unknown> | null } = {
    posted: null,
  };

  await page.route('**/api/documents', async (route) => {
    if (route.request().method() !== 'POST') {
      await route.continue();
      return;
    }
    captured.posted = route.request().postDataJSON() as Record<
      string,
      unknown
    >;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        document: wrongDoc,
        jobId: null,
        deduplicated: false,
        restarted: false,
      }),
    });
  });
  await page.route(`**/api/projects/${projectId}/documents`, async (route) => {
    if (route.request().method() !== 'GET') {
      await route.continue();
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ documents: [wrongDoc] }),
    });
  });

  await submit.click();

  const warning = result.getByTestId('manual-search-fit-warning');
  await expect(warning).toBeVisible({ timeout: 15_000 });
  await expect(warning).toContainText(/different model/i);
  await expect(page.getByTestId('document-fit-warning')).toBeVisible();
  expect(captured.posted?.url).toBe(firstHref);
  expect(captured.posted?.projectId).toBe(projectId);
  expect(JSON.stringify(captured.posted)).not.toContain(
    'I found service information',
  );
});

test('Arabic manual search shows the nothing-found path plainly with upload and general guidance', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name === 'tablet',
    'The manual search flow runs at phone and desktop size only.',
  );

  const projectId = await createProjectWithConfirmedProduct(page, AR_TEXTS);
  const panel = page.getByTestId('manual-search-panel');
  // The panel appears after the page refreshes from the confirmed product.
  await expect(panel).toBeVisible({ timeout: 30_000 });

  await page.route(`**/api/projects/${projectId}/manual-search`, async (route) => {
    if (route.request().method() !== 'POST') {
      await route.continue();
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        jobId: null,
        cached: true,
        search: {
          id: '99999999-9999-4999-8999-999999999999',
          projectId,
          query: 'Zenith ZX-4410B Washing machine service manual',
          answer: {
            text: 'لم نعثر على دليل رسمي لهذا المنتج.',
            citations: [],
            suggestionsHtml: [],
            queries: [],
          },
          links: [],
          expiresAt: '2027-03-15T10:00:00.000Z',
          createdAt: '2026-12-15T10:00:00.000Z',
          hasOfficialLink: false,
          hasRedirectLink: false,
          nothingOfficial: true,
        },
      }),
    });
  });

  await panel.getByTestId('manual-search-start').click();
  const result = panel.getByTestId('manual-search-result');
  await expect(result).toBeVisible({ timeout: 15_000 });
  const nothing = result.getByTestId('manual-search-nothing-found');
  await expect(nothing).toBeVisible();
  await expect(nothing).toContainText('لم يُعثر على دليل رسمي');
  await expect(nothing).toContainText('إرشاد عام بدون قيم');
  await expect(
    nothing.getByTestId('manual-search-nothing-upload'),
  ).toBeVisible();
});
