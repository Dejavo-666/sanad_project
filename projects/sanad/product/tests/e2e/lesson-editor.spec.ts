import { spawn, type ChildProcess } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { closeDb, getDb } from '../../src/db/client';
import * as schema from '../../src/db/schema';
import { resetEnvForTests } from '../../src/lib/env';
import { createSmallJpeg } from '../fixtures/uploads';
import { ownPort } from './own-port';
import { waitForForm } from './helpers';

const PORT = ownPort(3101);
const ORIGIN = `http://localhost:${PORT}`;
const SLUG = 'auto-main-car-parts';
const MARKER = 'E2E-EDIT-MARKER';
const SECRET = 'sanad-lesson-editor-e2e-test-secret-0123456789';

async function waitForHealth(): Promise<void> {
  for (let attempt = 0; attempt < 160; attempt += 1) {
    try {
      const response = await fetch(`${ORIGIN}/api/health`);
      if (response.ok) return;
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('The lesson editor e2e server did not start.');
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
      APP_URL: ORIGIN,
      BETTER_AUTH_SECRET: SECRET,
      AI_PROVIDER: 'scripted',
      ALLOW_TEST_AI: '1',
      RELAX_AUTH_LIMITS: '1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

async function stopServer(server: ChildProcess): Promise<void> {
  if (server.exitCode !== null) return;
  await new Promise<void>((resolve) => {
    const timeout = setTimeout(() => {
      server.kill('SIGKILL');
      resolve();
    }, 8000);
    server.once('exit', () => {
      clearTimeout(timeout);
      resolve();
    });
    server.kill('SIGTERM');
  });
}

async function signIn(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/en/sign-in');
  await waitForForm(page);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/en\/home$/);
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

test('an administrator edits, adds a step picture, publishes, and restores an earlier version', async ({
  browser,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'desktop',
    'The lesson editor browser flow runs once on the desktop project',
  );
  test.setTimeout(240_000);

  const cryptoModule = (await import('better-auth/crypto')) as {
    hashPassword?: (password: string) => Promise<string>;
  };
  if (typeof cryptoModule.hashPassword !== 'function') {
    throw new Error('better-auth/crypto did not export hashPassword.');
  }
  const hashPasswordFn = cryptoModule.hashPassword;

  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-lesson-editor-e2e-'));
  const adminEmail = `lesson-admin-${crypto.randomUUID().slice(0, 8)}@example.com`;
  const learnerEmail = `lesson-learner-${crypto.randomUUID().slice(0, 8)}@example.com`;
  const password = 'WorkshopPass123!';
  let server: ChildProcess | null = null;

  try {
    process.env.DATA_DIR = dataDir;
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET = SECRET;
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    process.env.RELAX_AUTH_LIMITS = '1';
    resetEnvForTests();
    await seedUser(hashPasswordFn, adminEmail, 'Lesson Admin', password, 'admin');
    await seedUser(hashPasswordFn, learnerEmail, 'Lesson Learner', password, 'user');

    server = startServer(dataDir);
    await waitForHealth();

    const adminContext = await browser.newContext({ baseURL: ORIGIN });
    const learnerContext = await browser.newContext({ baseURL: ORIGIN });
    const adminPage = await adminContext.newPage();
    const learnerPage = await learnerContext.newPage();

    try {
      await signIn(adminPage, adminEmail, password);
      await signIn(learnerPage, learnerEmail, password);

      await adminPage.goto(`/en/academy/lesson/${SLUG}/edit`);
      await expect(adminPage.getByTestId('lesson-intro-input')).toBeVisible();
      const englishIntro = await adminPage.getByTestId('lesson-intro-input').inputValue();
      await adminPage.getByTestId('lesson-intro-input').fill(`${englishIntro} ${MARKER}`);

      await adminPage.getByRole('tab', { name: 'Arabic' }).click();
      await expect(adminPage.getByTestId('lesson-intro-input')).toBeVisible();
      const arabicIntro = await adminPage.getByTestId('lesson-intro-input').inputValue();
      await adminPage
        .getByTestId('lesson-intro-input')
        .fill(`${arabicIntro} ${MARKER}`);

      await adminPage.getByRole('tab', { name: 'English' }).click();
      const englishOrderBlock = adminPage.locator('[data-testid="lesson-editor-block-4"]');
      await expect(englishOrderBlock).toBeVisible();
      await englishOrderBlock
        .getByRole('button', { name: 'Add picture to this step' })
        .click();

      const englishSlot = adminPage.locator(
        '[data-picture-path="en.blocks[4].pictures[3].picture"]',
      );
      await expect(englishSlot).toBeVisible();
      await englishSlot
        .locator('textarea')
        .fill('Close view of the car engine bay and battery with dry hands.');
      await englishSlot
        .locator('input[type="text"]')
        .fill('Car engine bay and battery.');

      await adminPage.getByRole('tab', { name: 'Arabic' }).click();
      const arabicSlot = adminPage.locator(
        '[data-picture-path="ar.blocks[4].pictures[3].picture"]',
      );
      await expect(arabicSlot).toBeVisible();
      await arabicSlot
        .locator('textarea')
        .fill('لقطة قريبة لحجرة محرك السيارة والبطارية مع يدان جافتان.');
      await arabicSlot
        .locator('input[type="text"]')
        .fill('حجرة محرك السيارة والبطارية.');

      await adminPage.getByRole('tab', { name: 'English' }).click();
      await expect(englishSlot).toBeVisible();
      await englishSlot
        .locator('[data-testid="picture-file-input"]')
        .setInputFiles({
          name: 'engine-bay.jpg',
          mimeType: 'image/jpeg',
          buffer: await createSmallJpeg(120, 90),
        });
      await expect(englishSlot.locator('img')).toBeVisible({ timeout: 15_000 });

      const publishPromise = adminPage.waitForResponse(
        (response) =>
          response.url().includes(`/api/admin/lessons/${SLUG}`) &&
          response.request().method() === 'PATCH',
      );
      await adminPage.getByRole('button', { name: 'Publish', exact: true }).click();
      const publishResponse = await publishPromise;
      if (publishResponse.status() !== 200) {
        throw new Error(`Publishing failed: ${await publishResponse.text()}`);
      }
      const published = (await publishResponse.json()) as { version: number };
      expect(published.version).toBeGreaterThan(1);
      await expect(
        adminPage.getByText(`Published version ${published.version}.`),
      ).toBeVisible();

      await learnerPage.goto(`/en/academy/lesson/${SLUG}`);
      await expect(learnerPage.locator('#lesson-intro')).toContainText(MARKER);
      const picture = learnerPage.getByTestId('lesson-picture');
      await expect(picture).toHaveCount(1);
      await expect(picture).toContainText('Photo');
      await expect(picture.locator('img')).toHaveAttribute('alt', 'Car engine bay and battery.');

      await learnerPage.goto(`/ar/academy/lesson/${SLUG}`);
      await expect(learnerPage.locator('#lesson-intro')).toContainText(MARKER);
      const arabicPicture = learnerPage.getByTestId('lesson-picture');
      await expect(arabicPicture).toHaveCount(1);
      await expect(arabicPicture).toContainText('صورة');

      await adminPage.goto(`/en/academy/lesson/${SLUG}/history`);
      const versionOneCard = adminPage.locator('li', {
        has: adminPage.getByRole('heading', { name: 'Version 1', exact: true }),
      });
      await expect(versionOneCard).toBeVisible();
      await versionOneCard.getByRole('button', { name: 'Restore' }).click();
      const restorePromise = adminPage.waitForResponse(
        (response) =>
          response.url().includes(`/api/admin/lessons/${SLUG}/restore`) &&
          response.request().method() === 'POST',
      );
      await adminPage
        .getByRole('button', { name: 'Restore version', exact: true })
        .click();
      const restoreResponse = await restorePromise;
      if (restoreResponse.status() !== 200) {
        throw new Error(`Restore failed: ${await restoreResponse.text()}`);
      }

      await learnerPage.goto(`/en/academy/lesson/${SLUG}`);
      await expect(learnerPage.locator('#lesson-intro')).not.toContainText(MARKER);
      await expect(learnerPage.getByTestId('lesson-picture')).toHaveCount(0);

      await learnerPage.goto(`/ar/academy/lesson/${SLUG}`);
      await expect(learnerPage.locator('#lesson-intro')).not.toContainText(MARKER);

      const editResponse = await learnerPage.goto(`/en/academy/lesson/${SLUG}/edit`);
      expect(editResponse?.status()).toBe(404);
      await expect(learnerPage.getByText('Page not found')).toBeVisible();
    } finally {
      await adminContext.close();
      await learnerContext.close();
    }
  } finally {
    if (server) await stopServer(server);
    resetEnvForTests();
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});
