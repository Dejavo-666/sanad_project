import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { toSearchVector } from '@/db/text';
import { resetEnvForTests } from '@/lib/env';
import { search } from '@/modules/search/service';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';

const ENV_KEYS = [
  'BETTER_AUTH_SECRET',
  'APP_URL',
  'AI_PROVIDER',
  'ALLOW_TEST_AI',
  'GEMINI_API_KEY',
] as const;

type SavedEnv = Record<(typeof ENV_KEYS)[number], string | undefined>;

function saveEnv(): SavedEnv {
  return {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
}

function restoreEnv(saved: SavedEnv): void {
  for (const key of ENV_KEYS) {
    const value = saved[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  resetEnvForTests();
}

async function seedUser(db: Db, label: string): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: `Perf User ${label}`,
    email: `perf-${label}-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale: 'en',
    country: 'JO',
  });
  return userId;
}

async function seedVolume(
  db: Db,
  userId: string,
  label: string,
): Promise<{ projectIds: string[]; documentIds: string[] }> {
  const now = new Date();
  const projectIds = Array.from({ length: 300 }, () => crypto.randomUUID());
  const documentIds = Array.from({ length: 50 }, () => crypto.randomUUID());

  await db.transaction(async (tx) => {
    await tx.insert(schema.projects).values(
      projectIds.map((id, index) => ({
        id,
        userId,
        categorySlug: 'appliances',
        title: `Bosch washer ${label} repair case ${index}`,
        goal:
          index % 30 === 0
            ? 'My Bosch WAN28281GB shows E18 and stops with water still in the drum. The drain pump filter needs cleaning.'
            : `Project ${label} ${index} keeps the kitchen and laundry routine moving with small repairs.`,
        kind: 'repair' as const,
        status: 'ready' as const,
        search: toSearchVector(
          `Bosch washer ${label} repair case ${index} ${
            index % 30 === 0
              ? 'WAN28281GB E18 stops with water still in the drum drain pump filter'
              : 'kitchen laundry routine small repairs'
          }`,
        ),
        createdAt: now,
        updatedAt: now,
      })),
    );

    await tx.insert(schema.documents).values(
      documentIds.map((id, index) => ({
        id,
        ownerId: userId,
        title: `Washer manual ${label} volume ${index}`,
        sourceType: 'manufacturer' as const,
        status: 'ready' as const,
        models: index % 10 === 0 ? ['WAN28281GB'] : [],
        pages: 60,
        createdAt: now,
        updatedAt: now,
      })),
    );

    const chunkRows: Array<typeof schema.documentChunks.$inferInsert> = [];
    for (let docIndex = 0; docIndex < documentIds.length; docIndex += 1) {
      for (let chunkIndex = 0; chunkIndex < 60; chunkIndex += 1) {
        const index = docIndex * 60 + chunkIndex;
        const text =
          index % 25 === 0
            ? `E18 drain pump filter blocked passage ${label} ${index}. Unplug the washer, open the lower flap and drain into a tray.`
            : `General maintenance passage ${label} ${index} about hoses, belts, taps, irrigation and workshop care.`;
        chunkRows.push({
          id: crypto.randomUUID(),
          documentId: documentIds[docIndex]!,
          pageFrom: chunkIndex + 1,
          pageTo: chunkIndex + 1,
          section: chunkIndex % 5 === 0 ? 'Drain pump' : null,
          text,
          search: toSearchVector(text) as unknown as string,
          createdAt: now,
        });
      }
    }
    for (let start = 0; start < chunkRows.length; start += 500) {
      await tx
        .insert(schema.documentChunks)
        .values(chunkRows.slice(start, start + 500));
    }
  });

  return { projectIds, documentIds };
}

describe('global search speed without AI', () => {
  const savedEnv = saveEnv();
  let db: Db;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET =
      'sanad-search-performance-test-secret-0123456789abcdef';
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'gemini';
    delete process.env.ALLOW_TEST_AI;
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    db = await createTestDb();
    await db.delete(schema.lessonContents);
  });

  afterEach(() => {
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
    restoreEnv(savedEnv);
  });

  it('returns in under 800 ms with 300 projects and 3,000 passages per user', async () => {
    const userA = await seedUser(db, 'a');
    const userB = await seedUser(db, 'b');
    const volumeA = await seedVolume(db, userA, 'a');
    const volumeB = await seedVolume(db, userB, 'b');

    const query = "my washer says E18 and won't drain";
    const run = () =>
      search(userA, query, {}, {
        db,
        aiStatusOverride: { available: false, reason: 'no_key', testMode: false },
      });

    const warm = await run();
    expect(warm.hits.length).toBeGreaterThan(0);
    const serialized = JSON.stringify(warm.hits);
    expect(serialized).not.toContain(volumeB.projectIds[0]!);
    expect(serialized).not.toContain(volumeB.documentIds[0]!);
    expect(
      warm.hits.some((hit) =>
        volumeA.projectIds.includes(String(hit.meta.projectId ?? '')),
      ),
    ).toBe(true);

    const timings: number[] = [];
    for (let index = 0; index < 5; index += 1) {
      const started = performance.now();
      await run();
      timings.push(performance.now() - started);
    }
    timings.sort((a, b) => a - b);
    const median = timings[Math.floor(timings.length / 2)] ?? Infinity;
    expect(median).toBeLessThan(800);
  }, 120_000);
});
