import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import type { FixStatus, LocaleCode, RiskLevel, TrustLevel } from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { getConfirmedProduct } from '@/modules/identification/service';
import { createProject, getProject } from '@/modules/projects/service';
import type { GuideReuseContext } from '@/modules/guides/reuse';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import { createAi, type Ai } from '@/server/ai';

export const TEST_SECRET = 'sanad-senior-fixes-test-secret-0123456789abcdef';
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

export async function seedUser(
  db: Db,
  locale: LocaleCode = 'en',
  name = 'Fix Library User',
): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name,
    email: `fix-senior-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale,
    units: 'metric',
    experience: 'beginner',
  });
  return userId;
}

export async function seedProject(
  db: Db,
  userId: string,
  input: {
    goal: string;
    title?: string | null;
    categorySlug?: string | null;
    kind?: schema.ProjectKind;
  },
): Promise<string> {
  const project = await createProject(
    userId,
    {
      goal: input.goal,
      title: input.title === undefined ? null : input.title,
      kind: input.kind ?? 'repair',
      categorySlug:
        input.categorySlug === undefined ? 'plumbing' : input.categorySlug,
    },
    { db },
  );
  return project.id;
}

export async function confirmProduct(
  db: Db,
  userId: string,
  projectId: string,
  input: {
    itemType?: string;
    manufacturer?: string | null;
    model?: string | null;
    serial?: string;
    possibleFaults?: Array<{
      fault: string;
      likelihood: 'low' | 'medium' | 'high';
      signs: string[];
    }>;
  } = {},
): Promise<void> {
  const id = crypto.randomUUID();
  const now = new Date();
  const itemType = input.itemType ?? 'Kitchen tap';
  const attributes: Array<Record<string, unknown>> = [];
  if (input.manufacturer !== null) {
    attributes.push({
      key: 'manufacturer',
      label: 'Manufacturer',
      value: input.manufacturer ?? 'WAN',
      confidence: 95,
      basis: 'read_from_label',
      evidence: 'Label',
    });
  }
  if (input.model !== null) {
    attributes.push({
      key: 'model',
      label: 'Model',
      value: input.model ?? '28281 GB',
      confidence: 95,
      basis: 'read_from_label',
      evidence: 'Label',
    });
  }
  if (input.serial) {
    attributes.push({
      key: 'serial',
      label: 'Serial number',
      value: input.serial,
      confidence: 95,
      basis: 'read_from_label',
      evidence: 'Label',
    });
  }
  await db.insert(schema.identifications).values({
    id,
    projectId,
    version: 1,
    status: 'confirmed',
    confirmedByUserAt: now,
    result: {
      itemType,
      attributes,
      candidates: [{ name: itemType, confidence: 95, reasons: [], against: [] }],
      possibleFaults: input.possibleFaults ?? [],
      needed: [],
      enoughToProceed: true,
      reasonIfNot: null,
      safetyNow: null,
      confirmedWithDoubt: false,
      selectedCandidate: itemType,
    },
    createdAt: now,
    updatedAt: now,
  });
  await db
    .update(schema.projects)
    .set({
      confirmedIdentificationId: id,
      status: 'ready',
      updatedAt: now,
    })
    .where(eq(schema.projects.id, projectId));
}

export function fixtureContent(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

export async function insertFix(
  db: Db,
  userId: string,
  input: {
    id?: string;
    categorySlug?: string | null;
    productType?: string;
    manufacturer?: string | null;
    modelKey?: string | null;
    faultKey?: string;
    symptoms?: string[];
    topics?: string[];
    locale?: LocaleCode;
    content?: GuideContent;
    riskLevel?: RiskLevel;
    trust?: TrustLevel;
    status?: FixStatus;
    uses?: number;
    solved?: number;
    notSolved?: number;
    sourceGuideId?: string | null;
    createdAt?: Date;
    updatedAt?: Date;
  } = {},
): Promise<string> {
  const id = input.id ?? crypto.randomUUID();
  const content = input.content ?? fixtureContent();
  await db.insert(schema.fixLibrary).values({
    id,
    categorySlug:
      input.categorySlug === undefined ? 'plumbing' : input.categorySlug,
    productType: input.productType ?? 'kitchen mixer tap',
    manufacturer:
      input.manufacturer === undefined ? 'WAN' : input.manufacturer,
    modelKey: input.modelKey === undefined ? 'wan28281gb' : input.modelKey,
    faultKey:
      input.faultKey ?? 'kitchen mixer tap leaking at the spout base',
    symptoms: input.symptoms ?? [
      'water drips from the spout base',
      'a leak appears under the kitchen tap',
    ],
    topics: input.topics ?? [],
    locale: input.locale ?? 'en',
    content: content as unknown as Record<string, unknown>,
    riskLevel: input.riskLevel ?? 'low',
    trust: input.trust ?? 'general_ai',
    sourceUserId: userId,
    sourceGuideId: input.sourceGuideId ?? null,
    uses: input.uses ?? 0,
    solved: input.solved ?? 0,
    notSolved: input.notSolved ?? 0,
    status: input.status ?? 'active',
    embedding: null,
    version: 1,
    ...(input.createdAt ? { createdAt: input.createdAt } : {}),
    ...(input.updatedAt ? { updatedAt: input.updatedAt } : {}),
  });
  return id;
}

export async function makeReuseContext(
  db: Db,
  userId: string,
  projectId: string,
  options: {
    locale?: LocaleCode;
    riskLevel?: RiskLevel;
    ai?: Ai;
  } = {},
): Promise<GuideReuseContext> {
  const ai = options.ai ?? createAi({ db });
  const project = await getProject(userId, projectId, { db });
  const product = await getConfirmedProduct(userId, projectId, { db });
  return {
    db,
    ai,
    userId,
    projectId,
    purpose: 'guides.generate',
    locale: options.locale ?? 'en',
    riskLevel: options.riskLevel ?? 'low',
    risk: null,
    country: 'JO',
    units: 'metric',
    experience: 'beginner',
    project,
    product,
    doubt: false,
    documents: [],
    facts: [],
    measurements: [],
    passages: [],
    trust: 'general_ai',
  };
}
