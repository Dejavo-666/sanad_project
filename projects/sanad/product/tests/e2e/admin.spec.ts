import crypto from 'node:crypto';
import type { ChildProcess } from 'node:child_process';
import { eq } from 'drizzle-orm';
import { expect, test, type BrowserContext } from '@playwright/test';
import * as schema from '../../src/db/schema';
import { resetEnvForTests } from '../../src/lib/env';
import {
  ADMIN_EMAIL,
  ADMIN_ORIGIN,
  ADMIN_PORT,
  GROUP_NAMES,
  INTRO_TEXT,
  LEARNER_EMAIL,
  LIMIT_USER_EMAIL,
  MEMBER_EMAIL,
  MEMBER_NAMES,
  OBJECTIVES,
  OWNER_EMAIL,
  OWNER_NAMES,
  PASSWORD,
  TITLES,
  ammanMonthKey,
  fillMessage,
  freeGuidesLimit,
  makePage,
  planIds,
  signIn,
  withSeedDb,
} from './admin-helpers';
import {
  applyTestEnv,
  makeTempDataDir,
  message,
  seedSkillsAccounts,
  startSkillsServer,
  stopSkillsServer,
  waitForSkillsHealth,
} from './skills-helpers';

for (const locale of ['en', 'ar'] as const) {
  test(`administrator creates, reviews, publishes and a user reads a lesson in ${locale}`, async ({
    browser,
  }, testInfo) => {
    test.skip(testInfo.project.name === 'tablet', 'The admin studio flow runs at phone and desktop sizes.'); // wf-ok: brief requires desktop and phone only
    test.setTimeout(300_000); // wf-ok: self-hosted studio lesson review browser journey
    const dataDir = makeTempDataDir();
    const contexts: BrowserContext[] = [];
    let server: ChildProcess | null = null;
    try {
      applyTestEnv(dataDir, ADMIN_ORIGIN);
      await seedSkillsAccounts(dataDir, [
        { email: ADMIN_EMAIL, name: 'Laila Admin', password: PASSWORD, role: 'admin' },
        { email: LEARNER_EMAIL, name: 'Layla Learner', password: PASSWORD, role: 'user' },
      ]);
      await withSeedDb(dataDir, async (db) => {
        for (const email of [ADMIN_EMAIL, LEARNER_EMAIL]) {
          const [row] = await db
            .select({ id: schema.user.id })
            .from(schema.user)
            .where(eq(schema.user.email, email))
            .limit(1);
          if (!row) throw new Error(`Seeded account ${email} is missing.`);
          await db
            .update(schema.userProfiles)
            .set({ locale })
            .where(eq(schema.userProfiles.userId, row.id));
        }
      });
      server = startSkillsServer(dataDir, ADMIN_PORT);
      await waitForSkillsHealth(ADMIN_ORIGIN);

      const adminPage = await makePage(browser, contexts, testInfo);
      const learnerPage = await makePage(browser, contexts, testInfo);
      await signIn(adminPage, locale, ADMIN_EMAIL);
      await signIn(learnerPage, locale, LEARNER_EMAIL);

      await adminPage.goto(`/${locale}/admin/content/new`);
      const form = adminPage.getByTestId('studio-new-form');
      await expect(form).toBeVisible();
      await form.getByLabel(message(locale, 'form.kind', 'studio')).selectOption('lesson');
      await form.getByLabel(message(locale, 'form.field', 'studio')).selectOption('automotive');
      await form.getByLabel(message(locale, 'form.module', 'studio')).selectOption('auto-l1-basics');
      await form
        .getByLabel(message(locale, 'form.titleEn', 'studio'))
        .fill(TITLES.en);
      await form
        .getByLabel(message(locale, 'form.titleAr', 'studio'))
        .fill(TITLES.ar);
      const objectivesEnLabel = fillMessage(locale, 'form.objectivesIn', 'studio', {
        language: message(locale, 'review.english', 'studio'),
      });
      const objectivesArLabel = fillMessage(locale, 'form.objectivesIn', 'studio', {
        language: message(locale, 'review.arabic', 'studio'),
      });
      await form
        .getByLabel(objectivesEnLabel)
        .fill(OBJECTIVES.en.join('\n'));
      await form
        .getByLabel(objectivesArLabel)
        .fill(OBJECTIVES.ar.join('\n'));

      await form.getByRole('button', { name: message(locale, 'form.add', 'studio') }).click();
      await expect(adminPage.getByTestId('studio-batch-list')).toBeVisible();
      const startButton = adminPage
        .getByTestId('studio-batch-list')
        .getByRole('button', { name: message(locale, 'form.start', 'studio') });
      const [createResponse] = await Promise.all([
        adminPage.waitForResponse(
          (response) =>
            response.url().endsWith('/api/admin/content') &&
            response.request().method() === 'POST',
        ),
        startButton.click(),
      ]);
      expect(createResponse.status()).toBe(201);
      await expect(adminPage.getByTestId('studio-started')).toBeVisible();

      let pieceId = '';
      let pieceSlug = '';
      await expect
        .poll(
          async () => {
            const response = await adminPage.request.get(
              `${ADMIN_ORIGIN}/api/admin/content?tab=pieces&status=review`,
            );
            if (!response.ok()) return 0;
            const payload = (await response.json()) as {
              items?: Array<{
                piece: {
                  id: string;
                  slug: string;
                  status: string;
                  brief?: { title?: { en?: string } };
                };
              }>;
            };
            const match = payload.items?.find(
              (item) => item.piece.brief?.title?.en === TITLES.en && item.piece.status === 'review',
            );
            if (!match) return 0;
            pieceId = match.piece.id;
            pieceSlug = match.piece.slug;
            return 1;
          },
          { timeout: 90_000 },
        )
        .toBe(1);

      await adminPage.goto(`/${locale}/admin/content/${pieceId}`);
      await expect(adminPage.getByTestId('studio-piece-detail')).toBeVisible();
      await expect(adminPage.getByTestId('studio-piece-detail')).toContainText(INTRO_TEXT.en);
      await expect(adminPage.getByTestId('studio-piece-detail')).toContainText(INTRO_TEXT.ar);
      const publishButton = adminPage
        .getByTestId('studio-review-actions')
        .getByRole('button', { name: message(locale, 'review.publish', 'studio') });
      const [publishResponse] = await Promise.all([
        adminPage.waitForResponse(
          (response) =>
            response.url().includes(`/api/admin/content/${pieceId}`) &&
            response.request().method() === 'POST',
        ),
        publishButton.click(),
      ]);
      expect(publishResponse.status()).toBe(200);
      await expect(adminPage.getByTestId('studio-piece-detail')).toContainText(
        message(locale, 'status.published', 'studio'),
      );

      // A published lesson has one address: its library link opens the academy lesson page.
      await learnerPage.goto(`/${locale}/library/${pieceSlug}`);
      await expect(learnerPage).toHaveURL(new RegExp(`/${locale}/academy/lesson/${pieceSlug}$`));
      await expect(
        learnerPage.getByRole('heading', { level: 1, name: TITLES[locale] }),
      ).toBeVisible();
      const lessonBody = learnerPage.locator('main');
      await expect(lessonBody).toContainText(INTRO_TEXT[locale]);
      await expect(lessonBody).toContainText(message(locale, 'trust.general_ai', 'ui'));
      await expect(learnerPage.getByTestId('lesson-quiz')).toBeVisible();
    } finally {
      if (server) await stopSkillsServer(server);
      for (const context of contexts) await context.close();
      resetEnvForTests();
    }
  });
}

test('Arabic limit notice, plans page and free safety features at the limit', async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000); // wf-ok: self-hosted plans limit browser journey in Arabic
  const locale = 'ar' as const;
  const dataDir = makeTempDataDir();
  const contexts: BrowserContext[] = [];
  let server: ChildProcess | null = null;
  const projectId = crypto.randomUUID();
  try {
    await seedSkillsAccounts(dataDir, [
      { email: LIMIT_USER_EMAIL, name: 'ليلى الحدود', password: PASSWORD, role: 'user' },
    ]);
    await withSeedDb(dataDir, async (db) => {
      const [account] = await db
        .select({ id: schema.user.id })
        .from(schema.user)
        .where(eq(schema.user.email, LIMIT_USER_EMAIL))
        .limit(1);
      if (!account) throw new Error('Limit user missing.');
      await db
        .update(schema.userProfiles)
        .set({ locale: 'ar', city: 'عمّان' })
        .where(eq(schema.userProfiles.userId, account.id));
      const now = new Date();
      await db.insert(schema.projects).values({
        id: projectId,
        userId: account.id,
        title: 'فحص خرطوشة خلاط المطبخ',
        goal:
          'الجهة الساخنة من خلاط المطبخ تنقّط حتى وهي مغلقة، وأريد أن أعرف كيف أفحص الخرطوشة قبل الاستبدال.',
        categorySlug: 'plumbing',
        kind: 'repair',
        status: 'ready',
      });
      const identificationId = crypto.randomUUID();
      await db.insert(schema.identifications).values({
        id: identificationId,
        projectId,
        version: 1,
        status: 'confirmed',
        confirmedByUserAt: now,
        result: {
          itemType: 'Kitchen mixer tap',
          attributes: [
            {
              key: 'manufacturer',
              label: 'Manufacturer',
              value: 'Grohe',
              confidence: 95,
              basis: 'read_from_label',
              evidence: 'The label under the lever',
            },
            {
              key: 'model',
              label: 'Model',
              value: 'Eurosmart 33296002',
              confidence: 92,
              basis: 'read_from_label',
              evidence: 'The label under the lever',
            },
          ],
          candidates: [
            { name: 'Kitchen mixer tap', confidence: 92, reasons: [], against: [] },
          ],
          possibleFaults: [],
          needed: [],
          enoughToProceed: true,
          reasonIfNot: null,
          safetyNow: null,
          confirmedWithDoubt: false,
          selectedCandidate: 'Kitchen mixer tap',
        },
        createdAt: now,
        updatedAt: now,
      });
      await db
        .update(schema.projects)
        .set({ confirmedIdentificationId: identificationId, status: 'ready', updatedAt: now })
        .where(eq(schema.projects.id, projectId));
      await db.insert(schema.projectEvents).values({
        id: crypto.randomUUID(),
        projectId,
        type: 'risk_assessed',
        data: {
          kind: 'risk_assessment',
          version: 1,
          projectId,
          level: 'low',
          ruleLevel: 'low',
          aiLevel: null,
          aiAvailable: true,
          reasons: [],
          hazards: [],
          requirements: [],
          checklist: [],
          missingInformation: [],
          ruleIds: [],
          matchedRuleIds: [],
          professional: null,
          assessedAt: now.toISOString(),
        },
        createdAt: now,
      });
      await db.insert(schema.usageCounters).values({
        id: crypto.randomUUID(),
        userId: account.id,
        metric: 'guides',
        period: ammanMonthKey(now),
        used: freeGuidesLimit(),
        createdAt: now,
        updatedAt: now,
      });
    });

    server = startSkillsServer(dataDir, ADMIN_PORT);
    await waitForSkillsHealth(ADMIN_ORIGIN);
    const userPage = await makePage(browser, contexts, testInfo);
    await signIn(userPage, locale, LIMIT_USER_EMAIL);

    await userPage.goto(`/${locale}/projects/${projectId}`);
    await expect(userPage.getByTestId('guide-section')).toBeVisible();
    const createButton = userPage.getByTestId('guide-create-button');
    await expect(createButton).toBeEnabled();
    const [limitResponse] = await Promise.all([
      userPage.waitForResponse(
        (response) =>
          response.url().includes(`/api/projects/${projectId}/guides`) &&
          response.request().method() === 'POST',
      ),
      createButton.click(),
    ]);
    expect(limitResponse.status()).toBe(429);
    const details = (await limitResponse.json()) as {
      error?: { details?: { metric?: string; resetsAt?: string } };
    };
    expect(details.error?.details?.metric).toBe('guides');
    const notice = userPage.getByTestId('limit-notice');
    await expect(notice).toBeVisible();
    await expect(notice).toHaveAttribute('data-metric', 'guides');
    await expect(notice).toContainText(message('ar', 'limit.title.guides', 'plans'));
    const time = notice.locator('time');
    await expect(time).toBeVisible();
    expect(await time.getAttribute('datetime')).toBe(details.error?.details?.resetsAt);

    await notice
      .getByRole('link', { name: message('ar', 'limit.seePlans', 'plans') })
      .click();
    await expect(userPage).toHaveURL(/\/ar\/plans$/);
    const plansPage = userPage.getByTestId('plans-page');
    await expect(plansPage).toBeVisible();
    for (const id of planIds()) {
      await expect(userPage.getByTestId(`plan-card-${id}`)).toBeVisible();
    }
    await expect(plansPage).toContainText(message('ar', 'page.priceNotSet', 'plans'));
    await expect(plansPage).toContainText(message('ar', 'page.noPayment', 'plans'));
    await expect(plansPage).toContainText(message('ar', 'page.perPersonNote', 'plans'));

    await userPage.goto('/ar/academy/lesson/auto-main-car-parts');
    await expect(userPage).toHaveURL(/\/ar\/academy\/lesson\/auto-main-car-parts$/);
    await expect(userPage.getByTestId('lesson-quiz')).toBeVisible();

    await userPage.goto(`/ar/projects/${projectId}`);
    const safetyCard = userPage.locator('#project-safety').getByTestId('safety-emergency-card');
    await expect(safetyCard.getByTestId('emergency-box')).toBeVisible();
    // The Stop button and its emergency numbers must open at any limit too.
    await userPage.getByTestId('stop-button').first().click();
    const stopDialog = userPage.getByRole('dialog');
    await expect(stopDialog.getByTestId('emergency-box')).toBeVisible();
    await expect(stopDialog.getByTestId('emergency-box')).toHaveAttribute('data-country', 'JO');
  } finally {
    if (server) await stopSkillsServer(server);
    for (const context of contexts) await context.close();
    resetEnvForTests();
  }
});

for (const locale of ['en', 'ar'] as const) {
  test(`group owner invites, member joins and agrees, then leaves in ${locale}`, async ({
    browser,
  }, testInfo) => {
    test.skip(testInfo.project.name === 'tablet', 'The plans group flow runs at phone and desktop sizes.'); // wf-ok: brief requires desktop and phone only
    test.setTimeout(300_000); // wf-ok: self-hosted group invite and consent browser journey
    const dataDir = makeTempDataDir();
    const contexts: BrowserContext[] = [];
    let server: ChildProcess | null = null;
    try {
      await seedSkillsAccounts(dataDir, [
        {
          email: OWNER_EMAIL,
          name: OWNER_NAMES[locale],
          password: PASSWORD,
          role: 'user',
        },
        {
          email: MEMBER_EMAIL,
          name: MEMBER_NAMES[locale],
          password: PASSWORD,
          role: 'user',
        },
      ]);
      await withSeedDb(dataDir, async (db) => {
        const [owner] = await db
          .select({ id: schema.user.id })
          .from(schema.user)
          .where(eq(schema.user.email, OWNER_EMAIL))
          .limit(1);
        if (!owner) throw new Error('Group owner missing.');
        await db
          .update(schema.userProfiles)
          .set({ planId: 'business', locale })
          .where(eq(schema.userProfiles.userId, owner.id));
        const [member] = await db
          .select({ id: schema.user.id })
          .from(schema.user)
          .where(eq(schema.user.email, MEMBER_EMAIL))
          .limit(1);
        if (!member) throw new Error('Group member missing.');
        await db
          .update(schema.userProfiles)
          .set({ locale })
          .where(eq(schema.userProfiles.userId, member.id));
      });

      server = startSkillsServer(dataDir, ADMIN_PORT);
      await waitForSkillsHealth(ADMIN_ORIGIN);
      const ownerPage = await makePage(browser, contexts, testInfo);
      const memberPage = await makePage(browser, contexts, testInfo);
      await signIn(ownerPage, locale, OWNER_EMAIL);
      await signIn(memberPage, locale, MEMBER_EMAIL);

      await ownerPage.goto(`/${locale}/plans`);
      const ownerPanel = ownerPage.getByTestId('group-panel');
      await expect(ownerPage.getByTestId('plans-page')).toBeVisible();
      await ownerPanel
        .getByLabel(message(locale, 'group.name', 'plans'))
        .fill(GROUP_NAMES[locale]);
      const [createGroupResponse] = await Promise.all([
        ownerPage.waitForResponse(
          (response) =>
            response.url().endsWith('/api/plans/group') &&
            response.request().method() === 'POST',
        ),
        ownerPanel
          .getByRole('button', { name: message(locale, 'group.create', 'plans') })
          .click(),
      ]);
      expect(createGroupResponse.status()).toBe(201);
      await expect(
        ownerPanel.getByLabel(message(locale, 'group.inviteEmail', 'plans')),
      ).toBeVisible();
      await ownerPanel
        .getByLabel(message(locale, 'group.inviteEmail', 'plans'))
        .fill(MEMBER_EMAIL);
      const [inviteResponse] = await Promise.all([
        ownerPage.waitForResponse(
          (response) =>
            response.url().endsWith('/api/plans/group/invites') &&
            response.request().method() === 'POST',
        ),
        ownerPanel
          .getByRole('button', { name: message(locale, 'group.invite', 'plans') })
          .click(),
      ]);
      expect(inviteResponse.status()).toBe(201);
      const codeElement = ownerPanel.getByTestId('group-invite-code');
      await expect(codeElement).toBeVisible();
      const code = (await codeElement.textContent())?.trim() ?? '';
      expect(code).toHaveLength(10);
      await expect(ownerPanel).toContainText(message(locale, 'group.noEmail', 'plans'));

      await memberPage.goto(`/${locale}/plans`);
      const memberPanel = memberPage.getByTestId('group-panel');
      await expect(memberPage.getByTestId('plans-page')).toBeVisible();
      await memberPanel
        .getByLabel(message(locale, 'group.code', 'plans'))
        .fill(code);
      const [previewResponse] = await Promise.all([
        memberPage.waitForResponse(
          (response) =>
            response.url().endsWith('/api/plans/group/join/preview') &&
            response.request().method() === 'POST',
        ),
        memberPanel
          .getByRole('button', { name: message(locale, 'group.checkCode', 'plans') })
          .click(),
      ]);
      expect(previewResponse.status()).toBe(200);
      const consent = memberPanel.getByTestId('group-consent');
      await expect(consent).toBeVisible();
      await expect(consent).not.toBeChecked();
      await expect(memberPanel).toContainText(message(locale, 'group.consentSees', 'plans'));
      await expect(memberPanel).toContainText(message(locale, 'group.consentNever', 'plans'));
      await consent.locator('xpath=ancestor::label').click();
      await expect(consent).toBeChecked();
      const [joinResponse] = await Promise.all([
        memberPage.waitForResponse(
          (response) =>
            response.url().endsWith('/api/plans/group/join') &&
            response.request().method() === 'POST',
        ),
        memberPanel.getByTestId('group-join-button').click(),
      ]);
      expect(joinResponse.status()).toBe(201);
      await expect(memberPage.getByTestId('plans-page')).toContainText(
        fillMessage(locale, 'group.memberOf', 'plans', { group: GROUP_NAMES[locale] }),
      );

      await ownerPage.goto(`${ADMIN_ORIGIN}/${locale}/plans?afterJoin=1`);
      const refreshedOwnerPanel = ownerPage.getByTestId('group-panel');
      const memberNames = refreshedOwnerPanel.getByTestId('group-member-name');
      await expect(memberNames).toHaveCount(1);
      await expect(memberNames.first()).toHaveText(MEMBER_NAMES[locale]);
      await expect(refreshedOwnerPanel).not.toContainText(MEMBER_EMAIL);

      const leaveButton = memberPage
        .getByRole('button', { name: message(locale, 'group.leave', 'plans') })
        .first();
      await leaveButton.click();
      const [leaveResponse] = await Promise.all([
        memberPage.waitForResponse(
          (response) =>
            response.url().endsWith('/api/plans/group/leave') &&
            response.request().method() === 'POST',
        ),
        memberPage
          .getByRole('button', { name: message(locale, 'group.leave', 'plans') })
          .click(),
      ]);
      expect(leaveResponse.status()).toBe(200);
      await expect(memberPage.getByTestId('plans-page')).toContainText(
        message(locale, 'group.left', 'plans'),
      );

      await ownerPage.goto(`${ADMIN_ORIGIN}/${locale}/plans?afterLeave=1`);
      const finalOwnerPanel = ownerPage.getByTestId('group-panel');
      await expect(finalOwnerPanel.getByTestId('group-member-name')).toHaveCount(0);
      await expect(finalOwnerPanel).toContainText(message(locale, 'group.noMembers', 'plans'));
    } finally {
      if (server) await stopSkillsServer(server);
      for (const context of contexts) await context.close();
      resetEnvForTests();
    }
  });
}
