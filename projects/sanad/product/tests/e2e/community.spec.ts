import fs from 'node:fs';
import path from 'node:path';
import { spawnSync, type ChildProcess } from 'node:child_process';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { resetEnvForTests } from '../../src/lib/env';
import {
  applyTestEnv,
  makeTempDataDir,
  seedSkillsAccounts,
  startSkillsServer,
  stopSkillsServer,
  waitForSkillsHealth,
} from './skills-helpers';
import { ownPort } from './own-port';
import { waitForForm } from './helpers';

const COMMUNITY_PORT = ownPort(3103);
const COMMUNITY_ORIGIN = `http://localhost:${COMMUNITY_PORT}`;
const PASSWORD = 'WorkshopPass123!';
const RANA_EMAIL = 'rana-community@example.com';
const OMAR_EMAIL = 'omar-community@example.com';
const HUDA_EMAIL = 'huda-community@example.com';

function communityMessages(locale: 'en' | 'ar'): Record<string, unknown> {
  return JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), 'messages', locale, 'community.json'),
      'utf8',
    ),
  ) as Record<string, unknown>;
}

function msg(locale: 'en' | 'ar', keyPath: string): string {
  let value: unknown = communityMessages(locale);
  for (const segment of keyPath.split('.')) {
    if (typeof value !== 'object' || value === null) return '';
    value = (value as Record<string, unknown>)[segment];
  }
  return typeof value === 'string' ? value : '';
}

function fixtureTexts(locale: 'en' | 'ar') {
  if (locale === 'ar') {
    return {
      title: 'استبدال خرطوشة خلاط المطبخ المسرّب',
      goal:
        'الجهة الساخنة تنقّط حتى وهي مغلقة، وأريد تغيير الخرطوشة بنفسي. أطفأت سخان الماء قبل البدء.',
      comment: 'ما مقاس الخرطوشة التي احتجتها، 35 أم 40 مم؟',
      notes: 'أُغلقت الوصلة ولا يوجد تسريب بعد عشر دقائق.',
      ranaDisplay: 'رنا للإصلاح',
      omarDisplay: 'عمر للإصلاح',
      ranaHandle: 'rana-fixes-ar',
      omarHandle: 'omar-fixes-ar',
    };
  }
  return {
    title: 'Replaced the leaking kitchen mixer cartridge',
    goal:
      'The hot side drips even when closed; I want to change the cartridge myself. I turned off the water heater before starting.',
    comment: 'Which cartridge size did you need, 35 or 40 mm?',
    notes: 'Closed the fitting and no leak after ten minutes.',
    ranaDisplay: 'Rana Fixes',
    omarDisplay: 'Omar Fixes',
    ranaHandle: 'rana-fixes-en',
    omarHandle: 'omar-fixes-en',
  };
}

async function signIn(
  page: Page,
  locale: 'en' | 'ar',
  email: string,
): Promise<void> {
  await page.goto(`/${locale}/sign-in`);
  await waitForForm(page);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(new RegExp(`/${locale}/home$`));
}

async function expectNoOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
}

async function seedProject(
  dataDir: string,
  userEmail: string,
  locale: 'en' | 'ar',
): Promise<{ projectId: string }> {
  const texts = fixtureTexts(locale);
  applyTestEnv(dataDir, COMMUNITY_ORIGIN);
  const scriptPath = path.join(process.cwd(), 'tests', 'e2e', 'community-seed.ts');
  const input = JSON.stringify({
    dataDir,
    origin: COMMUNITY_ORIGIN,
    userEmail,
    emails: [RANA_EMAIL, OMAR_EMAIL, HUDA_EMAIL],
    locale,
    texts: {
      title: texts.title,
      goal: texts.goal,
      notes: texts.notes,
    },
  });
  const result = spawnSync(
    process.execPath,
    [
      '--import',
      'tsx',
      '--conditions=react-server',
      scriptPath,
      input,
    ],
    { cwd: process.cwd(), encoding: 'utf8' },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(
      `Community seed failed: ${result.stderr.trim() || result.stdout.trim()}`,
    );
  }
  const marker = result.stdout
    .split('\n')
    .find((line) => line.startsWith('COMMUNITY_SEED_RESULT '));
  if (!marker) {
    throw new Error('Community seed did not report a project id.');
  }
  return JSON.parse(marker.slice('COMMUNITY_SEED_RESULT '.length)) as {
    projectId: string;
  };
}

for (const locale of ['en', 'ar'] as const) {
  test(`community sharing journey in ${locale}`, async ({ browser }, testInfo) => {
    test.setTimeout(360_000); // wf-ok: self-hosted multi-user community e2e journey
    const texts = fixtureTexts(locale);
    const dataDir = makeTempDataDir();
    applyTestEnv(dataDir, COMMUNITY_ORIGIN);
    let server: ChildProcess | null = null;
    const contexts: BrowserContext[] = [];
    try {
      await seedSkillsAccounts(dataDir, [
        { email: RANA_EMAIL, name: 'Rana Account', password: PASSWORD, role: 'user' },
        { email: OMAR_EMAIL, name: 'Omar Account', password: PASSWORD, role: 'user' },
        { email: HUDA_EMAIL, name: 'Huda Account', password: PASSWORD, role: 'admin' },
      ]);
      const { projectId } = await seedProject(dataDir, RANA_EMAIL, locale);

      server = startSkillsServer(dataDir, COMMUNITY_PORT);
      await waitForSkillsHealth(COMMUNITY_ORIGIN);

      const makePage = async () => {
        const context = await browser.newContext({
          baseURL: COMMUNITY_ORIGIN,
          viewport: testInfo.project.use.viewport ?? undefined,
        });
        contexts.push(context);
        return context.newPage();
      };

      const ranaPage = await makePage();
      await signIn(ranaPage, locale, RANA_EMAIL);
      await ranaPage.goto(`/${locale}/community/new?project=${projectId}`);
      const shareForm = ranaPage.getByTestId('share-form');
      await expect(shareForm).toBeVisible();
      await expect(ranaPage.getByTestId('share-title-input')).toHaveValue(
        texts.title,
      );

      for (const choice of ['description', 'afterPhotos']) {
        await ranaPage
          .getByTestId(`share-choice-${choice}`)
          .locator('xpath=ancestor::label')
          .click();
      }
      const preview = ranaPage.getByTestId('community-post-content');
      await expect(preview).toContainText(texts.goal);
      await expect(
        preview.locator('[data-section="afterPhotos"]'),
      ).toBeVisible();
      await expect(
        preview.locator('[data-section="beforePhotos"]'),
      ).toHaveCount(0);
      await ranaPage
        .locator('input[name="audience"][value="everyone"]')
        .locator('xpath=ancestor::label')
        .click();
      await expect(
        ranaPage.locator('input[name="audience"][value="everyone"]'),
      ).toBeChecked();
      await ranaPage
        .getByTestId('share-photo-check')
        .locator('xpath=ancestor::label')
        .click();
      await expect(ranaPage.getByTestId('share-photo-check')).toBeChecked();
      await expectNoOverflow(ranaPage);

      await ranaPage.getByTestId('share-submit-button').click();
      const profileForm = ranaPage.getByTestId('community-profile-form');
      await expect(profileForm).toBeVisible();
      await profileForm.getByTestId('profile-handle-input').fill(texts.ranaHandle);
      await profileForm
        .getByTestId('profile-display-name-input')
        .fill(texts.ranaDisplay);
      await profileForm
        .locator('input[name="visibility"][value="everyone"]')
        .locator('xpath=ancestor::label')
        .click();
      await profileForm.getByTestId('profile-save-button').click();
      const rulesPrompt = ranaPage.getByTestId('rules-prompt');
      await expect(rulesPrompt).toBeVisible();
      const createPostResponse = ranaPage.waitForResponse(
        (response) =>
          response.url().includes('/api/community/posts') &&
          !response.url().includes('/preview') &&
          response.request().method() === 'POST' &&
          response.status() === 201,
      );
      await rulesPrompt.getByTestId('rules-accept-button').click();
      const created = (await (await createPostResponse).json()) as {
        post: { id: string };
      };
      const postId = created.post.id;
      await expect(ranaPage.getByTestId('share-submitted')).toBeVisible();

      // Omar cannot open the pending post.
      const omarPage = await makePage();
      await signIn(omarPage, locale, OMAR_EMAIL);
      const pendingResponse = await omarPage.goto(
        `/${locale}/community/${postId}`,
      );
      expect(pendingResponse?.status()).toBe(404);

      // Huda (administrator) publishes it.
      const hudaPage = await makePage();
      await signIn(hudaPage, locale, HUDA_EMAIL);
      await hudaPage.goto(`/${locale}/community/${postId}`);
      await expect(hudaPage.getByTestId('admin-actions')).toBeVisible();
      const publishResponse = hudaPage.waitForResponse(
        (response) =>
          response.url().includes(`/api/community/posts/${postId}/publish`) &&
          response.request().method() === 'POST',
      );
      await hudaPage.getByTestId('admin-publish-button').click();
      expect((await publishResponse).status()).toBe(200);
      await expect(
        hudaPage.getByTestId('admin-actions').getByText(msg(locale, 'admin.published')),
      ).toBeVisible();

      // Omar sees it in the feed, likes, comments, follows, bookmarks and reports.
      await omarPage.goto(`/${locale}/community`);
      const feedCard = omarPage.getByTestId(`feed-post-${postId}`);
      await expect(feedCard).toBeVisible();
      await expect(feedCard).toContainText(texts.title);
      await expectNoOverflow(omarPage);
      await feedCard
        .locator(`a[href*="/community/${postId}"]`)
        .first()
        .click();
      await expect(omarPage).toHaveURL(new RegExp(`/${locale}/community/${postId}$`));
      await expect(omarPage.getByTestId('community-post-content')).toContainText(
        texts.title,
      );
      await expect(omarPage.getByTestId('community-post-content')).toContainText(
        texts.goal,
      );

      const likeResponse = omarPage.waitForResponse(
        (response) =>
          response.url().includes(`/api/community/posts/${postId}/react`) &&
          response.request().method() === 'POST',
      );
      await omarPage.getByTestId('post-like-button').click();
      expect((await likeResponse).status()).toBe(200);
      await expect(omarPage.getByTestId('post-like-button')).toHaveAttribute(
        'aria-pressed',
        'true',
      );

      await omarPage.getByTestId('comment-input').fill(texts.comment);
      await omarPage.getByTestId('comment-submit-button').click();
      const omarProfileForm = omarPage.getByTestId('community-profile-form');
      await expect(omarProfileForm).toBeVisible();
      await omarProfileForm
        .getByTestId('profile-handle-input')
        .fill(texts.omarHandle);
      await omarProfileForm
        .getByTestId('profile-display-name-input')
        .fill(texts.omarDisplay);
      await omarProfileForm
        .locator('input[name="visibility"][value="everyone"]')
        .locator('xpath=ancestor::label')
        .click();
      await omarProfileForm.getByTestId('profile-save-button').click();
      const omarRulesPrompt = omarPage.getByTestId('rules-prompt');
      await expect(omarRulesPrompt).toBeVisible();
      const commentResponse = omarPage.waitForResponse(
        (response) =>
          response.url().includes(`/api/community/posts/${postId}/comments`) &&
          response.request().method() === 'POST' &&
          response.status() === 201,
      );
      await omarRulesPrompt.getByTestId('rules-accept-button').click();
      expect((await commentResponse).status()).toBe(201);
      await expect(omarPage.getByTestId('comments-list')).toContainText(
        texts.comment,
      );

      const followResponse = omarPage.waitForResponse(
        (response) =>
          response.url().includes('/api/follows') &&
          response.request().method() === 'POST',
      );
      await omarPage.getByTestId('post-follow-button').click();
      expect((await followResponse).status()).toBe(200);
      await expect(omarPage.getByTestId('post-follow-button')).toHaveAttribute(
        'aria-pressed',
        'true',
      );

      const bookmarkResponse = omarPage.waitForResponse(
        (response) =>
          response.url().includes('/api/bookmarks') &&
          response.request().method() === 'POST',
      );
      await omarPage.getByTestId('post-bookmark-button').click();
      expect((await bookmarkResponse).status()).toBe(200);
      await expect(omarPage.getByTestId('post-bookmark-button')).toHaveAttribute(
        'aria-pressed',
        'true',
      );

      await omarPage.goto(`/${locale}/saved`);
      const savedSection = omarPage.getByTestId('saved-posts-section');
      await expect(savedSection).toBeVisible();
      await expect(savedSection).toContainText(texts.title);
      await expectNoOverflow(omarPage);

      await omarPage.goto(`/${locale}/community/${postId}`);
      await omarPage.getByTestId('post-report-button').click();
      const reportDialog = omarPage.locator('dialog[open]');
      await expect(reportDialog).toBeVisible();
      const reportResponse = omarPage.waitForResponse(
        (response) =>
          response.url().includes('/api/reports') &&
          response.request().method() === 'POST',
      );
      await omarPage.getByTestId('report-submit-button').click();
      expect((await reportResponse).status()).toBe(201);
      await expect(reportDialog).toContainText(msg(locale, 'report.sent'));
      await omarPage.keyboard.press('Escape');

      // Rana sees the activity count and the comment, then blocks Omar.
      await ranaPage.goto(`/${locale}/community`);
      const viewportWidth = testInfo.project.use.viewport?.width ?? 1280;
      if (viewportWidth >= 1024) {
        const badge = ranaPage.getByTestId('community-activity-badge');
        await expect(badge).toBeVisible();
        await expect(badge).toContainText(/[1-9١-٩]/);
      } else {
        const mobileBadge = ranaPage.getByTestId('community-activity-badge-mobile');
        await expect(mobileBadge).toBeVisible();
        await expect(mobileBadge).toContainText(/[1-9١-٩]/);
      }
      await ranaPage.goto(`/${locale}/community?tab=activity`);
      const activityList = ranaPage.getByTestId('activity-list');
      await expect(activityList).toBeVisible();
      await expect(activityList).toContainText(texts.omarDisplay);
      await expect(activityList).toContainText(texts.title);

      await ranaPage.goto(`/${locale}/community/${postId}`);
      await expect(ranaPage.getByTestId('comments-list')).toContainText(
        texts.comment,
      );
      await ranaPage.goto(`/${locale}/u/${texts.omarHandle}`);
      await expect(ranaPage.getByTestId('community-profile-page')).toBeVisible();
      await ranaPage.getByTestId('profile-block-button').click();
      const confirmDialog = ranaPage.locator('dialog[open]');
      await expect(confirmDialog).toBeVisible();
      const blockResponse = ranaPage.waitForResponse(
        (response) =>
          response.url().includes('/api/community/blocks') &&
          response.request().method() === 'POST',
      );
      await confirmDialog.getByRole('button', { name: msg(locale, 'profile.block') }).click();
      expect((await blockResponse).status()).toBe(200);
      await expect(
        ranaPage.getByTestId('profile-action-message'),
      ).toContainText(texts.omarDisplay);

      // Omar can no longer see the post, its comments or Rana's profile.
      await omarPage.goto(`/${locale}/community`);
      await expect(omarPage.getByTestId(`feed-post-${postId}`)).toHaveCount(0);
      const blockedPostResponse = await omarPage.goto(
        `/${locale}/community/${postId}`,
      );
      expect(blockedPostResponse?.status()).toBe(404);
      await omarPage.goto(`/${locale}/u/${texts.ranaHandle}`);
      await expect(omarPage.getByTestId('profile-hidden')).toBeVisible();
      await expect(omarPage.getByTestId('profile-hidden')).toContainText(
        msg(locale, 'profile.hidden'),
      );

      const axe = await new AxeBuilder({ page: ranaPage }).analyze();
      const blocking = axe.violations.filter(
        (violation) =>
          violation.impact === 'serious' || violation.impact === 'critical',
      );
      expect(blocking).toEqual([]);
    } finally {
      if (server) {
        await stopSkillsServer(server);
      }
      for (const context of contexts) {
        await context.close();
      }
      resetEnvForTests();
    }
  });
}
