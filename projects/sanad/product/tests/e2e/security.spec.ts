import fs from 'node:fs';
import os from 'node:os';
import { gzipSync } from 'node:zlib';
import type { ChildProcess } from 'node:child_process';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import {
  HARDENING_ACCOUNTS,
  HARDENING_ORIGIN,
  HARDENING_PASSWORD,
  HARDENING_PORT,
  createHardeningContext,
  makeHardeningTempDir,
  resetHardeningSessionCache,
  seedHardeningData,
  startHardeningServer,
  stopHardeningServer,
  waitForHardeningHealth,
  type HardeningRole,
  type HardeningSeeds,
} from './hardening-helpers';
import { getPageList } from './page-list';

const CSP_MESSAGE_PATTERN =
  /content security policy|securitypolicyviolation|refused to (load|execute|evaluate|apply|connect|frame|run|behave)|csp/i;

let server: ChildProcess | null = null;
let seeds: HardeningSeeds;
let dataDir = '';

test.beforeAll(async () => {
  test.setTimeout(240_000); // wf-ok: server startup and test database seed need time
  resetHardeningSessionCache();
  dataDir = makeHardeningTempDir();
  seeds = await seedHardeningData(dataDir);
  server = startHardeningServer(dataDir);
  await waitForHardeningHealth();
});

test.afterAll(async () => {
  if (server) {
    await stopHardeningServer(server);
    server = null;
  }
  if (dataDir) {
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});

async function cspViolations(page: Page): Promise<unknown[]> {
  return await page.evaluate(() => {
    const store = window as unknown as { __sanadCspViolations?: unknown[] };
    return store.__sanadCspViolations ?? [];
  });
}

function watchCspConsole(page: Page, issues: string[]): void {
  page.on('console', (message) => {
    const text = message.text();
    if (CSP_MESSAGE_PATTERN.test(text)) {
      issues.push(`${page.url()} console.${message.type()}: ${text}`);
    }
  });
  page.on('pageerror', (error) => {
    if (CSP_MESSAGE_PATTERN.test(error.message)) {
      issues.push(`${page.url()} pageerror: ${error.message}`);
    }
  });
}

test('security headers, redirects and file responses are correct', async ({
  browser,
}) => {
  const guestContext = await browser.newContext({ baseURL: HARDENING_ORIGIN });
  try {
    const pageResponse = await guestContext.request.get(
      `${HARDENING_ORIGIN}/en/sign-in`,
    );
    expect(pageResponse.status()).toBe(200);
    const headers = pageResponse.headers();
    const csp = headers['content-security-policy'] ?? '';
    expect(csp).toContain("default-src 'self'");
    expect(csp).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
    expect(csp).not.toContain("'unsafe-eval'");
    expect(csp).toContain("style-src 'self' 'unsafe-inline'");
    const styleDirective = csp
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith('style-src'));
    expect(styleDirective).toBe("style-src 'self' 'unsafe-inline'");
    expect(styleDirective).not.toContain('nonce-');
    expect(csp).toContain("img-src 'self' blob: data:");
    expect(csp).toContain("media-src 'self' blob: data:");
    expect(csp).toContain("frame-src 'self'");
    expect(csp).toContain("manifest-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'none'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['permissions-policy']).toBe(
      'camera=(self), microphone=(self), screen-wake-lock=(self), geolocation=(), payment=(), usb=()',
    );
    expect(headers['strict-transport-security']).toBeUndefined();

    const redirect = await guestContext.request.get(
      `${HARDENING_ORIGIN}/sign-in`,
      { maxRedirects: 0 },
    );
    expect([307, 308, 302, 303]).toContain(redirect.status());
    expect(redirect.headers()['location']).toContain('/en/sign-in');
    expect(redirect.headers()['content-security-policy']).toContain(
      "default-src 'self'",
    );

    const cookieRedirect = await guestContext.request.get(
      `${HARDENING_ORIGIN}/sign-in`,
      {
        maxRedirects: 0,
        headers: { Cookie: 'NEXT_LOCALE=ar' },
      },
    );
    expect(cookieRedirect.headers()['location']).toContain('/ar/sign-in');

    const arabicResponse = await guestContext.request.get(
      `${HARDENING_ORIGIN}/ar/sign-in`,
    );
    const arabicHtml = await arabicResponse.text();
    expect(arabicHtml).toMatch(/<html[^>]*lang="ar"/);
    const localeHeader =
      arabicResponse.headers()['x-next-intl-locale'] ??
      arabicResponse.headers()['x-middleware-request-x-next-intl-locale'];
    if (localeHeader !== undefined) {
      expect(localeHeader).toBe('ar');
    }
  } finally {
    await guestContext.close();
  }

  const userContext = await createHardeningContext(browser, 'user', 'en');
  try {
    const profile = await userContext.request.get(
      `${HARDENING_ORIGIN}/api/profile`,
    );
    expect(profile.status()).toBe(200);
    expect(profile.headers()['cache-control']).toContain('private');
    expect(profile.headers()['cache-control']).toContain('no-store');

    const exported = await userContext.request.get(
      `${HARDENING_ORIGIN}/api/account/export`,
    );
    expect(exported.status()).toBe(200);
    expect(exported.headers()['x-content-type-options']).toBe('nosniff');
    expect(exported.headers()['content-disposition']).toContain('attachment');
    expect(exported.headers()['content-disposition']).toContain(
      'sanad-account-export.json',
    );
    expect(exported.headers()['cache-control']).toContain('private');
    expect(exported.headers()['cache-control']).toContain('no-store');

    const upload = await userContext.request.get(
      `${HARDENING_ORIGIN}/api/uploads/${seeds.uploadId}`,
    );
    expect(upload.status()).toBe(200);
    expect(upload.headers()['content-type']).toContain('image/jpeg');
    expect(upload.headers()['x-content-type-options']).toBe('nosniff');
    expect(upload.headers()['content-security-policy']).toContain(
      "default-src 'none'",
    );

    const audioRange = await userContext.request.get(
      `${HARDENING_ORIGIN}/api/uploads/${seeds.audioUploadId}`,
      { headers: { Range: 'bytes=0-10' } },
    );
    expect(audioRange.status()).toBe(206);
    expect(audioRange.headers()['accept-ranges']).toBe('bytes');

    const pdf = await userContext.request.get(
      `${HARDENING_ORIGIN}/api/documents/${seeds.documentId}/file`,
    );
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()['content-type']).toContain('application/pdf');
    expect(pdf.headers()['content-security-policy']).toContain(
      "frame-ancestors 'self'",
    );
    expect(pdf.headers()['x-content-type-options']).toBe('nosniff');

    const crossSite = await userContext.request.patch(
      `${HARDENING_ORIGIN}/api/profile`,
      {
        headers: { Origin: 'https://evil.example' },
        data: { city: 'Irbid' },
      },
    );
    expect(crossSite.status()).toBe(403);
  } finally {
    await userContext.close();
  }
});

test('every page opens in both languages with no CSP error', async ({
  browser,
}) => {
  test.setTimeout(900_000); // wf-ok: all pages in both languages for CSP
  const viewport = test.info().project.use.viewport ?? undefined;
  for (const locale of ['en', 'ar'] as const) {
    const contexts = new Map<HardeningRole, BrowserContext>();
    const pages = new Map<HardeningRole, Page>();
    const issues: string[] = [];
    try {
      for (const role of [
        'guest',
        'user',
        'unonboarded',
        'reviewer',
        'admin',
      ] as const) {
        const context = await createHardeningContext(
          browser,
          role,
          locale,
          viewport,
        );
        contexts.set(role, context);
        const page = await context.newPage();
        watchCspConsole(page, issues);
        pages.set(role, page);
      }

      for (const entry of getPageList(locale, seeds)) {
        issues.length = 0;
        const page = pages.get(entry.access)!;
        await page.goto(entry.url, { waitUntil: 'load' });
        await expect(
          page.locator('h1').first(),
          `${locale} ${entry.url}`,
        ).toBeVisible({ timeout: 20_000 });
        expect(await cspViolations(page), `${locale} ${entry.url}`).toEqual([]);
        expect(issues, `${locale} ${entry.url}`).toEqual([]);
      }
    } finally {
      for (const context of contexts.values()) {
        await context.close();
      }
    }
  }
});

test('unknown addresses with a dot show their not-found page without a CSP error', async ({
  browser,
}) => {
  for (const locale of ['en', 'ar'] as const) {
    const context = await createHardeningContext(browser, 'guest', locale);
    const page = await context.newPage();
    const issues: string[] = [];
    watchCspConsole(page, issues);
    try {
      const response = await page.goto(`/${locale}/missing.page`, {
        waitUntil: 'load',
      });
      expect(
        response?.headers()['content-security-policy'] ?? '',
        `${locale} missing.page CSP header`,
      ).toContain("default-src 'self'");
      await expect(
        page.locator('h1').first(),
        `${locale} missing.page heading`,
      ).toBeVisible({ timeout: 20_000 });
      expect(issues, `${locale} missing.page console`).toEqual([]);
      expect(
        await cspViolations(page),
        `${locale} missing.page violations`,
      ).toEqual([]);
    } finally {
      await context.close();
    }
  }
});

test('untrusted script text is shown as text, not run', async ({ browser }) => {
  const userContext = await createHardeningContext(browser, 'user', 'en');
  const page = await userContext.newPage();
  const issues: string[] = [];
  watchCspConsole(page, issues);
  try {
    const marker = '<script>window.__sanadXss=1</script>';
    await page.goto(`/en/projects/${seeds.projectId}`, { waitUntil: 'load' });
    await expect(page.locator('h1')).toContainText(marker);
    expect(await page.evaluate(() => (window as { __sanadXss?: number }).__sanadXss)).toBeUndefined();

    await page.goto(`/en/u/${seeds.handle}`, { waitUntil: 'load' });
    await expect(page.locator('h1')).toContainText(marker);
    expect(await page.evaluate(() => (window as { __sanadXss?: number }).__sanadXss)).toBeUndefined();

    await page.goto(`/en/expert/${seeds.conversationId}`, {
      waitUntil: 'load',
    });
    await expect(
      page
        .getByTestId('expert-user-message')
        .filter({ hasText: 'The label reads' }),
    ).toContainText(marker);
    expect(await page.evaluate(() => (window as { __sanadXss?: number }).__sanadXss)).toBeUndefined();
    expect(issues).toEqual([]);
  } finally {
    await userContext.close();
  }
});

test('PDF viewer, photo preview, audio playback and the suggestion frame work', async ({
  browser,
}) => {
  const userContext = await createHardeningContext(browser, 'user', 'en');
  const page = await userContext.newPage();
  const issues: string[] = [];
  watchCspConsole(page, issues);
  try {
    await page.goto('/en/saved', { waitUntil: 'load' });
    await expect(page.locator('h1').first()).toBeVisible();
    const pdfResponsePromise = page.waitForResponse(
      (response) =>
        response.url().includes(`/api/documents/${seeds.documentId}/file`) &&
        response.request().method() === 'GET',
    );
    await page.getByTestId('document-card-open').first().click();
    const pdfResponse = await pdfResponsePromise;
    expect(pdfResponse.status()).toBe(200);
    await expect(page.getByTestId('document-pdf-frame')).toBeVisible();
    await page.keyboard.press('Escape');

    await page.goto('/en/design/uploads', { waitUntil: 'load' });
    await expect(page.locator('h1').first()).toBeVisible();
    await page
      .getByTestId('upload-card-image')
      .first()
      .getByRole('button', { name: /^View photo/ })
      .click();
    const viewerImage = page.getByTestId('photo-viewer-image');
    await expect(viewerImage).toBeVisible();
    await expect
      .poll(() =>
        viewerImage.evaluate((image) => {
          const img = image as HTMLImageElement;
          return img.complete && img.naturalWidth > 0;
        }),
      )
      .toBe(true);
    await page.keyboard.press('Escape');

    const audio = page.locator('audio').first();
    await expect(audio).toBeVisible();
    const playback = await audio.evaluate(async (element) => {
      const media = element as HTMLAudioElement;
      media.muted = true;
      media.load();
      await new Promise<void>((resolve, reject) => {
        if (media.readyState >= 1) {
          resolve();
          return;
        }
        const onReady = () => resolve();
        const onError = () => reject(new Error('audio could not load'));
        media.addEventListener('loadedmetadata', onReady, { once: true });
        media.addEventListener('error', onError, { once: true });
      });
      await media.play();
      const state = { readyState: media.readyState, paused: media.paused };
      media.pause();
      return state;
    });
    expect(playback.readyState).toBeGreaterThan(0);
    expect(playback.paused).toBe(false);

    await page.goto(`/en/projects/${seeds.projectId}`, { waitUntil: 'load' });
    const suggestionFrame = page.getByTestId('manual-search-suggestions');
    await expect(suggestionFrame).toBeVisible();
    expect(await suggestionFrame.getAttribute('sandbox')).toBe(
      'allow-popups allow-popups-to-escape-sandbox',
    );
    expect(await suggestionFrame.getAttribute('srcdoc')).toContain(
      '<style>',
    );

    const frames = page.frames().filter((frame) => frame !== page.mainFrame());
    const suggestion = frames.find((frame) =>
      frame.name() === '' || frame.url().startsWith('about:'),
    );
    expect(suggestion).toBeDefined();
    await expect(
      suggestion!.locator('a', { hasText: 'Bosch WAN28281GB service manual' }),
    ).toBeVisible();
    const color = await suggestion!
      .locator('.related')
      .evaluate((element) => getComputedStyle(element).color);
    expect(color).toBe('rgb(11, 85, 99)');
    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      suggestion!
        .locator('a', { hasText: 'Bosch WAN28281GB service manual' })
        .click(),
    ]);
    expect(popup).toBeDefined();
    await expect.poll(() => popup.url(), { timeout: 10_000 }).toContain(
      'google.com/search',
    );
    await popup.close();

    expect(await cspViolations(page), issues.join('\n')).toEqual([]);
    expect(issues).toEqual([]);
  } finally {
    await userContext.close();
  }
});

test('home page first load sends under 250 KB of scripts', async ({ browser }) => {
  test.setTimeout(90_000); // wf-ok: sign-in and home navigation on the test server
  const viewport = test.info().project.use.viewport ?? undefined;
  const loginContext = await browser.newContext({
    baseURL: HARDENING_ORIGIN,
    ...(viewport ? { viewport } : {}),
  });
  let cookies: Awaited<ReturnType<BrowserContext['cookies']>> = [];
  try {
    const loginPage = await loginContext.newPage();
    await loginPage.goto('/en/sign-in', { waitUntil: 'load' });
    await loginPage
      .locator('input[name="email"]')
      .fill(HARDENING_ACCOUNTS.user.email);
    await loginPage
      .locator('input[name="password"]')
      .fill(HARDENING_PASSWORD);
    await loginPage.locator('button[type="submit"]').click();
    await loginPage.waitForURL(/\/en\/home$/);
    cookies = await loginContext.cookies();
  } finally {
    await loginContext.close();
  }

  const context = await browser.newContext({
    baseURL: HARDENING_ORIGIN,
    ...(viewport ? { viewport } : {}),
  });
  try {
    await context.addCookies(cookies);
    const page = await context.newPage();
    const response = await page.goto('/en/home', { waitUntil: 'load' });
    expect(response).not.toBeNull();
    await expect(page.locator('h1').first()).toBeVisible();
    const scripts = await page.evaluate(() => {
      const entries = performance.getEntriesByType(
        'resource',
      ) as PerformanceResourceTiming[];
      return entries
        .filter(
          (entry) =>
            entry.initiatorType === 'script' ||
            /\.js(?:\?|$)/.test(entry.name),
        )
        .map((entry) => ({
          name: entry.name,
          transferred: Math.max(entry.transferSize, entry.encodedBodySize),
        }));
    });
    const listed = scripts
      .map((entry) => `${entry.name.split('/').pop()}: ${entry.transferred}`)
      .join(', ');
    const total = scripts.reduce((sum, entry) => sum + entry.transferred, 0);
    console.log(
      `First-load home scripts (${scripts.length}, ${total} bytes): ${listed}`,
    );
    const html = await response!.text();
    const compressedHtml = gzipSync(Buffer.from(html, 'utf8')).byteLength;
    console.log(
      `Home HTML: ${html.length} bytes uncompressed, ${compressedHtml} bytes gzip`,
    );
    expect(total, `scripts transferred: ${listed}`).toBeLessThan(250 * 1024);
  } finally {
    await context.close();
  }
});

test('manifest and icons are served with static headers and no language redirect', async ({ browser }) => {
  const context = await browser.newContext({ baseURL: HARDENING_ORIGIN });
  try {
    const response = await context.request.get('/manifest.webmanifest', { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    const headers = response.headers();
    expect(headers['content-type']).toMatch(/application\/(manifest\+)?json/);
    expect(headers['location']).toBeUndefined();
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['permissions-policy']).toContain('screen-wake-lock=(self)');
    const manifest = (await response.json()) as {
      name?: string;
      icons?: Array<{ src: string; type?: string }>;
    };
    expect(manifest.name).toBe('Sanad');
    expect(manifest.icons?.length).toBeGreaterThanOrEqual(4);
    for (const icon of manifest.icons ?? []) {
      const iconResponse = await context.request.get(icon.src, { maxRedirects: 0 });
      expect(iconResponse.status(), icon.src).toBe(200);
      expect(iconResponse.headers()['location'], icon.src).toBeUndefined();
      expect(iconResponse.headers()['x-content-type-options'], icon.src).toBe('nosniff');
      expect(iconResponse.headers()['content-type'], icon.src).toContain(
        icon.type ?? 'image/',
      );
    }
    const signInHtml = await (await context.request.get('/en/sign-in')).text();
    const link = /<link[^>]*rel="apple-touch-icon"[^>]*>/.exec(signInHtml)?.[0] ?? '';
    const applePath = /href="([^"]+)"/.exec(link)?.[1]?.replaceAll('&amp;', '&') ?? '';
    expect(applePath, 'apple touch icon link').not.toBe('');
    const apple = await context.request.get(applePath, { maxRedirects: 0 });
    expect(apple.status()).toBe(200);
    expect(apple.headers()['content-type']).toContain('image/png');
    expect(apple.headers()['x-content-type-options']).toBe('nosniff');
  } finally {
    await context.close();
  }
});

test('answers on localhost and not on any network address', async () => {
  const local = await fetch(`${HARDENING_ORIGIN}/api/health`, {
    signal: AbortSignal.timeout(5000),
  });
  expect(local.status).toBe(200);
  const probes = ['127.0.0.2'];
  for (const entries of Object.values(os.networkInterfaces())) {
    for (const entry of entries ?? []) {
      if (entry.family === 'IPv4' && !entry.internal) probes.push(entry.address);
    }
  }
  for (const address of probes) {
    let answered = false;
    try {
      const response = await fetch(
        `http://${address}:${HARDENING_PORT}/api/health`,
        { signal: AbortSignal.timeout(3000) },
      );
      answered = response.ok;
    } catch {
      answered = false;
    }
    expect(answered, `${address} must not reach Sanad`).toBe(false);
  }
});

