import fs from 'node:fs';
import path from 'node:path';
import type { Browser, BrowserContext, Page, TestInfo } from '@playwright/test';
import { expect } from '@playwright/test';
import { closeDb, getDb } from '../../src/db/client';
import { resetEnvForTests } from '../../src/lib/env';
import { applyTestEnv, message } from './skills-helpers';
import { ownPort } from './own-port';
import { waitForForm } from './helpers';

export const ADMIN_PORT = ownPort(3105);
export const ADMIN_ORIGIN = `http://localhost:${ADMIN_PORT}`;
export const PASSWORD = 'WorkshopPass123!';
export const ADMIN_EMAIL = 'studio-admin@example.com';
export const LEARNER_EMAIL = 'studio-learner@example.com';
export const LIMIT_USER_EMAIL = 'limit-user@example.com';
export const OWNER_EMAIL = 'group-owner@example.com';
export const MEMBER_EMAIL = 'group-member@example.com';

export const TITLES = {
  en: 'Clean the filter of a split air conditioner',
  ar: 'تنظيف فلتر مكيف سبليت',
} as const;

export const OBJECTIVES = {
  en: [
    'Turn off and unplug the indoor unit before opening the cover',
    'Rinse the mesh filter gently and let it dry fully in the shade',
  ],
  ar: [
    'أوقف الوحدة وافصلها عن التغذية قبل فتح الغلاف',
    'اشطف فلتر الشبك بلطف واتركه يجف تمامًا في الظل',
  ],
} as const;

export const INTRO_TEXT = {
  en: 'This guide shows how to remove, rinse, dry and refit the mesh filter',
  ar: 'يوضح هذا الدليل كيف تنزع فلتر الشبك',
} as const;

export const MEMBER_NAMES = {
  en: 'Layla Mansour',
  ar: 'ليلى منصور',
} as const;

export const OWNER_NAMES = {
  en: 'Noor Haddad',
  ar: 'نور حداد',
} as const;

export const GROUP_NAMES = {
  en: 'Al-Noor vocational training centre',
  ar: 'مركز النور للتدريب المهني',
} as const;

export function fillMessage(
  locale: 'en' | 'ar',
  key: string,
  file: string,
  vars: Record<string, string>,
): string {
  let text = message(locale, key, file);
  for (const [name, value] of Object.entries(vars)) {
    text = text.split(`{${name}}`).join(value);
  }
  return text;
}

export async function makePage(
  browser: Browser,
  contexts: BrowserContext[],
  testInfo: TestInfo,
): Promise<Page> {
  const context = await browser.newContext({
    baseURL: ADMIN_ORIGIN,
    viewport: testInfo.project.use.viewport ?? undefined,
  });
  contexts.push(context);
  return context.newPage();
}

export async function signIn(
  page: Page,
  locale: 'en' | 'ar',
  email: string,
): Promise<void> {
  await page.goto(`/${locale}/sign-in`);
  await expect(page).toHaveURL(new RegExp(`/${locale}/sign-in$`));
  await waitForForm(page);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(new RegExp(`/${locale}/home$`));
}

export async function withSeedDb<T>(
  dataDir: string,
  run: (db: Awaited<ReturnType<typeof getDb>>) => Promise<T>,
): Promise<T> {
  applyTestEnv(dataDir, ADMIN_ORIGIN);
  const db = await getDb();
  try {
    return await run(db);
  } finally {
    await closeDb();
    resetEnvForTests();
  }
}

export function ammanMonthKey(now: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Amman',
    calendar: 'gregory',
    numberingSystem: 'latn',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(now);
  const year = parts.find((part) => part.type === 'year')?.value ?? '';
  const month = parts.find((part) => part.type === 'month')?.value ?? '';
  return `${year}-${month}`;
}

export function freeGuidesLimit(): number {
  const raw = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'content', 'plans.json'), 'utf8'),
  ) as { plans: Array<{ id: string; limits: { guides_per_month: number } }> };
  const free = raw.plans.find((plan) => plan.id === 'free');
  if (!free) throw new Error('Free plan missing from content/plans.json');
  return free.limits.guides_per_month;
}

export function planIds(): string[] {
  const raw = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'content', 'plans.json'), 'utf8'),
  ) as { plans: Array<{ id: string; sort: number }> };
  return [...raw.plans].sort((a, b) => a.sort - b.sort).map((plan) => plan.id);
}
