import crypto from 'node:crypto';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import type { LessonContent } from '@/modules/academy/types';
import type { PlanId } from '@/modules/plans/types';
import { generalContent } from '@/server/ai/scripted-studio-content';
import { resetEnvForTests } from '@/lib/env';

export const ORIGIN = 'http://localhost:3000';
export const TEST_SECRET = 'sanad-senior-studio-plans-test-secret-0123456789';

export type SeedUserOptions = {
  email?: string;
  name?: string;
  role?: 'user' | 'reviewer' | 'admin';
  planId?: PlanId;
  country?: string;
  locale?: 'en' | 'ar';
};

export async function seedUser(
  db: Db,
  options: SeedUserOptions = {},
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  const email = options.email ?? `senior-${id.slice(0, 8)}@example.com`;
  await db.insert(schema.user).values({
    id,
    name: options.name ?? `Senior User ${id.slice(0, 4)}`,
    email,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role: options.role ?? 'user',
    country: options.country ?? 'JO',
    locale: options.locale ?? 'en',
    units: 'metric',
    experience: 'beginner',
    planId: options.planId ?? 'free',
    adultConfirmedAt: now,
    onboardedAt: now,
  });
  return id;
}

export async function seedProject(
  db: Db,
  userId: string,
  overrides: {
    title?: string;
    goal?: string;
    categorySlug?: string;
    status?: 'draft' | 'ready' | 'active' | 'completed';
    outcome?: string | null;
  } = {},
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.projects).values({
    id,
    userId,
    title: overrides.title ?? 'Leaking kitchen mixer tap',
    goal:
      overrides.goal ??
      'The hot tap drips at the spout base and I want to inspect the cartridge.',
    categorySlug: overrides.categorySlug ?? 'plumbing',
    kind: 'repair',
    status: overrides.status ?? 'ready',
    outcome: overrides.outcome ?? null,
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

const ENV_KEYS = [
  'APP_URL',
  'BETTER_AUTH_SECRET',
  'AI_PROVIDER',
  'ALLOW_TEST_AI',
] as const;

export function applyTestEnv(
  overrides: Partial<Record<(typeof ENV_KEYS)[number], string>> = {},
): () => void {
  const previous: Partial<Record<(typeof ENV_KEYS)[number], string>> = {};
  for (const key of ENV_KEYS) {
    previous[key] = process.env[key];
  }
  process.env.APP_URL = overrides.APP_URL ?? ORIGIN;
  process.env.BETTER_AUTH_SECRET = overrides.BETTER_AUTH_SECRET ?? TEST_SECRET;
  process.env.AI_PROVIDER = overrides.AI_PROVIDER ?? 'scripted';
  process.env.ALLOW_TEST_AI = overrides.ALLOW_TEST_AI ?? '1';
  resetEnvForTests();
  return () => {
    for (const key of ENV_KEYS) {
      const value = previous[key];
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    resetEnvForTests();
  };
}

export const PIECE_INPUT = {
  kind: 'tool_guide' as const,
  categorySlug: 'plumbing',
  level: 1,
  title: {
    en: 'Check a tap washer before replacing it',
    ar: 'افحص حشوة الحنفية قبل استبدالها',
  },
  objectives: {
    en: ['Find the cause of a drip', 'Choose the right washer size'],
    ar: ['اعرف سبب التنقيط', 'اختر مقاس الحشوة الصحيح'],
  },
  languageFirst: 'en' as const,
  documentIds: [] as string[],
};

export function toolGuidePair(): { en: LessonContent; ar: LessonContent } {
  return {
    en: generalContent('en', 2, false),
    ar: generalContent('ar', 2, false),
  };
}

export async function insertSharedFix(
  db: Db,
  userId: string,
  content: unknown,
  overrides: {
    status?: 'active' | 'hidden' | 'review';
    trust?: 'general_ai' | 'expert';
    riskLevel?: 'low' | 'caution' | 'high' | 'professional_only';
  } = {},
): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.fixLibrary).values({
    id,
    categorySlug: 'plumbing',
    productType: 'kitchen mixer tap',
    manufacturer: 'WAN',
    modelKey: 'wan28281gb',
    faultKey: 'kitchen mixer tap leaking at the spout base',
    symptoms: ['water drips from the spout base'],
    topics: [],
    locale: 'en',
    content: content as Record<string, unknown>,
    riskLevel: overrides.riskLevel ?? 'low',
    trust: overrides.trust ?? 'general_ai',
    sourceUserId: userId,
    status: overrides.status ?? 'active',
    version: 1,
  });
  return id;
}
