import path from 'node:path';
import { spawnSync, type ChildProcess } from 'node:child_process';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { resetEnvForTests } from '../../src/lib/env';
import {
  applyTestEnv,
  makeTempDataDir,
  message,
  seedSkillsAccounts,
  startSkillsServer,
  stopSkillsServer,
  waitForSkillsHealth,
} from './skills-helpers';
import { ownPort } from './own-port';
import { waitForForm } from './helpers';

const MODERATION_PORT = ownPort(3104);
const MODERATION_ORIGIN = `http://localhost:${MODERATION_PORT}`;
const PASSWORD = 'WorkshopPass123!';
const RANA_EMAIL = 'rana-moderation@example.com';
const OMAR_EMAIL = 'omar-moderation@example.com';
const SAMI_EMAIL = 'sami-moderation@example.com';
const HUDA_EMAIL = 'huda-moderation@example.com';
const LAILA_EMAIL = 'laila-moderation@example.com';

type JourneyTexts = {
  reportTitle: string;
  reportBody: string;
  projectTitle: string;
  projectGoal: string;
  projectNotes: string;
  dangerousTitle: string;
  dangerousTip: string;
  correctedTip: string;
  omarGoal: string;
  reportDetails: string;
  dismissReason: string;
  ranaDisplay: string;
  omarDisplay: string;
  samiDisplay: string;
  hudaDisplay: string;
  lailaDisplay: string;
};

function textsFor(locale: 'en' | 'ar'): JourneyTexts {
  if (locale === 'ar') {
    return {
      reportTitle: 'لفّ شريط التفلون باتجاه عقارب الساعة',
      reportBody:
        'لفّ شريط التفلون باتجاه عقارب الساعة، أي باتجاه شدّ الوصلة، ثلاث أو أربع لفّات تكفي.',
      projectTitle: 'استبدال خرطوشة خلاط المطبخ المسرّب',
      projectGoal:
        'الجهة الساخنة من خلاط المطبخ تنقّط حتى وهي مغلقة، فاستبدلت الخرطوشة.',
      projectNotes:
        'كانت الخرطوشة متآكلة، وأغلقت الوصلة ولم يعد هناك تسريب بعد عشر دقائق.',
      dangerousTitle: 'القاطع التفاضلي يفصل باستمرار',
      dangerousTip:
        'القاطع التفاضلي يفصل كلما شغّلت الغلاية والدفاية معاً، فاستبدلته بمفتاح عادي ولم يفصل بعدها.',
      correctedTip:
        'القاطع التفاضلي كان يفصل كلما شغّلت الدفاية مع جهاز آخر. اتصلت بكهربائي مرخّص فوجد عطلاً في عنصر تسخين الدفاية ونقله إلى دائرة مستقلة.',
      omarGoal:
        'خلاط المطبخ في بيتي ينقّط من الجهة الساخنة حتى وهو مغلق، وأريد استبدال الخرطوشة بنفسي.',
      reportDetails: 'يبدو أن قيمة العزم المذكورة غير مناسبة لهذه السيارة.',
      dismissReason: 'البلاغات لا تشير إلى مشكلة حقيقية في المنشور.',
      ranaDisplay: 'رنا للإصلاح',
      omarDisplay: 'عمر للإصلاح',
      samiDisplay: 'سامي للإصلاح',
      hudaDisplay: 'هدى المراجعة',
      lailaDisplay: 'ليلى المسؤولة',
    };
  }
  return {
    reportTitle: 'Wrap thread tape clockwise on the fitting',
    reportBody:
      'Wrap thread tape clockwise, the way the fitting tightens, three or four turns is enough.',
    projectTitle: 'Replaced the leaking kitchen mixer cartridge',
    projectGoal:
      'The hot side of my kitchen mixer dripped even when it was closed, so I replaced the cartridge.',
    projectNotes:
      'The mixer cartridge was worn; I closed the fitting and there was no leak after ten minutes.',
    dangerousTitle: 'My RCD kept tripping',
    dangerousTip:
      'My RCD keeps tripping when the kettle and heater run together, so I swapped it for a plain isolator switch and it has not tripped since.',
    correctedTip:
      'My RCD kept tripping when the kettle and heater ran together. I called a licensed electrician, who found a faulty heater element and moved it to its own circuit.',
    omarGoal:
      'My kitchen mixer tap drips on the hot side even when it is closed; I want to replace the cartridge myself.',
    reportDetails: 'The torque figure written in the post looks wrong for this car.',
    dismissReason: 'The reports do not show a real problem in the post.',
    ranaDisplay: 'Rana Fixes',
    omarDisplay: 'Omar Fixes',
    samiDisplay: 'Sami Fixes',
    hudaDisplay: 'Huda Reviewer',
    lailaDisplay: 'Laila Admin',
  };
}

function accountsFor(locale: 'en' | 'ar', texts: JourneyTexts) {
  const suffix = locale === 'en' ? 'en' : 'ar';
  return [
    {
      email: RANA_EMAIL,
      name: 'Rana Account',
      password: PASSWORD,
      role: 'user' as const,
      handle: `rana-mod-${suffix}`,
      displayName: texts.ranaDisplay,
    },
    {
      email: OMAR_EMAIL,
      name: 'Omar Account',
      password: PASSWORD,
      role: 'user' as const,
      handle: `omar-mod-${suffix}`,
      displayName: texts.omarDisplay,
    },
    {
      email: SAMI_EMAIL,
      name: 'Sami Account',
      password: PASSWORD,
      role: 'user' as const,
      handle: `sami-mod-${suffix}`,
      displayName: texts.samiDisplay,
    },
    {
      email: HUDA_EMAIL,
      name: 'Huda Account',
      password: PASSWORD,
      role: 'reviewer' as const,
      handle: `huda-mod-${suffix}`,
      displayName: texts.hudaDisplay,
    },
    {
      email: LAILA_EMAIL,
      name: 'Laila Account',
      password: PASSWORD,
      role: 'admin' as const,
      handle: `laila-mod-${suffix}`,
      displayName: texts.lailaDisplay,
    },
  ];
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

function seedModeration(
  dataDir: string,
  locale: 'en' | 'ar',
  texts: JourneyTexts,
): { reportPostId: string; projectPostId: string; projectId: string } {
  applyTestEnv(dataDir, MODERATION_ORIGIN);
  const accounts = accountsFor(locale, texts);
  const scriptPath = path.join(
    process.cwd(),
    'tests',
    'e2e',
    'moderation-seed.ts',
  );
  const input = JSON.stringify({
    dataDir,
    origin: MODERATION_ORIGIN,
    locale,
    accounts: accounts.map((account) => ({
      email: account.email,
      handle: account.handle,
      displayName: account.displayName,
    })),
    ranaEmail: RANA_EMAIL,
    adminEmail: LAILA_EMAIL,
    texts: {
      reportTitle: texts.reportTitle,
      reportBody: texts.reportBody,
      projectTitle: texts.projectTitle,
      projectGoal: texts.projectGoal,
      projectNotes: texts.projectNotes,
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
      `Moderation seed failed: ${result.stderr.trim() || result.stdout.trim()}`,
    );
  }
  const marker = result.stdout
    .split('\n')
    .find((line) => line.startsWith('MODERATION_SEED_RESULT '));
  if (!marker) throw new Error('Moderation seed did not report ids.');
  return JSON.parse(marker.slice('MODERATION_SEED_RESULT '.length)) as {
    reportPostId: string;
    projectPostId: string;
    projectId: string;
  };
}

for (const locale of ['en', 'ar'] as const) {
  test(`moderation journey in ${locale}`, async ({ browser }, testInfo) => {
    test.setTimeout(420_000); // wf-ok: self-hosted multi-user moderation e2e journey
    const texts = textsFor(locale);
    const dataDir = makeTempDataDir();
    applyTestEnv(dataDir, MODERATION_ORIGIN);
    let server: ChildProcess | null = null;
    const contexts: BrowserContext[] = [];
    try {
      const accounts = accountsFor(locale, texts);
      await seedSkillsAccounts(
        dataDir,
        accounts.map((account) => ({
          email: account.email,
          name: account.name,
          password: account.password,
          role: account.role,
        })),
      );
      const seeded = seedModeration(dataDir, locale, texts);

      server = startSkillsServer(dataDir, MODERATION_PORT);
      await waitForSkillsHealth(MODERATION_ORIGIN);

      const makePage = async () => {
        const context = await browser.newContext({
          baseURL: MODERATION_ORIGIN,
          viewport: testInfo.project.use.viewport ?? undefined,
        });
        contexts.push(context);
        return context.newPage();
      };

      const ranaPage = await makePage();
      await signIn(ranaPage, locale, RANA_EMAIL);
      await ranaPage.goto(`/${locale}/community/new?kind=tip`);
      await expect(ranaPage.getByTestId('share-form')).toBeVisible();
      await ranaPage.getByTestId('share-title-input').fill(texts.dangerousTitle);
      await ranaPage.getByTestId('share-tip-input').fill(texts.dangerousTip);
      await ranaPage
        .locator('input[name="audience"][value="everyone"]')
        .locator('xpath=ancestor::label')
        .click();
      await expect(
        ranaPage.locator('input[name="audience"][value="everyone"]'),
      ).toBeChecked();
      await ranaPage.getByTestId('share-submit-button').click();
      const rulesPrompt = ranaPage.getByTestId('rules-prompt');
      await expect(rulesPrompt).toBeVisible();
      const createdResponse = ranaPage.waitForResponse(
        (response) =>
          response.url().includes('/api/community/posts') &&
          !response.url().includes('/preview') &&
          response.request().method() === 'POST' &&
          response.status() === 201,
      );
      await rulesPrompt.getByTestId('rules-accept-button').click();
      const created = (await (await createdResponse).json()) as {
        post: { id: string };
      };
      const dangerousPostId = created.post.id;
      await expect(ranaPage.getByTestId('share-submitted')).toBeVisible();

      await ranaPage.goto(`/${locale}/community/${dangerousPostId}`);
      const authorPanel = ranaPage.getByTestId('author-moderation-panel');
      await expect(authorPanel).toBeVisible();
      await expect(ranaPage.getByTestId('moderation-author-status')).toHaveText(
        message(locale, 'status.rejected', 'moderation'),
      );
      const reasonPanel = ranaPage.getByTestId('moderation-author-reason');
      await expect(reasonPanel).toContainText(
        message(locale, 'reasons.dangerous_advice', 'moderation'),
      );
      await expect(reasonPanel).toContainText(
        message(locale, 'author.aiSaid', 'moderation'),
      );
      await expect(reasonPanel).toContainText(
        message(locale, 'author.suggestion', 'moderation'),
      );
      await expectNoOverflow(ranaPage);

      await ranaPage.getByTestId('post-edit-open-button').click();
      await expect(ranaPage.getByTestId('post-edit-form')).toBeVisible();
      await ranaPage.getByTestId('post-edit-body').fill(texts.correctedTip);
      const editedResponse = ranaPage.waitForResponse(
        (response) =>
          response.url().includes(`/api/community/posts/${dangerousPostId}`) &&
          response.request().method() === 'PATCH',
      );
      await ranaPage.getByTestId('post-edit-submit').click();
      expect((await editedResponse).status()).toBe(200);
      await expect(ranaPage.getByTestId('moderation-author-status')).toHaveText(
        message(locale, 'status.published', 'moderation'),
      );

      const reporterPages: Page[] = [];
      for (const email of [OMAR_EMAIL, SAMI_EMAIL, LAILA_EMAIL]) {
        const page = await makePage();
        await signIn(page, locale, email);
        await page.goto(`/${locale}/community/${seeded.reportPostId}`);
        await expect(page.getByTestId('community-post-content')).toBeVisible();
        await page.getByTestId('post-report-button').click();
        const dialog = page.locator('dialog[open]');
        await expect(dialog).toBeVisible();
        await page.getByTestId('report-reason-select').selectOption('wrong');
        await page.getByTestId('report-details-input').fill(texts.reportDetails);
        const reportResponse = page.waitForResponse(
          (response) =>
            response.url().includes('/api/reports') &&
            response.request().method() === 'POST',
        );
        await page.getByTestId('report-submit-button').click();
        expect((await reportResponse).status()).toBe(201);
        await page.keyboard.press('Escape');
        reporterPages.push(page);
      }
      const omarPage = reporterPages[0]!;
      await omarPage.goto(`/${locale}/community`);
      await expect(omarPage.getByTestId('community-feed-page')).toBeVisible();
      await expect(
        omarPage.getByTestId(`feed-post-${seeded.reportPostId}`),
      ).toHaveCount(0);
      const searchQuery = texts.reportTitle.split(' ').slice(0, 2).join(' ');
      await omarPage.goto(
        `/${locale}/community?q=${encodeURIComponent(searchQuery)}`,
      );
      await expect(omarPage.getByTestId('community-feed-page')).toBeVisible();
      await expect(
        omarPage.getByTestId(`feed-post-${seeded.reportPostId}`),
      ).toHaveCount(0);

      await ranaPage.goto(`/${locale}/community/${seeded.reportPostId}`);
      await expect(ranaPage.getByTestId('moderation-author-status')).toHaveText(
        message(locale, 'status.held', 'moderation'),
      );
      await expect(ranaPage.getByTestId('author-moderation-panel')).toContainText(
        message(locale, 'heldNotice.post', 'moderation'),
      );

      const hudaPage = await makePage();
      await signIn(hudaPage, locale, HUDA_EMAIL);
      await hudaPage.goto(`/${locale}/moderation`);
      await expect(hudaPage.getByTestId('moderation-page')).toBeVisible();
      await expectNoOverflow(hudaPage);
      const reportCase = hudaPage
        .locator('[data-testid^="moderation-case-"]')
        .filter({ hasText: texts.reportTitle })
        .first();
      await expect(reportCase).toBeVisible();
      await reportCase.getByTestId('moderation-action-dismiss').click();
      await reportCase
        .getByTestId('moderation-reason-input')
        .fill(texts.dismissReason);
      const dismissResponse = hudaPage.waitForResponse(
        (response) =>
          response.url().includes('/api/admin/moderation/cases/') &&
          response.url().includes('/decision') &&
          response.request().method() === 'POST',
      );
      await reportCase.getByTestId('moderation-confirm-button').click();
      expect((await dismissResponse).status()).toBe(200);
      await expect(reportCase).toContainText(
        message(locale, 'queue.done', 'moderation'),
      );

      await omarPage.goto(`/${locale}/community`);
      await expect(
        omarPage.getByTestId(`feed-post-${seeded.reportPostId}`),
      ).toBeVisible();

      await hudaPage.goto(`/${locale}/community/${seeded.projectPostId}`);
      const verifyPanel = hudaPage.getByTestId('verify-panel');
      await expect(verifyPanel).toBeVisible();
      await hudaPage.getByTestId('verify-open-button').click();
      await expect(hudaPage.getByTestId('verify-checklist')).toBeVisible();
      for (const key of [
        'causeFitsSymptoms',
        'stepsSafeComplete',
        'partsFit',
        'valuesSourced',
      ]) {
        await hudaPage
          .getByTestId(`verify-check-${key}`)
          .locator('xpath=ancestor::label')
          .click();
        await expect(hudaPage.getByTestId(`verify-check-${key}`)).toBeChecked();
      }
      const verifyResponse = hudaPage.waitForResponse(
        (response) =>
          response.url().includes(
            `/api/admin/moderation/posts/${seeded.projectPostId}/verify`,
          ) && response.request().method() === 'POST',
      );
      await hudaPage.getByTestId('verify-confirm-button').click();
      expect((await verifyResponse).status()).toBe(200);
      await expect(hudaPage.getByTestId('verified-badge')).toContainText(
        message(locale, 'verify.badge', 'moderation'),
      );
      await expect(hudaPage.getByTestId('not-verified-label')).toHaveCount(0);

      await omarPage.goto(`/${locale}/projects/new`);
      await expect(omarPage.getByTestId('new-project-form')).toBeVisible();
      await omarPage.locator('textarea[name="goal"]').fill(texts.omarGoal);
      const similarPanel = omarPage.getByTestId('similar-panel');
      await expect(similarPanel).toBeVisible();
      const communityMatch = omarPage.getByTestId(
        `similar-match-post:${seeded.projectPostId}`,
      );
      await expect(communityMatch).toBeVisible();
      await expect(similarPanel).toContainText(
        message(locale, 'similar.verifiedCommunity', 'records'),
      );
      await omarPage
        .getByTestId(`similar-open-post-${seeded.projectPostId}`)
        .click();
      await expect(omarPage).toHaveURL(
        new RegExp(`/${locale}/community/${seeded.projectPostId}$`),
      );
      await expect(omarPage.getByTestId('verified-badge')).toContainText(
        message(locale, 'verify.badge', 'moderation'),
      );

      await ranaPage.goto(`/${locale}/community/rules`);
      await expect(ranaPage.getByTestId('community-rules-page')).toBeVisible();
      await expectNoOverflow(ranaPage);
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
