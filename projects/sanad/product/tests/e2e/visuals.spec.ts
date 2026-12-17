import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { createSmallJpeg } from '../fixtures/uploads';
import { signUp } from './helpers';

type ReadyGuide = {
  projectId: string;
  guideId: string;
  steps: Array<{ key: string; title: string }>;
};

async function expectNoOverflow(page: Page) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
  const axeResults = await new AxeBuilder({ page }).analyze();
  const blocking = axeResults.violations.filter(
      (violation) =>
        violation.impact === 'serious' || violation.impact === 'critical',
    );
  expect(blocking).toEqual([]);
}

async function createReadyGuide(
  page: Page,
  options: {
    locale: 'en' | 'ar';
    goal: string;
    attachPhoto?: boolean;
  },
): Promise<ReadyGuide> {
  await signUp(page, { locale: options.locale });
  const origin = new URL(page.url()).origin;
  const createResponse = await page.request.post(`${origin}/api/projects`, {
    data: {
      goal: options.goal,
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

  if (options.attachPhoto) {
    const photo = await createSmallJpeg(320, 240);
    const uploadResponse = await page.request.post(`${origin}/api/uploads`, {
      headers: { origin },
      multipart: {
        file: {
          name: 'under-sink.jpg',
          mimeType: 'image/jpeg',
          buffer: photo,
        },
      },
    });
    expect(uploadResponse.status()).toBe(201);
    const uploaded = (await uploadResponse.json()) as {
      upload: { id: string };
    };
    const attachResponse = await page.request.post(
      `${origin}/api/projects/${projectId}/uploads`,
      {
        data: { uploadIds: [uploaded.upload.id] },
        headers: { origin },
      },
    );
    expect(attachResponse.ok()).toBe(true);
  }

  await page.goto(`/${options.locale}/projects/${projectId}`);
  const createButton = page.getByTestId('guide-create-button');
  await expect(createButton).toBeVisible({ timeout: 30_000 });
  await expect(createButton).toBeEnabled({ timeout: 30_000 });
  await createButton.click();
  const openButton = page.getByTestId('guide-open-button');
  await expect(openButton).toBeVisible({ timeout: 60_000 });
  await openButton.click();
  await expect(page).toHaveURL(
    new RegExp(`/${options.locale}/projects/${projectId}/guide$`),
  );

  const stateResponse = await page.request.get(
    `${origin}/api/projects/${projectId}/guides`,
  );
  expect(stateResponse.ok()).toBe(true);
  const state = (await stateResponse.json()) as {
    activeGuide: { id: string; content: { steps: Array<{ key: string; title: string }> } } | null;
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

test('English desktop: a step shows its diagram, label and the make-all-pictures action', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Desktop visuals flow');
  const ready = await createReadyGuide(page, {
    locale: 'en',
    goal: 'Replace the leaking kitchen tap cartridge under the sink.',
  });
  const firstStep = ready.steps[0]!;
  await page.goto(
    `/en/projects/${ready.projectId}/guide/step/${encodeURIComponent(firstStep.key)}`,
  );
  await expect(page.getByTestId('step-page')).toBeVisible();

  await expect(page.getByTestId('step-visuals')).toBeVisible();
  const diagram = page.getByTestId('visual-card-diagram').first();
  await expect(diagram).toBeVisible({ timeout: 60_000 });
  await expect(diagram).toContainText('Diagram');
  await expect(diagram.getByTestId('visual-diagram')).toBeVisible();
  await expect(diagram.locator('svg[role="img"]')).toBeVisible();
  await expect(diagram.locator('svg title')).not.toHaveText('');
  await expect(diagram.locator('svg desc')).not.toHaveText('');
  await expect(page.getByText('Your photo. Marks were placed by AI and can be slightly off.')).toHaveCount(0);

  const makeAll = page.getByTestId('make-all-visuals-button');
  await expect(makeAll).toBeVisible();
  await expect(makeAll).toHaveText('Make pictures for all steps');
  await expectNoOverflow(page);
});

test('Arabic phone: an annotated photo fits 375px and a wrong mark can be hidden', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'phone', 'Phone visuals flow at 375px');
  const ready = await createReadyGuide(page, {
    locale: 'ar',
    goal: 'استبدال خرطوشة حنفية المطبخ التي تسرّب الماء تحت الحوض.',
    attachPhoto: true,
  });
  const firstStep = ready.steps[0]!;
  await page.goto(
    `/ar/projects/${ready.projectId}/guide/step/${encodeURIComponent(firstStep.key)}`,
  );
  await expect(page.getByTestId('step-page')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByTestId('step-visuals')).toBeVisible();

  const photo = page.getByTestId('visual-annotated-photo');
  await expect(photo).toBeVisible({ timeout: 60_000 });
  await expect(photo).toContainText(
    'صورتك. وضع الذكاء الاصطناعي العلامات وقد تكون غير دقيقة قليلاً.',
  );
  await expect(photo.locator('img')).toBeVisible();
  await expect(page.getByTestId('annotated-photo-legend')).toContainText(
    'الجزء المطلوب',
  );
  await expect(photo.locator('svg rect[data-mark-index="0"]')).toHaveCount(1);

  await expectNoOverflow(page);

  await page.getByTestId('hide-mark-0').click();
  await expect(photo.locator('[data-legend-mark="0"]')).toHaveCount(0);
  await expect(photo.locator('svg rect[data-mark-index="0"]')).toHaveCount(0);
  await expect(photo.locator('svg rect[data-mark-index="1"]')).toHaveCount(1);
  await expectNoOverflow(page);
});
