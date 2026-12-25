import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import type { Browser, BrowserContext } from '@playwright/test';
import { resetEnvForTests } from '../../src/lib/env';
import type { PageFixtures } from './page-list';
import { ownPort } from './own-port';
import { waitForForm } from './helpers';

export const HARDENING_PORT = ownPort(3106);
export const HARDENING_ORIGIN = `http://localhost:${HARDENING_PORT}`;
export const HARDENING_PASSWORD = 'WorkshopPass123!';
export const HARDENING_SECRET = 'sanad-hardening-e2e-secret-0123456789abcdef';
export const HARDENING_ACCOUNTS = {
  user: { email: 'hardening-user@example.com', name: 'Layla Learner' },
  unonboarded: { email: 'hardening-new@example.com', name: 'New Learner' },
  reviewer: { email: 'hardening-reviewer@example.com', name: 'Huda Reviewer' },
  admin: { email: 'hardening-admin@example.com', name: 'Laila Admin' },
} as const;
export type HardeningRole = 'guest' | 'user' | 'unonboarded' | 'reviewer' | 'admin';
export type HardeningSeeds = PageFixtures & {
  userEmail: string; unonboardedEmail: string; reviewerEmail: string;
  adminEmail: string; userId: string; reviewerId: string; adminId: string;
  unonboardedId: string; uploadId: string; audioUploadId: string;
  documentId: string; guideId: string;
};

type SavedCookies = Awaited<ReturnType<BrowserContext['cookies']>>;
const sessionCookies = new Map<HardeningRole, SavedCookies>();

/** Clear cached sign-in cookies when a new test server and data folder start. */
export function resetHardeningSessionCache(): void {
  sessionCookies.clear();
}

export function emailForRole(role: HardeningRole): string {
  if (role === 'user') return HARDENING_ACCOUNTS.user.email;
  if (role === 'unonboarded') return HARDENING_ACCOUNTS.unonboarded.email;
  if (role === 'reviewer') return HARDENING_ACCOUNTS.reviewer.email;
  if (role === 'admin') return HARDENING_ACCOUNTS.admin.email;
  return '';
}

async function loginCookiesForRole(
  browser: Browser,
  role: Exclude<HardeningRole, 'guest'>,
  locale: 'en' | 'ar',
): Promise<SavedCookies> {
  const cached = sessionCookies.get(role);
  if (cached) return cached;

  const context = await browser.newContext({ baseURL: HARDENING_ORIGIN });
  try {
    const page = await context.newPage();
    await page.goto(`/${locale}/sign-in`);
    await waitForForm(page);
    await page.locator('input[name="email"]').fill(emailForRole(role));
    await page.locator('input[name="password"]').fill(HARDENING_PASSWORD);
    await page.locator('button[type="submit"]').click();
    const destination = role === 'unonboarded' ? 'onboarding' : 'home';
    // Sign-in follows the profile language, which may differ from the page language.
    await page.waitForURL(new RegExp(`/(en|ar)/${destination}$`));
    const cookies = await context.cookies();
    sessionCookies.set(role, cookies);
    return cookies;
  } finally {
    await context.close();
  }
}

export async function createHardeningContext(
  browser: Browser,
  role: HardeningRole,
  locale: 'en' | 'ar',
  viewport?: { width: number; height: number },
): Promise<BrowserContext> {
  const context = await browser.newContext({
    baseURL: HARDENING_ORIGIN,
    ...(viewport ? { viewport } : {}),
  });
  try {
    if (role !== 'guest') {
      const cookies = await loginCookiesForRole(browser, role, locale);
      if (cookies.length > 0) await context.addCookies(cookies);
    }
    await context.addInitScript(() => {
      const store = window as unknown as {
        __sanadCspViolations?: Array<Record<string, string | number>>;
      };
      store.__sanadCspViolations = [];
      document.addEventListener('securitypolicyviolation', (event) => {
        store.__sanadCspViolations?.push({
          blockedURI: event.blockedURI,
          violatedDirective: event.violatedDirective,
          effectiveDirective: event.effectiveDirective,
          originalPolicy: event.originalPolicy,
          sourceFile: event.sourceFile,
          sample: event.sample,
          lineNumber: event.lineNumber,
          columnNumber: event.columnNumber,
        });
      });
    });
    return context;
  } catch (error) {
    await context.close();
    throw error;
  }
}

export function makeHardeningTempDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-hardening-e2e-'));
}

export function applyHardeningEnv(dataDir: string, origin: string = HARDENING_ORIGIN): void {
  process.env.DATA_DIR = dataDir;
  process.env.APP_URL = origin;
  process.env.BETTER_AUTH_SECRET = HARDENING_SECRET;
  process.env.AI_PROVIDER = 'scripted';
  process.env.ALLOW_TEST_AI = '1';
  process.env.RELAX_AUTH_LIMITS = '1';
  delete process.env.GEMINI_API_KEY;
  resetEnvForTests();
}

export function startHardeningServer(
  dataDir: string,
  port: number = HARDENING_PORT,
): ChildProcess {
  const origin = `http://localhost:${port}`;
  const nextBin = path.join(process.cwd(), 'node_modules', 'next', 'dist', 'bin', 'next');
  return spawn(
    process.execPath,
    [nextBin, 'start', '-H', '127.0.0.1', '-p', String(port)],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        DATA_DIR: dataDir,
        APP_URL: origin,
        BETTER_AUTH_SECRET: HARDENING_SECRET,
        AI_PROVIDER: 'scripted',
        ALLOW_TEST_AI: '1',
        RELAX_AUTH_LIMITS: '1',
        EMAIL_PROVIDER: 'file',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );
}

export async function waitForHardeningHealth(
  origin: string = HARDENING_ORIGIN,
): Promise<void> {
  for (let attempt = 0; attempt < 180; attempt += 1) {
    try {
      const response = await fetch(`${origin}/api/health`, {
        signal: AbortSignal.timeout(5000),
      });
      if (response.ok) return;
    } catch {
      // wf-ok: the local test server health endpoint is still starting.
    }
    await sleep(500);
  }
  throw new Error('The hardening e2e server did not start.');
}

export async function stopHardeningServer(server: ChildProcess): Promise<void> {
  if (server.exitCode !== null || server.signalCode !== null) return;
  const exited = new Promise<void>((resolve) => {
    server.once('exit', () => resolve());
  });
  server.kill('SIGTERM');
  await Promise.race([
    exited,
    sleep(8000).then(() => {
      if (server.exitCode === null && server.signalCode === null) {
        server.kill('SIGKILL');
      }
    }),
  ]);
  await exited;
}
