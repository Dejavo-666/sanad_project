import fs from 'node:fs';
import path from 'node:path';
import type { ChildProcess } from 'node:child_process';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { eq } from 'drizzle-orm';
import { closeDb, getDb } from '../../src/db/client';
import * as schema from '../../src/db/schema';
import { resetEnvForTests } from '../../src/lib/env';
import { createProject, addProjectUploads } from '../../src/modules/projects/service';
import { completeProject, setProjectPhotoRole } from '../../src/modules/records/service';
import { createUpload } from '../../src/modules/uploads/service';
import { createSmallJpeg } from '../fixtures/uploads';
import {
  applyTestEnv,
  makeTempDataDir,
  seedSkillsAccounts,
  startSkillsServer,
  stopSkillsServer,
  waitForSkillsHealth,
} from './skills-helpers';

const COMMUNITY_PORT = 3103;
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
      goal: 'الجهة الساخنة تنقّط حتى وهي مغلقة، وأريد تغيير الخرطوشة بنفسي.',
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
    goal: 'The hot side drips even when closed; I want to change the cartridge myself.',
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
  const db = await getDb();
  try {
    for (const email of [RANA_EMAIL, OMAR_EMAIL, HUDA_EMAIL]) {
      await db
        .update(schema.userProfiles)
        .set({ locale })
        .where(
          eq(
            schema.userProfiles.userId,
            (
              await db
                .select({ id: schema.user.id })
                .from(schema.user)
                .where(eq(schema.user.email, email))
                .limit(1)
            )[0]?.id ?? '',
          ),
        );
    }
    const [userRow] = await db
      .select({ id: schema.user.id })
      .from(schema.user)
      .where(eq(schema.user.email, userEmail))
      .limit(1);
    if (!userRow) throw new Error(`Seed user ${userEmail} was not found.`);
    const project = await createProject(
      userRow.id,
      {
        goal: texts.goal,
        kind: 'repair',
        categorySlug: 'plumbing',
        title: texts.title,
      },
      { db },
    );
    const before = await createUpload(
      {
        userId: userRow.id,
        data: await createSmallJpeg(160, 120, { r: 194, g: 65, b: 12 }),
        originalName: 'mixer-before.jpg',
      },
      { db },
    );
    const after = await createUpload(
      {
        userId: userRow.id,
        data: await createSmallJpeg(160, 120, { r: 11, g: 85, b: 99 }),
        originalName: 'mixer-after.jpg',
      },
      { db },
    );
    await addProjectUploads(userRow.id, project.id, [before.id, after.id], { db });
    await setProjectPhotoRole(userRow.id, project.id, before.id, 'before', { db });
    await setProjectPhotoRole(userRow.id, project.id, after.id, 'after', { db });
    await completeProject(
      userRow.id,
      project.id,
      {
        outcome: 'solved',
        notes: texts.notes,
        problems: [texts.goal],
        toolsUsed: [{ name: 'Hex key', size: '2.5 mm' }],
        partsUsed: [
          {
            name: 'Cartridge 35 mm',
            quantity: '1',
            spec: '35 mm ceramic',
          },
        ],
      },
      { db },
    );
    return { projectId: project.id };
  } finally {
    await closeDb();
    resetEnvForTests();
  }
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
      const createPostResponse = ranaPage.waitForResponse(
        (response) =>
          response.url().includes('/api/community/posts') &&
          !response.url().includes('/preview') &&
          response.request().method() === 'POST' &&
          response.status() === 201,
      );
      await profileForm.getByTestId('profile-save-button').click();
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
      const commentResponse = omarPage.waitForResponse(
        (response) =>
          response.url().includes(`/api/community/posts/${postId}/comments`) &&
          response.request().method() === 'POST' &&
          response.status() === 201,
      );
      await omarProfileForm.getByTestId('profile-save-button').click();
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
