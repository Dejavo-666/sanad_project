import crypto from 'node:crypto';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import type {
  LocaleCode,
  UnitsSystem,
  UserRole,
} from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  guideContentSchema,
  type GuideContent,
} from '@/modules/guides/types';
import type {
  PriceNoteView as RegionPriceNoteView,
  SupplierView as RegionSupplierView,
} from '@/modules/regions/types';
import { createProject } from '@/modules/projects/service';
import type { Ai } from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import plumbingEn from '../../../fixtures/guides/plumbing.en.json';

export const TEST_SECRET = 'sanad-senior-regions-test-secret-0123456789abcdef';
export const TEST_ORIGIN = 'http://localhost:3000';

export const ENV_KEYS = [
  'BETTER_AUTH_SECRET',
  'APP_URL',
  'AI_PROVIDER',
  'ALLOW_TEST_AI',
  'GEMINI_API_KEY',
] as const;

export type SavedEnv = Record<(typeof ENV_KEYS)[number], string | undefined>;

export function saveEnv(): SavedEnv {
  return {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
}

export function restoreEnv(saved: SavedEnv): void {
  for (const key of ENV_KEYS) {
    const value = saved[key];
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
  resetEnvForTests();
}

export function setupTestEnv(): void {
  process.env.BETTER_AUTH_SECRET = TEST_SECRET;
  process.env.APP_URL = TEST_ORIGIN;
  process.env.AI_PROVIDER = 'scripted';
  process.env.ALLOW_TEST_AI = '1';
  delete process.env.GEMINI_API_KEY;
  resetEnvForTests();
}

export function fixtureContent(): GuideContent {
  return guideContentSchema.parse(plumbingEn);
}

export function minimalGuideContent(
  goal = 'Tighten the valve to 10 Nm.',
): GuideContent {
  return guideContentSchema.parse({
    overview: {
      goal,
      limitations: [
        'Close the isolation valve and let the pipes drain before working so the room stays dry.',
      ],
    },
    preparation: {},
    finalCheck: {},
    emergency: {},
  });
}

export async function seedUser(
  db: Db,
  options: {
    email?: string;
    country?: string | null;
    city?: string | null;
    currency?: string;
    locale?: LocaleCode;
    units?: UnitsSystem;
    role?: UserRole;
  } = {},
): Promise<string> {
  const userId = crypto.randomUUID();
  const country = options.country === undefined ? 'JO' : options.country;
  await db.insert(schema.user).values({
    id: userId,
    name: `Senior Regions User ${userId.slice(0, 8)}`,
    email: options.email ?? `senior-regions-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    role: options.role ?? 'user',
    country,
    city: options.city === undefined ? (country === 'JO' ? 'Amman' : null) : options.city,
    locale: options.locale ?? 'en',
    units: options.units ?? 'metric',
    currency:
      options.currency ??
      (country === 'JO' ? 'JOD' : country === 'US' ? 'USD' : 'USD'),
    experience: 'beginner',
    interests: [],
    adultConfirmedAt: new Date('2026-12-14T00:00:00.000Z'),
    onboardedAt: new Date('2026-12-14T00:00:00.000Z'),
  });
  return userId;
}

export async function seedProject(
  db: Db,
  userId: string,
  options: {
    goal?: string;
    kind?: schema.ProjectKind;
    categorySlug?: string | null;
  } = {},
): Promise<{ id: string; userId: string }> {
  const project = await createProject(
    userId,
    {
      goal:
        options.goal ??
        'Replace the leaking kitchen tap cartridge under the sink so the tap stops dripping.',
      kind: options.kind ?? 'repair',
      categorySlug:
        options.categorySlug === undefined ? 'plumbing' : options.categorySlug,
    },
    { db },
  );
  return { id: project.id, userId };
}

export function extractRequestedFields(text: string): Record<string, string> {
  const marker = /Requested fields \(JSON\):\s*/i.exec(text);
  const rest = marker ? text.slice(marker.index + marker[0].length) : text;
  const first = rest.indexOf('{');
  const last = rest.lastIndexOf('}');
  if (first < 0 || last <= first) {
    return {};
  }
  return JSON.parse(rest.slice(first, last + 1)) as Record<string, string>;
}

export function promptText(options: {
  parts?: Array<{ kind: string; text?: string }>;
}): string {
  return (options.parts ?? [])
    .filter((part) => part.kind === 'text')
    .map((part) => part.text ?? '')
    .join('\n');
}

export type TranslationAiTransform = (
  requested: Record<string, string>,
  callIndex: number,
) => Promise<Record<string, unknown>> | Record<string, unknown>;

export function makeTranslationAi(options: {
  onRequest?: (requested: Record<string, string>, callIndex: number) => void;
  transform?: TranslationAiTransform;
} = {}): Ai {
  let callIndex = 0;
  const ai = {
    async generate(
      _ctx: unknown,
      request: { parts?: Array<{ kind: string; text?: string }> },
    ) {
      const requested = extractRequestedFields(promptText(request));
      callIndex += 1;
      options.onRequest?.(requested, callIndex);
      if (options.transform) {
        return await options.transform(requested, callIndex);
      }
      return requested;
    },
  };
  return ai as unknown as Ai;
}

export function makeSessionUser(
  id: string,
  role: UserRole = 'user',
  locale: LocaleCode = 'en',
): SessionUser {
  return {
    id,
    email: `senior-regions-${id.slice(0, 8)}@example.com`,
    name: 'Senior Regions Route User',
    role,
    locale,
    profile: {
      userId: id,
      role,
      country: 'JO',
      city: 'Amman',
      locale,
      units: 'metric',
      currency: 'JOD',
      experience: 'beginner',
      interests: [],
      adultConfirmedAt: new Date('2026-12-14T00:00:00.000Z'),
      onboardedAt: new Date('2026-12-14T00:00:00.000Z'),
      planId: 'free',
    },
  };
}

export function makeRegionPriceNote(
  overrides: Partial<RegionPriceNoteView> & Pick<RegionPriceNoteView, 'item'>,
): RegionPriceNoteView {
  const id = overrides.id ?? crypto.randomUUID();
  return {
    id,
    country: 'JO',
    amount: 12500,
    amountMinor: 12500,
    currency: 'JOD',
    shop: 'Al Noor Hardware',
    source: 'Al Noor Hardware',
    status: 'approved',
    notedOn: '2026-12-10T12:00:00.000Z',
    createdAt: '2026-12-10T12:00:00.000Z',
    updatedAt: '2026-12-10T12:00:00.000Z',
    isOwn: false,
    waitingForApproval: false,
    ...overrides,
  };
}

export function makeRegionSupplier(
  overrides: Partial<RegionSupplierView> & Pick<RegionSupplierView, 'id'>,
): RegionSupplierView {
  return {
    country: 'JO',
    city: 'Amman',
    name: 'Al Noor Hardware',
    categories: ['plumbing'],
    url: 'https://example.com/shops/noor',
    phone: '+962 6 123 4567',
    status: 'pending',
    isOwn: false,
    waitingForApproval: false,
    addedBy: null,
    createdAt: '2026-12-18T10:00:00.000Z',
    updatedAt: '2026-12-18T10:00:00.000Z',
    ...overrides,
  };
}
