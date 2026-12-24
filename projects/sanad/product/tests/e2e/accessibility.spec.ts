import fs from 'node:fs';
import type { ChildProcess } from 'node:child_process';
import {
  expect,
  test,
  type BrowserContext,
  type Page,
} from '@playwright/test';
import {
  expectLayoutPage,
  message,
  projectViewport,
  seriousAxeViolations,
} from './accessibility-helpers';
import {
  HARDENING_ACCOUNTS,
  HARDENING_ORIGIN,
  HARDENING_PASSWORD,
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
import { runKeyboardJourney } from './accessibility-keyboard';
import { getPageList } from './page-list';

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

test('every page passes axe in both languages at this size', async ({
  browser,
}) => {
  test.setTimeout(900_000); // wf-ok: all pages in both languages with axe
  const viewport = projectViewport();
  for (const locale of ['en', 'ar'] as const) {
    const contexts = new Map<HardeningRole, BrowserContext>();
    const pages = new Map<HardeningRole, Page>();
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
        pages.set(role, await context.newPage());
      }

      for (const entry of getPageList(locale, seeds)) {
        const page = pages.get(entry.access)!;
        await page.goto(entry.url, { waitUntil: 'load' });
        await expect(
          page.locator('h1').first(),
          `${locale} ${entry.url}`,
        ).toBeVisible({ timeout: 20_000 });
        await expectLayoutPage(page, `${locale} ${entry.url}`);
        const blocking = await seriousAxeViolations(page);
        expect(blocking, `${locale} ${entry.url}: ${blocking.join(', ')}`).toEqual(
          [],
        );
      }
    } finally {
      for (const context of contexts.values()) {
        await context.close();
      }
    }
  }
});

test('axe finds no serious violation in parts that appear after a press', async ({
  browser,
}) => {
  test.setTimeout(360_000); // wf-ok: multi page accessibility interaction sweep
  const viewport = projectViewport();
  for (const locale of ['en', 'ar'] as const) {
    const userContext = await createHardeningContext(
      browser,
      'user',
      locale,
      viewport,
    );
    const page = await userContext.newPage();
    try {
      // A dialog: account delete confirmation on the profile page.
      await page.goto(`/${locale}/profile`, { waitUntil: 'load' });
      await page
        .getByRole('button', {
          name: message(locale, 'accounts', 'profile.deleteButton'),
        })
        .click();
      await expect(page.locator('dialog[open]')).toBeVisible();
      expect(
        await seriousAxeViolations(page),
        `${locale}: dialog axe`,
      ).toEqual([]);
      await page
        .getByRole('button', { name: message(locale, 'ui', 'actions.cancel') })
        .click();
      await expect(page.locator('dialog[open]')).toHaveCount(0);

      // A form error: wrong sign-in password.
      const errorContext = await createHardeningContext(
        browser,
        'guest',
        locale,
        viewport,
      );
      try {
        const errorPage = await errorContext.newPage();
        await errorPage.goto(`/${locale}/sign-in`, { waitUntil: 'load' });
        await errorPage
          .locator('input[name="email"]')
          .fill(HARDENING_ACCOUNTS.user.email);
        await errorPage
          .locator('input[name="password"]')
          .fill('WrongPassword999!');
        await errorPage.locator('button[type="submit"]').click();
        await expect(errorPage.locator('[role="alert"]').first()).toBeVisible({
          timeout: 15_000,
        });
        expect(
          await seriousAxeViolations(errorPage),
          `${locale}: form error axe`,
        ).toEqual([]);
      } finally {
        await errorContext.close();
      }

      // A photo viewer.
      await page.goto(`/${locale}/design/uploads`, { waitUntil: 'load' });
      const viewPhotoName = message(locale, 'uploads', 'grid.openPhoto').replace(
        '{name}',
        'washer-drain-filter.jpg',
      );
      await page
        .getByTestId('upload-card-image')
        .first()
        .getByRole('button', { name: viewPhotoName })
        .click();
      await expect(page.getByTestId('photo-viewer-image')).toBeVisible();
      expect(
        await seriousAxeViolations(page),
        `${locale}: photo viewer axe`,
      ).toEqual([]);
      await page.keyboard.press('Escape');

      // The emergency box on a low-risk guide step is still content people can open.
      await page.goto(
        `/${locale}/projects/${seeds.projectId}/guide/step/${encodeURIComponent(seeds.projectStepKey)}`,
        { waitUntil: 'load' },
      );
      await expect(page.getByTestId('step-page')).toBeVisible();
      await page.getByTestId('stop-button').first().click();
      await expect(page.getByTestId('emergency-box')).toBeVisible();
      expect(
        await seriousAxeViolations(page),
        `${locale}: emergency box axe`,
      ).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(page.locator('dialog[open]')).toHaveCount(0);
      await expect(page.getByTestId('emergency-box')).not.toBeVisible();

      // A plan limit notice after sending a message when the day's amount is used.
      await page.goto(`/${locale}/projects/${seeds.projectId}`, {
        waitUntil: 'load',
      });
      const assistantInput = page.getByTestId('expert-message-input');
      await expect(assistantInput).toBeVisible();
      await assistantInput.fill(
        locale === 'ar'
          ? 'ماذا أفحص بعد تنظيف الفلتر؟'
          : 'What should I check next after cleaning the filter?',
      );
      await page.getByTestId('expert-send-button').click();
      await expect(page.getByTestId('limit-notice')).toBeVisible({
        timeout: 20_000,
      });
      expect(
        await seriousAxeViolations(page),
        `${locale}: limit notice axe`,
      ).toEqual([]);
    } finally {
      await userContext.close();
    }

    // The More menu appears at phone and tablet widths.
    const phoneContext = await createHardeningContext(
      browser,
      'user',
      locale,
      { width: 375, height: 812 },
    );
    try {
      const phonePage = await phoneContext.newPage();
      await phonePage.goto(`/${locale}/home`, { waitUntil: 'load' });
      const moreButton = phonePage
        .getByRole('button', { name: message(locale, 'nav', 'more') })
        .first();
      await expect(moreButton).toBeVisible();
      await moreButton.click();
      await expect(phonePage.locator('dialog[open]')).toBeVisible();
      expect(
        await seriousAxeViolations(phonePage),
        `${locale}: More menu axe`,
      ).toEqual([]);
    } finally {
      await phoneContext.close();
    }
  }
});

test('keyboard path: sign in, describe a problem, open guide, finish a step, dialog, share post and quiz', async ({
  browser,
}) => {
  test.setTimeout(420_000); // wf-ok: keyboard journey in both languages
  const viewport = projectViewport();
  for (const locale of ['en', 'ar'] as const) {
    const context = await browser.newContext({
      baseURL: HARDENING_ORIGIN,
      ...(viewport ? { viewport } : {}),
    });
    const page = await context.newPage();
    try {
      await runKeyboardJourney(page, locale, seeds);
    } finally {
      await context.close();
    }
  }
});

test('200% text size on a phone does not cause sideways page scrolling', async ({
  browser,
}) => {
  test.setTimeout(300_000); // wf-ok: several phone pages at double text size
  const context = await browser.newContext({
    baseURL: HARDENING_ORIGIN,
    viewport: { width: 375, height: 812 },
  });
  try {
    const page = await context.newPage();
    await page.goto('/en/sign-in', { waitUntil: 'load' });
    await page.locator('input[name="email"]').fill(HARDENING_ACCOUNTS.user.email);
    await page.locator('input[name="password"]').fill(HARDENING_PASSWORD);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/en\/home$/);

    const paths: string[] = [];
    for (const locale of ['en', 'ar'] as const) {
      paths.push(
        `/${locale}/home`,
        `/${locale}/projects/${seeds.projectId}`,
        `/${locale}/projects/${seeds.projectId}/guide/step/${encodeURIComponent(seeds.projectStepKey)}`,
        `/${locale}/explore`,
        `/${locale}/community`,
        `/${locale}/search`,
      );
    }
    for (const url of paths) {
      await page.goto(url, { waitUntil: 'load' });
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '200%';
      });
      await expect(page.locator('h1').first()).toBeVisible();
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      let hint = '';
      if (overflow.scrollWidth > overflow.clientWidth + 1) {
        const offenders = await page.evaluate(() => {
          const width = document.documentElement.clientWidth;
          const isClipped = (element: Element): boolean => {
            let parent = element.parentElement;
            while (parent && parent !== document.body) {
              const style = getComputedStyle(parent);
              if (
                style.overflowX !== 'visible' &&
                style.overflowX !== 'clip' &&
                parent.getBoundingClientRect().right <= width + 1
              ) {
                return true;
              }
              if (
                style.overflowX === 'clip' &&
                parent.getBoundingClientRect().right <= width + 1
              ) {
                return true;
              }
              parent = parent.parentElement;
            }
            return false;
          };
          return Array.from(document.querySelectorAll('body *'))
            .map((element) => ({
              element,
              rect: element.getBoundingClientRect(),
            }))
            .filter(
              ({ element, rect }) =>
                rect.width > 0 &&
                (rect.right > width + 1 || rect.left < -1) &&
                !isClipped(element),
            )
            .slice(0, 6)
            .map(({ element, rect }) => {
              const className = element.getAttribute('class') ?? '';
              const text = (element.textContent ?? '')
                .replace(/\s+/g, ' ')
                .trim()
                .slice(0, 30);
              return `<${element.tagName.toLowerCase()} class="${className.slice(0, 80)}" left=${Math.round(rect.left)} right=${Math.round(rect.right)} width=${Math.round(rect.width)}>${text}`;
            });
        });
        hint = `; offenders: ${offenders.join(' | ')}`;
      }
      expect(
        overflow.scrollWidth,
        `${url} sideways scrolling at 200% text${hint}`,
      ).toBeLessThanOrEqual(overflow.clientWidth + 1);
    }
  } finally {
    await context.close();
  }
});

test('reduced motion turns off transitions, animations and smooth scrolling', async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: HARDENING_ORIGIN,
    reducedMotion: 'reduce',
  });
  try {
    const page = await context.newPage();
    await page.goto('/en/sign-in', { waitUntil: 'load' });
    await page.locator('input[name="email"]').fill(HARDENING_ACCOUNTS.user.email);
    await page.locator('input[name="password"]').fill(HARDENING_PASSWORD);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/en\/home$/);

    for (const url of [
      '/en/home',
      `/en/projects/${seeds.projectId}/guide/step/${encodeURIComponent(seeds.projectStepKey)}`,
      '/ar/home',
      `/ar/projects/${seeds.projectId}/guide/step/${encodeURIComponent(seeds.projectStepKey)}`,
    ]) {
      await page.goto(url, { waitUntil: 'load' });
      const motion = await page.evaluate(() => {
        const all = Array.from(document.querySelectorAll('*'));
        let maxTransition = 0;
        let maxAnimation = 0;
        for (const element of all.slice(0, 500)) {
          const style = getComputedStyle(element);
          for (const duration of style.transitionDuration.split(',')) {
            maxTransition = Math.max(
              maxTransition,
              Number.parseFloat(duration) || 0,
            );
          }
          for (const duration of style.animationDuration.split(',')) {
            maxAnimation = Math.max(
              maxAnimation,
              Number.parseFloat(duration) || 0,
            );
          }
        }
        return {
          maxTransition,
          maxAnimation,
          scrollBehavior: getComputedStyle(document.documentElement)
            .scrollBehavior,
        };
      });
      expect(motion.maxTransition, `${url}: transition`).toBeLessThanOrEqual(
        0.001,
      );
      expect(motion.maxAnimation, `${url}: animation`).toBeLessThanOrEqual(
        0.001,
      );
      expect(motion.scrollBehavior, `${url}: scroll behavior`).not.toBe(
        'smooth',
      );
    }
  } finally {
    await context.close();
  }
});
