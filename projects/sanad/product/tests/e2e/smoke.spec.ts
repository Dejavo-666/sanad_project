import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { ownPort } from './own-port';

test('redirects / to /en/sign-in', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/en\/sign-in$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
});

test('renders /ar with rtl direction and Arabic text', async ({ page }) => {
  await page.goto('/ar');

  await expect(page).toHaveURL(/\/ar\/sign-in$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'تسجيل الدخول',
  );
  await expect(page.locator('main')).toContainText(/[\u0600-\u06FF]/);
});

test('switches language from /en/sign-in to /ar/sign-in and back', async ({
  page,
}) => {
  await page.goto('/en/sign-in');
  await expect(page).toHaveURL(/\/en\/sign-in$/);

  await page.getByRole('link', { name: 'العربية' }).click();
  await expect(page).toHaveURL(/\/ar\/sign-in$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'تسجيل الدخول',
  );

  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/sign-in$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
});

test('returns 404 for unknown locale /fr', async ({ page }) => {
  const response = await page.goto('/fr');

  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('returns ok from /api/health', async ({ request }) => {
  const response = await request.get('/api/health');

  expect(response.status()).toBe(200);
  await expect(response.json()).resolves.toEqual({ ok: true, app: 'sanad' });
});

test('applies 1.6 line height on /en and 1.8 on /ar', async ({ page }) => {
  await page.goto('/en/sign-in');
  const enRatio = await page
    .locator('main p')
    .first()
    .evaluate((el) => {
      const style = window.getComputedStyle(el);
      return parseFloat(style.lineHeight) / parseFloat(style.fontSize);
    });
  expect(enRatio).toBeCloseTo(1.6, 1);

  await page.goto('/ar/sign-in');
  const arRatio = await page
    .locator('main p')
    .first()
    .evaluate((el) => {
      const style = window.getComputedStyle(el);
      return parseFloat(style.lineHeight) / parseFloat(style.fontSize);
    });
  expect(arRatio).toBeCloseTo(1.8, 1);
});

test('a broken .env value stops startup with one plain line and exit code 1', async () => {
  test.setTimeout(60_000); // wf-ok: starts and stops one real production server process
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-broken-env-'));
  const nextBin = path.join(
    process.cwd(),
    'node_modules',
    'next',
    'dist',
    'bin',
    'next',
  );
  const child = spawn(
    process.execPath,
    [nextBin, 'start', '-H', '127.0.0.1', '-p', String(ownPort(3116))],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        APP_URL: 'not-a-url',
        BETTER_AUTH_SECRET: 'sanad-broken-env-test-secret-0123456789',
        DATA_DIR: dataDir,
        AI_PROVIDER: 'gemini',
        ALLOW_TEST_AI: '',
        RELAX_AUTH_LIMITS: '',
        NEXT_TELEMETRY_DISABLED: '1',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );
  let output = '';
  child.stdout?.on('data', (chunk: Buffer) => {
    output += chunk.toString('utf8');
  });
  child.stderr?.on('data', (chunk: Buffer) => {
    output += chunk.toString('utf8');
  });
  try {
    const exitCode = await new Promise<number | null>((resolve, reject) => {
      const signal = AbortSignal.timeout(30_000);
      signal.addEventListener(
        'abort',
        () =>
          reject(
            new Error(`Broken-env server did not exit. Output:\n${output}`),
          ),
        { once: true },
      );
      child.once('error', reject);
      child.once('close', resolve);
    });
    expect(exitCode).toBe(1);
    const configLines = output
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.includes('Invalid environment configuration'));
    expect(configLines, output).toHaveLength(1);
    expect(configLines[0]).toMatch(/APP_URL/);
    expect(configLines[0]).toMatch(/http:\/\/ or https:\/\//);
    expect(configLines[0]).not.toContain('not-a-url');
    expect(output).not.toMatch(/\n\s+at\s/);
  } finally {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});
