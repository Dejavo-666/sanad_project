import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  ensureSearchJobsRegistered,
  setSearchJobDepsForTests,
} from '@/modules/search/jobs';
import { startPhotoSearch } from '@/modules/search/photo';
import { runSearchPhotoCleanupJob } from '@/modules/search/photo-cleanup';
import { runSearchPhotoJob } from '@/modules/search/photo-job';
import { getSearchPhotoRateLimitKey } from '@/modules/search/rate-limit';
import { search } from '@/modules/search/service';
import { exportSearchUserData } from '@/modules/search/user-data';
import type { SearchPhotoJobResult } from '@/modules/search/types';
import {
  clearScripts,
  createAi,
  registerScript,
  resetAiForTests,
} from '@/server/ai';
import {
  clearJobsRegistryForTests,
  runPendingJobsForTests,
} from '@/server/jobs';
import { rateLimit } from '@/server/rate-limit';
import { LocalStorage } from '@/server/storage';
import { createUpload } from '@/modules/uploads/service';
import { createSmallJpeg } from '../../fixtures/uploads';
import {
  basisVector,
  confirmProduct,
  seedProject,
  seedUser,
} from './helpers';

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

function installPhotoScripts(counts: {
  identify: number;
  photo: number;
  embed: number;
}): void {
  registerScript('identify.read', () => {
    counts.identify += 1;
    return {
      labels: [
        {
          uploadIndex: 0,
          lines: ['Bosch', 'WAN28281GB', 'E18'],
          codes: [
            { text: 'WAN28281GB', kind: 'model', legible: 'clear' },
          ],
        },
      ],
      visible: [
        {
          uploadIndex: 0,
          observations: ['Front-loading washing machine rating plate'],
        },
      ],
    };
  });
  registerScript('search.photo', () => {
    counts.photo += 1;
    return {
      what: {
        en: 'Bosch washing machine rating plate',
        ar: 'لوحة بيانات غسالة بوش',
      },
      codes: ['WAN28281GB'],
      words: {
        en: ['washing machine', 'E18', 'drain pump filter'],
        ar: ['غسالة', 'خطأ E18', 'فلتر مضخة التصريف'],
      },
    };
  });
  registerScript('search.query', (input) => {
    counts.embed += 1;
    return (input.texts ?? []).map(() => basisVector(0));
  });
}

describe('photo search, cleanup and account data', () => {
  const savedEnv = saveEnv();
  let db: Db;
  let tempDir: string;
  let storage: LocalStorage;
  let userA: string;
  let userB: string;
  let projectId: string;
  let uploadId: string;
  const now = new Date('2026-12-20T10:15:00.000Z');

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET =
      'sanad-search-photo-test-secret-0123456789abcdef';
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'gemini';
    delete process.env.ALLOW_TEST_AI;
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    setSearchJobDepsForTests(null);
    db = await createTestDb();
    await db.delete(schema.lessonContents);
    ensureSearchJobsRegistered();
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-search-photo-'));
    storage = new LocalStorage(tempDir);
    userA = await seedUser(db, 'en');
    userB = await seedUser(db, 'ar');
    projectId = await seedProject(db, userA, {
      title: 'Bosch WAN28281GB E18 washer repair',
      goal: 'My Bosch WAN28281GB shows E18 and stops with water still in the drum.',
      categorySlug: 'appliances',
    });
    await confirmProduct(db, userA, projectId, {
      manufacturer: 'Bosch',
      model: 'WAN28281GB',
    });
    const upload = await createUpload(
      {
        userId: userA,
        data: await createSmallJpeg(160, 120),
        originalName: 'rating-plate.jpg',
      },
      { db, storage },
    );
    uploadId = upload.id;
  });

  afterEach(() => {
    clearJobsRegistryForTests();
    setSearchJobDepsForTests(null);
    clearScripts();
    resetAiForTests();
    restoreEnv(savedEnv);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('runs identify.read, search.photo, writes search_photos, searches and reruns words without AI', async () => {
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    resetEnvForTests();
    resetAiForTests();
    const ai = createAi({ db });
    const counts = { identify: 0, photo: 0, embed: 0 };
    installPhotoScripts(counts);
    setSearchJobDepsForTests({ db, ai, storage, now });

    const { jobId } = await startPhotoSearch(userA, uploadId, { db, now });
    expect(jobId).toMatch(/^[0-9a-f-]{36}$/);
    const queued = await db.select().from(schema.jobs);
    expect(queued.some((job) => job.type === 'search.photo')).toBe(true);
    const cleanupJob = queued.find(
      (job) => job.type === 'search.photo-cleanup',
    );
    expect(cleanupJob?.dedupeKey).toBe(
      `search.photo-cleanup:${userA}:${now.toISOString().slice(0, 13)}`,
    );

    const processed = await runPendingJobsForTests({ db, maxJobs: 10 });
    expect(processed).toBe(2);

    const photoJob = (
      await db
        .select()
        .from(schema.jobs)
        .where(eq(schema.jobs.type, 'search.photo'))
    )[0];
    expect(photoJob?.status).toBe('done');
    const result = photoJob?.result as SearchPhotoJobResult;
    expect(result.understood.codes).toContain('WAN28281GB');
    expect(result.understood.what.ar).toContain('غسالة');
    expect(
      result.search.hits.some((hit) => hit.meta.projectId === projectId),
    ).toBe(true);
    expect(counts.identify).toBe(1);
    expect(counts.photo).toBe(1);
    expect(counts.embed).toBe(1);

    const photoRows = await db
      .select()
      .from(schema.searchPhotos)
      .where(eq(schema.searchPhotos.uploadId, uploadId));
    expect(photoRows).toHaveLength(1);
    expect(JSON.stringify(photoRows[0]?.understood)).toContain('WAN28281GB');
    const exported = await exportSearchUserData(userA, db);
    expect(JSON.stringify(exported)).toContain(uploadId);

    // Editing chips reruns the word search with no new AI call.
    const wordOnly = await search(
      userA,
      'E18 drain pump filter',
      {},
      {
        db,
        ai,
        disableMeaning: true,
        aiStatusOverride: { available: true, testMode: true },
      },
    );
    expect(counts.identify).toBe(1);
    expect(counts.photo).toBe(1);
    expect(counts.embed).toBe(1);
    expect(
      wordOnly.hits.some((hit) => hit.meta.projectId === projectId),
    ).toBe(true);

    const cleanupRow = (
      await db
        .select()
        .from(schema.jobs)
        .where(eq(schema.jobs.type, 'search.photo-cleanup'))
    )[0];
    expect(cleanupRow?.status).toBe('done');
  });

  it('deletes expired photo uploads not used in a project and keeps project uploads', async () => {
    const oldUpload = await createUpload(
      {
        userId: userA,
        data: await createSmallJpeg(60, 40),
        originalName: 'old.jpg',
      },
      { db, storage },
    );
    const keptUpload = await createUpload(
      {
        userId: userA,
        data: await createSmallJpeg(60, 40),
        originalName: 'kept.jpg',
      },
      { db, storage },
    );
    await db.insert(schema.projectUploads).values({
      id: crypto.randomUUID(),
      projectId,
      uploadId: keptUpload.id,
    });
    const oldTime = new Date(now.getTime() - 25 * 60 * 60 * 1000);
    await db.insert(schema.searchPhotos).values([
      {
        uploadId: oldUpload.id,
        userId: userA,
        understood: { what: { en: 'old', ar: 'قديم' }, codes: [], words: { en: [], ar: [] } },
        createdAt: oldTime,
      },
      {
        uploadId: keptUpload.id,
        userId: userA,
        understood: { what: { en: 'kept', ar: 'محفوظ' }, codes: [], words: { en: [], ar: [] } },
        createdAt: oldTime,
      },
    ]);

    const [oldRow] = await db
      .select({ storageKey: schema.uploads.storageKey })
      .from(schema.uploads)
      .where(eq(schema.uploads.id, oldUpload.id));
    const [keptRow] = await db
      .select({ storageKey: schema.uploads.storageKey })
      .from(schema.uploads)
      .where(eq(schema.uploads.id, keptUpload.id));
    expect(oldRow?.storageKey).toBeTruthy();
    expect(keptRow?.storageKey).toBeTruthy();

    const result = await runSearchPhotoCleanupJob({ db, storage, now });
    expect(result).toEqual({ deleted: 1, kept: 1, failed: 0 });
    expect(
      await db
        .select()
        .from(schema.uploads)
        .where(eq(schema.uploads.id, oldUpload.id)),
    ).toHaveLength(0);
    expect(await storage.exists(oldRow?.storageKey ?? '')).toBe(false);
    expect(
      await db
        .select()
        .from(schema.uploads)
        .where(eq(schema.uploads.id, keptUpload.id)),
    ).toHaveLength(1);
    expect(await storage.exists(keptRow?.storageKey ?? '')).toBe(true);
    expect(
      await db
        .select()
        .from(schema.searchPhotos)
        .where(eq(schema.searchPhotos.uploadId, keptUpload.id)),
    ).toHaveLength(1);
  });

  it('rejects another user upload and applies 20 photo searches per day', async () => {
    await expect(
      startPhotoSearch(userB, uploadId, { db, now }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    for (let index = 0; index < 20; index += 1) {
      await rateLimit(
        getSearchPhotoRateLimitKey(userA),
        20,
        24 * 60 * 60,
        { db, now },
      );
    }
    await expect(
      startPhotoSearch(userA, uploadId, { db, now }),
    ).rejects.toMatchObject({ code: 'rate_limited', status: 429 });
  });

  it('stores the page locale in the photo search job payload', async () => {
    await startPhotoSearch(userA, uploadId, { db, now, locale: 'ar' });
    const [job] = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.type, 'search.photo'));
    expect(job?.payload).toMatchObject({ uploadId, locale: 'ar' });
  });

  it('runs the photo job function directly and fails cleanly when AI is off', async () => {
    await expect(
      runSearchPhotoJob(
        { uploadId },
        {
          jobId: 'photo-direct',
          userId: userA,
          async setProgress() {},
        },
        { db, storage, now, aiStatusOverride: { available: false, reason: 'no_key', testMode: false } },
      ),
    ).rejects.toMatchObject({ code: 'ai_unavailable', status: 503 });
  });
});
