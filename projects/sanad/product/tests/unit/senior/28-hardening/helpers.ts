import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import { AppError } from '@/lib/errors';
import { resetEnvForTests } from '@/lib/env';
import type { Ai, AiCtx, GenerateOptions } from '@/server/ai';
import type { SessionUser } from '@/server/auth';

export const ORIGIN = 'http://localhost:3000';
export const TEST_SECRET = 'sanad-senior-hardening-test-secret-0123456789';

const ENV_KEYS = [
  'APP_URL',
  'BETTER_AUTH_SECRET',
  'AI_PROVIDER',
  'ALLOW_TEST_AI',
  'GEMINI_API_KEY',
  'DATA_DIR',
  'DATABASE_URL',
] as const;

export function applyTestEnv(
  overrides: Partial<Record<(typeof ENV_KEYS)[number], string>> = {},
): () => void {
  const previous: Partial<Record<(typeof ENV_KEYS)[number], string>> = {};
  for (const key of ENV_KEYS) {
    previous[key] = process.env[key];
  }
  process.env.APP_URL = overrides.APP_URL ?? ORIGIN;
  process.env.BETTER_AUTH_SECRET =
    overrides.BETTER_AUTH_SECRET ?? TEST_SECRET;
  process.env.AI_PROVIDER = overrides.AI_PROVIDER ?? 'scripted';
  process.env.ALLOW_TEST_AI = overrides.ALLOW_TEST_AI ?? '1';
  if (overrides.GEMINI_API_KEY === undefined) {
    delete process.env.GEMINI_API_KEY;
  } else {
    process.env.GEMINI_API_KEY = overrides.GEMINI_API_KEY;
  }
  if (overrides.DATA_DIR === undefined) {
    delete process.env.DATA_DIR;
  } else {
    process.env.DATA_DIR = overrides.DATA_DIR;
  }
  if (overrides.DATABASE_URL === undefined) {
    delete process.env.DATABASE_URL;
  } else {
    process.env.DATABASE_URL = overrides.DATABASE_URL;
  }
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

export function makeSessionUser(
  id: string,
  locale: 'en' | 'ar' = 'en',
): SessionUser {
  return {
    id,
    email: `hardening-${id.slice(0, 8)}@example.com`,
    name: 'Hardening Test User',
    role: 'user',
    locale,
    profile: {
      userId: id,
      role: 'user',
      country: 'JO',
      city: 'Amman',
      locale,
      units: 'metric',
      currency: 'JOD',
      experience: 'intermediate',
      interests: ['appliances'],
      adultConfirmedAt: new Date('2026-12-20T00:00:00.000Z'),
      onboardedAt: new Date('2026-12-20T00:00:00.000Z'),
      planId: 'business',
    },
  };
}

export async function seedUserRow(
  db: Db,
  options: { name?: string; email?: string; locale?: 'en' | 'ar' } = {},
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date('2026-12-20T00:00:00.000Z');
  await db.insert(schema.user).values({
    id,
    name: options.name ?? 'Layla Learner',
    email: options.email ?? `hardening-${id.slice(0, 8)}@example.com`,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role: 'user',
    country: 'JO',
    city: 'Amman',
    locale: options.locale ?? 'en',
    units: 'metric',
    currency: 'JOD',
    experience: 'intermediate',
    interests: ['appliances'],
    adultConfirmedAt: now,
    onboardedAt: now,
    planId: 'free',
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export async function seedProjectRow(
  db: Db,
  userId: string,
  overrides: { title?: string; goal?: string; categorySlug?: string } = {},
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date('2026-12-20T00:00:00.000Z');
  await db.insert(schema.projects).values({
    id,
    userId,
    categorySlug: overrides.categorySlug ?? 'plumbing',
    title: overrides.title ?? 'Kitchen mixer tap drips at the spout base',
    goal:
      overrides.goal ??
      'The hot tap drips at the spout base and I want to inspect the cartridge.',
    kind: 'repair',
    status: 'ready',
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export function makeJsonRequest(
  method: 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  urlPath: string,
  body?: unknown,
): Request {
  return new Request(`${ORIGIN}${urlPath}`, {
    method,
    headers: {
      Origin: ORIGIN,
      'Content-Type': 'application/json',
      'x-locale': 'en',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export async function countRateLimitRows(db: Db): Promise<number> {
  const rows = await db
    .select({ key: schema.rateLimits.key })
    .from(schema.rateLimits);
  return rows.length;
}

export type StubAiOptions = {
  generate?: (
    ctx: AiCtx,
    options: GenerateOptions<unknown>,
  ) => Promise<unknown>;
};

export function makeStubAi(options: StubAiOptions = {}): {
  ai: Ai;
  stats: { embedCalls: number; generateCalls: number };
} {
  const stats = { embedCalls: 0, generateCalls: 0 };
  const ai: Ai = {
    async generate<T>(ctx: AiCtx, request: GenerateOptions<T>): Promise<T> {
      stats.generateCalls += 1;
      if (options.generate) {
        const value = await options.generate(
          ctx,
          request as unknown as GenerateOptions<unknown>,
        );
        return value as T;
      }
      throw new AppError('ai_failed', 502);
    },
    async search() {
      throw new AppError('ai_failed', 502);
    },
    async embed(_ctx, texts) {
      stats.embedCalls += texts.length;
      return texts.map(() => {
        const vector = new Array<number>(768).fill(0);
        vector[0] = 1;
        return vector;
      });
    },
    async image() {
      throw new AppError('ai_failed', 502);
    },
    async transcribe() {
      throw new AppError('ai_failed', 502);
    },
    async speak() {
      throw new AppError('ai_failed', 502);
    },
  };
  return { ai, stats };
}

export function listSourceFiles(): Array<{
  relativePath: string;
  text: string;
}> {
  const root = path.join(process.cwd(), 'src');
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
        out.push(full);
      }
    }
  };
  walk(root);
  return out.sort().map((file) => ({
    relativePath: path.relative(process.cwd(), file),
    text: fs.readFileSync(file, 'utf8'),
  }));
}
