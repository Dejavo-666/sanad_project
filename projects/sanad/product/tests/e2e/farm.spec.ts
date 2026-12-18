import { expect, test } from '@playwright/test';
import { signUp } from './helpers';

test('Arabic phone: 50 x 100 m olive field from a well through the wizard to the drawing, materials and guide @workspace-phone', async ({
  page,
}) => {
  test.setTimeout(180_000);
  await signUp(page, { locale: 'ar' });
  const origin = new URL(page.url()).origin;
  const createResponse = await page.request.post(`${origin}/api/projects`, {
    data: {
      goal: 'تصميم ري بالتنقيط لحقل زيتون مساحته 50 في 100 متر.',
      kind: 'grow',
      categorySlug: 'agriculture',
    },
    headers: { origin },
  });
  expect(createResponse.status()).toBe(201);
  const created = (await createResponse.json()) as { project: { id: string } };
  const projectId = created.project.id;

  await page.goto(`/ar/projects/${projectId}`);
  await expect(page.getByTestId('farm-planner')).toBeVisible({
    timeout: 30_000,
  });

  await page.getByTestId('farm-length').fill('100');
  await page.getByTestId('farm-width').fill('50');
  await page.getByTestId('farm-next').click();

  await expect(page.getByTestId('farm-step-height')).toBeVisible();
  await page.getByTestId('farm-next').click();

  await expect(page.getByTestId('farm-step-source')).toBeVisible();
  await page.getByTestId('farm-source').selectOption('well');
  await page.getByTestId('farm-next').click();

  await expect(page.getByTestId('farm-step-flow')).toBeVisible();
  await page.getByTestId('farm-flow').fill('5');
  await page.getByTestId('farm-next').click();

  await expect(page.getByTestId('farm-step-pressure')).toBeVisible();
  await page.getByTestId('farm-next').click();

  await expect(page.getByTestId('farm-step-quality')).toBeVisible();
  await page.getByTestId('farm-quality').selectOption('good');
  await page.getByTestId('farm-next').click();

  await expect(page.getByTestId('farm-step-crop')).toBeVisible();
  await page.getByTestId('farm-crop').selectOption('olives');
  await page.getByTestId('farm-next').click();

  await expect(page.getByTestId('farm-step-soil')).toBeVisible();
  await page.getByTestId('farm-next').click();

  await expect(page.getByTestId('farm-step-method')).toBeVisible();
  await page.getByTestId('farm-method').selectOption('auto');
  await page.getByTestId('farm-next').click();

  await expect(page.getByTestId('farm-step-hours')).toBeVisible();
  await page.getByTestId('farm-hours').fill('10');
  await page.getByTestId('farm-next').click();

  await expect(page.getByTestId('farm-step-eto')).toBeVisible();
  await page.getByTestId('farm-eto-choice').selectOption('mild');
  await page.getByTestId('farm-calculate').click();

  await expect(page.getByTestId('farm-result')).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByTestId('farm-preliminary-notice')).toContainText(
    'تصميم أولي',
  );
  await expect(page.getByTestId('farm-layout')).toBeVisible();
  await expect(page.getByTestId('farm-drawing-svg')).toBeVisible();
  await expect(page.getByTestId('farm-layout-table')).toBeVisible();
  await expect(page.getByTestId('farm-bom')).toBeVisible();
  await expect(page.getByTestId('farm-bom-item-emitters')).toBeVisible();

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);

  await page.getByTestId('farm-start-guide').click();
  const openGuide = page.getByTestId('farm-open-guide');
  await expect(openGuide).toBeVisible({ timeout: 60_000 });
  await openGuide.click();
  await expect(page).toHaveURL(
    new RegExp(`/ar/projects/${projectId}/guide$`),
  );
  await expect(page.getByTestId('guide-page')).toBeVisible();
});
