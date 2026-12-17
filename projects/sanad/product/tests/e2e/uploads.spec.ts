import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
  createJpegWithGpsAndOrientation,
  createMinimalPdf,
  createSmallJpeg,
} from '../fixtures/uploads';
import { signUp } from './helpers';

const E2E_ORIGIN = 'http://localhost:3100';

async function expectAccessibleAndNoOverflow(page: Page) {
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

test('Arabic phone flow: add two photos and a PDF, open viewer, zoom, navigate, and remove one', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'phone',
    'Phone-size Arabic uploads flow runs on the phone project (375px)',
  );

  await signUp(page, { locale: 'ar' });
  await page.goto('/ar/design/uploads');

  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expectAccessibleAndNoOverflow(page);

  const photoOne = await createJpegWithGpsAndOrientation();
  const photoTwo = await createSmallJpeg(160, 120, { r: 27, g: 122, b: 67 });
  const manualPdf = createMinimalPdf(2);

  await page.getByTestId('upload-file-input').setInputFiles([
    {
      name: 'pump-label.jpg',
      mimeType: 'image/jpeg',
      buffer: photoOne,
    },
    {
      name: 'valve-close.jpg',
      mimeType: 'image/jpeg',
      buffer: photoTwo,
    },
    {
      name: 'service-manual.pdf',
      mimeType: 'application/pdf',
      buffer: manualPdf,
    },
  ]);

  // Two photos and one PDF appear in the grid
  await expect(page.getByTestId('upload-card-image')).toHaveCount(2, {
    timeout: 15_000,
  });
  await expect(page.getByTestId('upload-card-document')).toHaveCount(1, {
    timeout: 15_000,
  });
  await expect(page.getByText('service-manual.pdf')).toBeVisible();
  await expect(page.getByText('صفحتان')).toBeVisible();

  await expectAccessibleAndNoOverflow(page);

  // Open PhotoViewer on the first photo in the grid
  await page
    .getByTestId('upload-card-image')
    .first()
    .getByRole('button', { name: /عرض الصورة/ })
    .click();

  const viewer = page.getByTestId('photo-viewer');
  await expect(viewer).toBeVisible();
  await expect(viewer.getByText('1 من 2')).toBeVisible();

  const zoomReadout = viewer.getByTestId('photo-viewer-zoom');
  await expect(zoomReadout).toContainText('100%');

  // Zoom in via button
  await viewer.getByRole('button', { name: 'تكبير' }).click();
  await expect(zoomReadout).toContainText('150%');
  await expect(viewer.getByTestId('photo-viewer-stage')).toHaveAttribute(
    'data-zoom',
    '1.5',
  );

  // Move to next photo in Arabic
  await viewer.getByRole('button', { name: 'الصورة التالية' }).click();
  await expect(viewer.getByText('2 من 2')).toBeVisible();
  await expect(zoomReadout).toContainText('100%');

  // Close viewer with Escape
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);

  // Remove one photo
  await page.getByRole('button', { name: 'إزالة pump-label.jpg' }).click();
  const imageCards = page.getByTestId('upload-card-image');
  await expect(imageCards).toHaveCount(1);
  await expect(page.getByTestId('upload-card-document')).toHaveCount(1);
  await expect(imageCards.getByText('pump-label.jpg')).toHaveCount(0);
  await expect(imageCards.getByText('valve-close.jpg')).toBeVisible();

  await expectAccessibleAndNoOverflow(page);
});

test('API isolation: user B gets 404 for user A upload/thumb, and /api/ai/status & /api/jobs/[id] enforce auth', async ({
  browser,
  request,
  baseURL,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'desktop',
    'Cross-user API checks run once on the desktop project',
  );

  // Unauthenticated calls to /api/ai/status and /api/jobs/test are 401
  expect((await request.get('/api/ai/status')).status()).toBe(401);
  expect((await request.get('/api/jobs/nonexistent-job')).status()).toBe(401);

  const contextBaseUrl = baseURL ?? E2E_ORIGIN;
  const contextA = await browser.newContext({ baseURL: contextBaseUrl });
  const pageA = await contextA.newPage();
  const contextB = await browser.newContext({ baseURL: contextBaseUrl });
  const pageB = await contextB.newPage();

  try {
    await signUp(pageA, { locale: 'en' });
    await signUp(pageB, { locale: 'en' });

    // Signed-in AI status returns 200
    const statusRes = await pageA.request.get('/api/ai/status');
    expect(statusRes.status()).toBe(200);
    await expect(statusRes.json()).resolves.toMatchObject({
      available: true,
      testMode: true,
    });

    // Missing job returns 404
    const missingJobRes = await pageA.request.get('/api/jobs/no-such-job');
    expect(missingJobRes.status()).toBe(404);

    // User A uploads a photo
    const photo = await createSmallJpeg(100, 80);
    const uploadRes = await pageA.request.post('/api/uploads', {
      headers: { Origin: E2E_ORIGIN },
      multipart: {
        file: {
          name: 'private-photo.jpg',
          mimeType: 'image/jpeg',
          buffer: photo,
        },
      },
    });
    expect(uploadRes.status()).toBe(201);
    const { upload } = (await uploadRes.json()) as {
      upload: { id: string; url: string; thumbUrl: string };
    };

    // User A can read both file and thumbnail
    expect((await pageA.request.get(upload.url)).status()).toBe(200);
    expect((await pageA.request.get(upload.thumbUrl)).status()).toBe(200);

    // User B gets 404 for both file and thumbnail
    expect((await pageB.request.get(upload.url)).status()).toBe(404);
    expect((await pageB.request.get(upload.thumbUrl)).status()).toBe(404);
  } finally {
    await contextA.close();
    await contextB.close();
  }
});
