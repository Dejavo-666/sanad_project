import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { createSmallJpeg } from '../fixtures/uploads';
import { signUp } from './helpers';

test.describe.configure({ timeout: 180_000 });

type SearchTexts = {
  locale: 'en' | 'ar';
  projectTitle: string;
  projectGoal: string;
  noResultsQuery: string;
  nothingMatched: RegExp;
  understoodPrefix: string;
  askExpert: string;
  startProject: string;
};

const EN_TEXTS: SearchTexts = {
  locale: 'en',
  projectTitle: 'My Bosch WAN28281GB shows E18 and will not drain',
  projectGoal:
    'My Bosch WAN28281GB shows E18 and stops with water still in the drum. The drain pump filter is blocked.',
  noResultsQuery: 'WAN99999ZZ',
  nothingMatched: /Nothing matched/,
  understoodPrefix: 'We understood:',
  askExpert: 'Ask the AI expert',
  startProject: 'Start a project',
};

const AR_TEXTS: SearchTexts = {
  locale: 'ar',
  projectTitle: 'غسالتي بوش WAN28281GB تعطي خطأ E18 ولا تصرف الماء',
  projectGoal:
    'غسالتي بوش WAN28281GB تعطي خطأ E18 وتتوقف والماء ما زال في الحوض. فلتر مضخة التصريف مسدود.',
  noResultsQuery: 'WAN99999ZZ',
  nothingMatched: /لم نجد نتائج/,
  understoodPrefix: 'فهمنا:',
  askExpert: 'اسأل الخبير الذكي',
  startProject: 'ابدأ مشروعاً',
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

async function createProject(
  page: Page,
  texts: SearchTexts,
): Promise<string> {
  const origin = new URL(page.url()).origin;
  const response = await page.request.post(`${origin}/api/projects`, {
    data: {
      title: texts.projectTitle,
      goal: texts.projectGoal,
      kind: 'repair',
      categorySlug: 'appliances',
    },
    headers: { origin },
  });
  expect(response.status()).toBe(201);
  const payload = (await response.json()) as { project: { id: string } };
  return payload.project.id;
}

async function tabToLinkWithText(page: Page, text: string): Promise<void> {
  for (let attempt = 0; attempt < 90; attempt += 1) {
    await page.keyboard.press('Tab');
    const reached = await page.evaluate((needle) => {
      const active = document.activeElement;
      return (
        active instanceof HTMLAnchorElement &&
        (active.textContent ?? '').includes(needle)
      );
    }, text);
    if (reached) return;
  }
  throw new Error(`Could not tab to a result link containing "${text}"`);
}

async function runSearchFlow(page: Page, texts: SearchTexts) {
  const { locale } = texts;
  await signUp(page, { locale });
  const projectId = await createProject(page, texts);

  // Keyboard-only journey from a top-bar/side menu search box to a result.
  await page.goto(`/${locale}/projects`);
  const box = page.locator('[role="combobox"]:visible');
  await expect(box).toHaveCount(1);
  await box.focus();
  await page.keyboard.type('WAN28281');
  await expect(box).toHaveAttribute('aria-expanded', 'true');
  const listbox = page.getByRole('listbox');
  await expect(listbox).toBeVisible();
  const matchingOption = listbox
    .getByRole('option')
    .filter({ hasText: texts.projectTitle })
    .first();
  await expect(matchingOption).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(box).toHaveAttribute('aria-activedescendant', /.+/);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/search\?q=/);
  await expect(page.getByTestId('search-page')).toBeVisible();

  const resultLink = page
    .getByTestId('search-result-link')
    .filter({ hasText: texts.projectTitle })
    .first();
  await expect(resultLink).toBeVisible();
  await tabToLinkWithText(page, texts.projectTitle);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`/${locale}/projects/${projectId}$`));
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    texts.projectTitle,
  );

  // History stays in localStorage and can be cleared.
  const historyBefore = await page.evaluate(() =>
    window.localStorage.getItem('sanad.search.history'),
  );
  expect(historyBefore).toContain(texts.projectTitle);

  // Photo search with the scripted fixture, then edit a chip (word search only).
  await page.goto(`/${locale}/search`);
  await expect(page.getByTestId('search-history')).toBeVisible();
  await expectAccessibleAndNoOverflow(page);
  await page.getByTestId('search-history-clear').click();
  await expect(page.getByTestId('search-history')).toHaveCount(0);
  expect(
    await page.evaluate(() =>
      window.localStorage.getItem('sanad.search.history'),
    ),
  ).toBeNull();

  const photo = await createSmallJpeg(180, 120, { r: 30, g: 90, b: 120 });
  await page.getByTestId('upload-file-input').setInputFiles([
    { name: 'rating-plate.jpg', mimeType: 'image/jpeg', buffer: photo },
  ]);
  await expect(page.getByTestId('photo-understood')).toBeVisible({
    timeout: 60_000,
  });
  await expect(page.getByTestId('photo-code-chip-0')).toHaveValue(
    'WAN28281GB',
  );
  await expect(page.getByTestId('photo-understood-line')).toContainText(
    texts.understoodPrefix,
  );
  await expect(
    page.getByTestId('photo-understood-line').locator('bdi'),
  ).toHaveText('WAN28281GB');
  const photoResults = page.getByTestId('photo-search-results');
  await expect(photoResults).toContainText(texts.projectTitle, {
    timeout: 30_000,
  });

  const wordChip = page.getByTestId('photo-word-chip-0');
  await expect(wordChip).toBeVisible();
  const rerun = page.waitForResponse(
    (response) =>
      response.url().includes('/api/search?') &&
      response.url().includes('wordsOnly=1') &&
      response.request().method() === 'GET',
  );
  await wordChip.fill('E18 drain pump filter');
  await rerun;
  await expect(photoResults).toContainText(texts.projectTitle);

  // No-results path with both links filled in.
  await page.goto(
    `/${locale}/search?q=${encodeURIComponent(texts.noResultsQuery)}`,
  );
  const noResults = page.getByTestId('search-no-results');
  await expect(noResults).toBeVisible();
  await expect(noResults).toContainText(texts.nothingMatched);
  const expertLink = noResults.getByTestId('search-no-results-expert');
  const projectLink = noResults.getByTestId('search-no-results-project');
  await expect(expertLink).toContainText(texts.askExpert);
  await expect(projectLink).toContainText(texts.startProject);
  await expect(expertLink).toHaveAttribute(
    'href',
    new RegExp(`/${locale}/expert\\?text=`),
  );
  await expect(projectLink).toHaveAttribute(
    'href',
    new RegExp(`/${locale}/projects/new\\?text=`),
  );

  await expertLink.click();
  await expect(page).toHaveURL(new RegExp(`/${locale}/expert\\?text=`));
  await expect(page.getByTestId('expert-message-input')).toHaveValue(
    texts.noResultsQuery,
  );

  await page.goto(
    `/${locale}/search?q=${encodeURIComponent(texts.noResultsQuery)}`,
  );
  await expect(page.getByTestId('search-no-results')).toBeVisible();
  await page.getByTestId('search-no-results-project').click();
  await expect(page).toHaveURL(new RegExp(`/${locale}/projects/new\\?text=`));
  await expect(page.locator('textarea[name="goal"]')).toHaveValue(
    texts.noResultsQuery,
  );
}

for (const texts of [EN_TEXTS, AR_TEXTS]) {
  test(
    `${texts.locale === 'en' ? 'English' : 'Arabic'} search: keyboard result, photo search and no-results path`,
    async ({ page }) => {
      await runSearchFlow(page, texts);
    },
  );
}
