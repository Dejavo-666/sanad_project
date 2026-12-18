import { expect, test, type Page } from '@playwright/test';
import { signUp } from './helpers';

async function createReadyGuide(
  page: Page,
  goal: string,
): Promise<{ projectId: string; guideId: string }> {
  const origin = new URL(page.url()).origin;
  const createResponse = await page.request.post(`${origin}/api/projects`, {
    data: {
      goal,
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

  await page.goto(`/en/projects/${projectId}`);
  const createButton = page.getByTestId('guide-create-button');
  await expect(createButton).toBeVisible({ timeout: 30_000 });
  await expect(createButton).toBeEnabled({ timeout: 30_000 });
  await createButton.click();
  const openButton = page.getByTestId('guide-open-button');
  await expect(openButton).toBeVisible({ timeout: 60_000 });
  await openButton.click();
  await expect(page).toHaveURL(
    new RegExp(`/en/projects/${projectId}/guide$`),
  );
  await expect(page.getByTestId('guide-page')).toBeVisible();

  const stateResponse = await page.request.get(
    `${origin}/api/projects/${projectId}/guides`,
  );
  expect(stateResponse.ok()).toBe(true);
  const state = (await stateResponse.json()) as {
    activeGuide: { id: string } | null;
  };
  return { projectId, guideId: state.activeGuide?.id ?? '' };
}

test('user B reuses a shared fix, asks for a fresh guide and reports the fix', async ({
  page,
}) => {
  test.setTimeout(240_000);

  await signUp(page, { locale: 'en' });
  await createReadyGuide(
    page,
    'Replace a leaking kitchen tap cartridge under the sink.',
  );

  // A new user with the same leak described in different words.
  await page.context().clearCookies();
  await signUp(page, { locale: 'en' });
  await createReadyGuide(
    page,
    'The kitchen faucet is dripping at the base of the spout.',
  );

  await expect(page.getByTestId('reused-badge')).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByTestId('reused-badge')).toContainText(
    /Based on a saved fix for the same problem/,
  );
  const viewLink = page.getByTestId('view-fix-link');
  await expect(viewLink).toBeVisible();
  const fixHref = await viewLink.getAttribute('href');
  expect(fixHref).toBeTruthy();

  await page.getByTestId('fresh-guide-button').click();
  await expect(page.getByTestId('reused-badge')).toHaveCount(0, {
    timeout: 60_000,
  });

  await page.goto(fixHref ?? '');
  await expect(page.getByTestId('fix-page')).toBeVisible({ timeout: 30_000 });
  await page.getByTestId('report-fix-button').click();
  await expect(page.getByText('This fix has been reported for review')).toBeVisible({
    timeout: 15_000,
  });
});
