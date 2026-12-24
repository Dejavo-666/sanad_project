import { spawn, type ChildProcess } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  expect,
  test,
  type Browser,
  type BrowserContext,
  type Page,
} from '@playwright/test';
import sharp from 'sharp';
import { closeDb, getDb } from '../../src/db/client';
import * as schema from '../../src/db/schema';
import { resetEnvForTests } from '../../src/lib/env';
import { briefHash } from '../../src/modules/academy/pictures';
import { copyPreparedData } from './prepared-data';
import { ownPort } from './own-port';
import { waitForForm } from './helpers';

const PORT = ownPort(3102);
const ORIGIN = `http://localhost:${PORT}`;
const SLUG = 'auto-fluid-level-checks';
const PICTURES_DIR = path.join(process.cwd(), '.e2e-pictures');
const SECRET = 'sanad-lesson-pictures-e2e-test-secret-0123456789';

type FixtureSlot = {
  slot: string;
  file: string;
  brief: string;
  enAlt: string;
  arAlt: string;
};

type LessonPictureFile = {
  blocks: Array<{
    type: string;
    pictures?: Array<{
      step: number;
      picture: { brief: string; alt: string };
    }>;
  }>;
};

function readLesson(locale: 'en' | 'ar'): LessonPictureFile {
  return JSON.parse(
    fs.readFileSync(
      path.join(
        process.cwd(),
        'content',
        'academy',
        'lessons',
        'automotive',
        `${SLUG}.${locale}.json`,
      ),
      'utf8',
    ),
  ) as LessonPictureFile;
}

async function writePictureFixtures(): Promise<FixtureSlot[]> {
  const enLesson = readLesson('en');
  const arLesson = readLesson('ar');
  const blockIndex = enLesson.blocks.findIndex(
    (block) => block.type === 'order' || block.type === 'steps',
  );
  const enPictures = enLesson.blocks[blockIndex]?.pictures ?? [];
  const arPictures = arLesson.blocks[blockIndex]?.pictures ?? [];
  const slots: FixtureSlot[] = enPictures.slice(0, 2).map((entry, index) => {
    const arabic = arPictures.find((item) => item.step === entry.step) ?? arPictures[index];
    return {
      slot: `steps:${blockIndex}:${entry.step}`,
      file: `steps-${blockIndex}-${entry.step}.webp`,
      brief: briefHash(entry.picture.brief),
      enAlt: entry.picture.alt,
      arAlt: arabic?.picture.alt ?? entry.picture.alt,
    };
  });
  const dir = path.join(PICTURES_DIR, 'automotive', SLUG);
  fs.mkdirSync(dir, { recursive: true });
  const manifestPath = path.join(dir, 'pictures.json');
  const colors = [
    { r: 11, g: 85, b: 99 },
    { r: 194, g: 65, b: 12 },
  ];
  for (let index = 0; index < slots.length; index += 1) {
    const slot = slots[index]!;
    const filePath = path.join(dir, slot.file);
    if (!fs.existsSync(filePath)) {
      const image = await sharp({
        create: {
          width: 1024,
          height: 768,
          channels: 3,
          background: colors[index] ?? colors[0]!,
        },
      })
        .webp({ quality: 75 })
        .toBuffer();
      fs.writeFileSync(filePath, image);
    }
  }
  if (!fs.existsSync(manifestPath)) {
    fs.writeFileSync(
      manifestPath,
      JSON.stringify(
        {
          lesson: SLUG,
          pictures: slots.map((slot) => ({
            slot: slot.slot,
            file: slot.file,
            brief: slot.brief,
            credit: 'ai_illustration',
            made: '2026-12-21',
            maker: 'gemini-antigravity',
          })),
        },
        null,
        2,
      ),
    );
  }
  return slots;
}

function startServer(dataDir: string): ChildProcess {
  const nextBin = path.join(process.cwd(), 'node_modules', 'next', 'dist', 'bin', 'next');
  return spawn(
    process.execPath,
    [nextBin, 'start', '-H', '127.0.0.1', '-p', String(PORT)],
    {
      cwd: process.cwd(),
    env: {
      ...process.env,
      DATA_DIR: dataDir,
      ACADEMY_PICTURES_DIR: PICTURES_DIR,
      APP_URL: ORIGIN,
      BETTER_AUTH_SECRET: SECRET,
      AI_PROVIDER: 'scripted',
      ALLOW_TEST_AI: '1',
      RELAX_AUTH_LIMITS: '1',
    },
    stdio: 'ignore',
  });
}

async function stopServer(server: ChildProcess | null): Promise<void> {
  if (!server || server.exitCode !== null) return;
  await new Promise<void>((resolve) => {
    const onExit = () => resolve();
    server.once('exit', onExit);
    server.kill('SIGTERM');
    if (server.exitCode !== null) {
      server.off('exit', onExit);
      resolve();
    }
  });
}

async function waitForHealth(): Promise<void> {
  await expect
    .poll(
      async () => {
        try {
          const response = await fetch(`${ORIGIN}/api/health`);
          return response.ok;
        } catch {
          return false;
        }
      },
      { timeout: 120_000, intervals: [200, 500, 1000] },
    )
    .toBe(true);
}

async function getHashPassword(): Promise<(value: string) => Promise<string>> {
  const cryptoModule = (await import('better-auth/crypto')) as {
    hashPassword?: (value: string) => Promise<string>;
  };
  if (typeof cryptoModule.hashPassword !== 'function') {
    throw new Error('better-auth/crypto did not export hashPassword.');
  }
  return cryptoModule.hashPassword;
}

async function seedUser(
  hashPasswordFn: (value: string) => Promise<string>,
  email: string,
  name: string,
  password: string,
  role: 'user' | 'admin',
): Promise<void> {
  const db = await getDb();
  const userId = crypto.randomUUID();
  const passwordHash = await hashPasswordFn(password);
  const now = new Date();
  await db.insert(schema.user).values({
    id: userId,
    name,
    email,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.account).values({
    id: crypto.randomUUID(),
    accountId: userId,
    providerId: 'credential',
    userId,
    password: passwordHash,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    role,
    country: 'JO',
    city: 'Amman',
    locale: 'en',
    units: 'metric',
    currency: 'JOD',
    experience: 'beginner',
    interests: [],
    adultConfirmedAt: now,
    onboardedAt: now,
    planId: 'free',
    createdAt: now,
    updatedAt: now,
  });
  await closeDb();
}

async function signIn(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/en/sign-in');
  await waitForForm(page);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/en\/home$/);
}

function setTestEnv(dataDir: string): void {
  process.env.DATA_DIR = dataDir;
  process.env.ACADEMY_PICTURES_DIR = PICTURES_DIR;
  process.env.APP_URL = ORIGIN;
  process.env.BETTER_AUTH_SECRET = SECRET;
  process.env.AI_PROVIDER = 'scripted';
  process.env.ALLOW_TEST_AI = '1';
  process.env.RELAX_AUTH_LIMITS = '1';
  resetEnvForTests();
}

function saveEnv(): Record<string, string | undefined> {
  const keys = [
    'DATA_DIR',
    'ACADEMY_PICTURES_DIR',
    'APP_URL',
    'BETTER_AUTH_SECRET',
    'AI_PROVIDER',
    'ALLOW_TEST_AI',
    'RELAX_AUTH_LIMITS',
  ];
  return Object.fromEntries(keys.map((key) => [key, process.env[key]]));
}

function restoreEnv(saved: Record<string, string | undefined>): void {
  for (const [key, value] of Object.entries(saved)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  resetEnvForTests();
}

async function newProjectContext(
  browser: Browser,
  page: Page,
): Promise<BrowserContext> {
  return browser.newContext({
    baseURL: ORIGIN,
    viewport: page.viewportSize() ?? undefined,
  });
}

test('an administrator imports pictures from the lesson files', async ({ browser, page }, testInfo) => {
  test.skip(
    testInfo.project.name !== 'desktop',
    'The picture import button journey runs once on the desktop project',
  );
  test.setTimeout(240_000); // wf-ok: server startup and picture import need time
  const fixtures = await writePictureFixtures();
  expect(fixtures).toHaveLength(2);
  const savedEnv = saveEnv();
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-lesson-pictures-e2e-'));
  const adminEmail = `pictures-admin-${crypto.randomUUID().slice(0, 8)}@example.com`;
  const password = 'WorkshopPass123!';
  let server: ChildProcess | null = null;
  let adminContext: BrowserContext | null = null;
  try {
    await copyPreparedData(dataDir);
    setTestEnv(dataDir);
    const hashPasswordFn = await getHashPassword();
    await seedUser(hashPasswordFn, adminEmail, 'Pictures Admin', password, 'admin');
    server = startServer(dataDir);
    await waitForHealth();
    adminContext = await newProjectContext(browser, page);
    const adminPage = await adminContext.newPage();
    await signIn(adminPage, adminEmail, password);

    await adminPage.goto('/ar/admin/lesson-pictures');
    await expect(adminPage.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(adminPage.getByTestId('pictures-import-panel')).toBeVisible();
    await expect(adminPage.getByTestId('pictures-import-ready')).toContainText(/صور/);
    await expect(
      adminPage.getByRole('button', { name: 'أضفها إلى الدروس' }),
    ).toBeVisible();
    const arabicCountsBefore = await adminPage
      .getByTestId('pictures-wanted-counts')
      .textContent();

    await adminPage.goto('/en/admin/lesson-pictures');
    await expect(adminPage.getByTestId('pictures-import-ready')).toContainText(
      '2 AI pictures are ready to add from the lesson files.',
    );
    const counts = adminPage.getByTestId('pictures-wanted-counts');
    await expect(counts).toContainText('0 of');
    const importButton = adminPage.getByTestId('pictures-import-button');
    await expect(importButton).toContainText('Add them to the lessons');
    await importButton.click();
    await expect(adminPage.getByTestId('pictures-import-summary')).toContainText(
      'Added 2 pictures.',
      { timeout: 60_000 },
    );
    await expect(adminPage.getByTestId('pictures-import-panel')).not.toContainText(
      'AI pictures are ready',
    );
    await expect(counts).toContainText('2 of', { timeout: 15_000 });

    await adminPage.goto('/ar/admin/lesson-pictures');
    const arabicCountsAfter = await adminPage
      .getByTestId('pictures-wanted-counts')
      .textContent();
    expect(arabicCountsAfter).not.toBe(arabicCountsBefore);
    await expect(adminPage.getByTestId('pictures-wanted-counts')).toContainText('2');
  } finally {
    if (adminContext) await adminContext.close();
    await stopServer(server);
    restoreEnv(savedEnv);
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});

test('a learner sees imported pictures with AI illustration and can tap to zoom', async ({
  browser,
  page,
}, testInfo) => {
  test.setTimeout(240_000); // wf-ok: server startup and picture import need time
  const fixtures = await writePictureFixtures();
  expect(fixtures).toHaveLength(2);
  const savedEnv = saveEnv();
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-lesson-pictures-e2e-'));
  const adminEmail = `pictures-admin-${crypto.randomUUID().slice(0, 8)}@example.com`;
  const learnerEmail = `pictures-learner-${crypto.randomUUID().slice(0, 8)}@example.com`;
  const password = 'WorkshopPass123!';
  let server: ChildProcess | null = null;
  let adminContext: BrowserContext | null = null;
  let learnerContext: BrowserContext | null = null;
  try {
    await copyPreparedData(dataDir);
    setTestEnv(dataDir);
    const hashPasswordFn = await getHashPassword();
    await seedUser(hashPasswordFn, adminEmail, 'Pictures Admin', password, 'admin');
    await seedUser(hashPasswordFn, learnerEmail, 'Pictures Learner', password, 'user');
    server = startServer(dataDir);
    await waitForHealth();
    adminContext = await newProjectContext(browser, page);
    learnerContext = await newProjectContext(browser, page);
    const adminPage = await adminContext.newPage();
    await signIn(adminPage, adminEmail, password);
    await adminPage.goto('/ar/admin/lesson-pictures');
    await expect(adminPage.getByTestId('pictures-import-panel')).toBeVisible();
    await expect(
      adminPage.getByRole('button', { name: 'أضفها إلى الدروس' }),
    ).toBeVisible();

    const postResponse = await adminPage.request.post(
      `${ORIGIN}/api/admin/lesson-pictures/import`,
      {
        headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
        data: '{}',
      },
    );
    expect(postResponse.status()).toBe(200);
    const { jobId } = (await postResponse.json()) as { jobId: string };
    await expect
      .poll(
        async () => {
          const response = await adminPage.request.get(
            `${ORIGIN}/api/admin/lesson-pictures/import`,
          );
          if (!response.ok()) return `http-${response.status()}`;
          const body = (await response.json()) as {
            ready: number;
            job: {
              id: string;
              status: string;
              result?: { imported: number } | null;
            } | null;
          };
          if (!body.job || body.job.id !== jobId) return `no-job:${body.job?.id ?? 'none'}`;
          return `${body.ready}:${body.job.status}:${body.job.result?.imported ?? 'none'}`;
        },
        { timeout: 60_000, intervals: [250, 500, 1000] },
      )
      .toBe('0:done:2');

    const learnerPage = await learnerContext.newPage();
    await signIn(learnerPage, learnerEmail, password);
    for (const locale of ['en', 'ar'] as const) {
      await learnerPage.goto(`/${locale}/academy/lesson/${SLUG}`);
      await expect(learnerPage.locator('html')).toHaveAttribute(
        'dir',
        locale === 'ar' ? 'rtl' : 'ltr',
      );
      const pictures = learnerPage.getByTestId('lesson-picture');
      await expect(pictures).toHaveCount(2);
      const creditText =
        locale === 'ar' ? 'رسم توضيحي بالذكاء الاصطناعي' : 'AI illustration';
      for (let index = 0; index < 2; index += 1) {
        await expect(
          pictures.nth(index).getByTestId('lesson-picture-credit'),
        ).toContainText(creditText);
      }
      const expectedAlt = locale === 'ar' ? fixtures[0]!.arAlt : fixtures[0]!.enAlt;
      await expect(learnerPage.getByAltText(expectedAlt).first()).toBeVisible();

      const firstPicture = pictures.first();
      const thumbnail = firstPicture.getByRole('button', {
        name: locale === 'ar' ? 'فتح الصورة بحجم أكبر' : 'Open larger picture',
      });
      await expect(thumbnail).toBeVisible();
      const thumbAlt = await firstPicture.locator('img').getAttribute('alt');
      expect(thumbAlt).toBeTruthy();
      await thumbnail.click();

      const viewer = learnerPage.getByTestId('photo-viewer');
      await expect(viewer).toBeVisible();
      await expect(viewer.getByTestId('photo-viewer-image')).toHaveAttribute(
        'alt',
        thumbAlt!,
      );
      await expect(viewer).toContainText(creditText);
      const zoomReadout = viewer.getByTestId('photo-viewer-zoom');
      await expect(zoomReadout).toContainText('100%');
      await viewer
        .getByRole('button', { name: locale === 'ar' ? 'تكبير' : 'Zoom in' })
        .click();
      await expect(viewer.getByTestId('photo-viewer-stage')).toHaveAttribute(
        'data-zoom',
        '1.5',
      );
      await expect(zoomReadout).toContainText('150%');

      if (testInfo.project.name === 'desktop') {
        await learnerPage.keyboard.press('Escape');
      } else if (testInfo.project.name === 'phone') {
        await learnerPage.goBack();
      } else {
        await viewer
          .getByRole('button', {
            name: locale === 'ar' ? 'إغلاق العارض' : 'Close viewer',
          })
          .click();
      }
      await expect(learnerPage.locator('dialog[open]')).toHaveCount(0);
      await expect(learnerPage).toHaveURL(
        new RegExp(`/${locale}/academy/lesson/${SLUG}$`),
      );
      await expect(learnerPage.locator('#lesson-intro')).toBeVisible();
      await expect(thumbnail).toBeFocused();
    }
  } finally {
    if (adminContext) await adminContext.close();
    if (learnerContext) await learnerContext.close();
    await stopServer(server);
    restoreEnv(savedEnv);
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});
