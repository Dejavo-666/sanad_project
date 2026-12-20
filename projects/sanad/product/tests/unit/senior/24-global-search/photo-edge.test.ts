import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { runSearchPhotoCleanupJob } from '@/modules/search/photo-cleanup';
import { runSearchPhotoJob } from '@/modules/search/photo-job';
import { exportSearchUserData } from '@/modules/search/user-data';
import { createUpload } from '@/modules/uploads/service';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import { LocalStorage } from '@/server/storage';
import { createSmallJpeg } from '../../../fixtures/uploads';
import { seedUser } from '../../search/helpers';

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

describe('senior photo search cleanup and data edges', () => {
  const savedEnv = saveEnv();
  let db: Db;
  let tempDir: string;
  let storage: LocalStorage;
  let userA: string;
  let userB: string;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET =
      'sanad-search-senior-photo-secret-0123456789abcdef';
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'gemini';
    delete process.env.ALLOW_TEST_AI;
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    db = await createTestDb();
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-search-senior-photo-'));
    storage = new LocalStorage(tempDir);
    userA = await seedUser(db, 'en');
    userB = await seedUser(db, 'ar');
  });

  afterEach(() => {
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
    restoreEnv(savedEnv);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('deletes the expired upload file, upload row and search_photos row', async () => {
    const now = new Date();
    const oldTime = new Date(now.getTime() - 25 * 60 * 60 * 1000);
    const upload = await createUpload(
      {
        userId: userA,
        data: await createSmallJpeg(80, 60),
        originalName: 'old-rating-plate.jpg',
      },
      { db, storage },
    );
    const [stored] = await db
      .select({ storageKey: schema.uploads.storageKey })
      .from(schema.uploads)
      .where(eq(schema.uploads.id, upload.id));
    expect(stored?.storageKey).toBeTruthy();
    await db.insert(schema.searchPhotos).values({
      uploadId: upload.id,
      userId: userA,
      understood: {
        what: { en: 'old plate', ar: 'لوحة قديمة' },
        codes: [],
        words: { en: [], ar: [] },
      },
      createdAt: oldTime,
    });

    const result = await runSearchPhotoCleanupJob({ db, storage, now });
    expect(result.deleted).toBe(1);
    expect(
      await db
        .select()
        .from(schema.uploads)
        .where(eq(schema.uploads.id, upload.id)),
    ).toHaveLength(0);
    expect(
      await db
        .select()
        .from(schema.searchPhotos)
        .where(eq(schema.searchPhotos.uploadId, upload.id)),
    ).toHaveLength(0);
    expect(await storage.exists(stored?.storageKey ?? '')).toBe(false);
  });

  it('cleans an uploaded photo whose photo search job failed before recording a search_photos row', async () => {
    const now = new Date();
    const upload = await createUpload(
      {
        userId: userA,
        data: await createSmallJpeg(90, 70),
        originalName: 'rating-plate.jpg',
      },
      { db, storage },
    );
    const [stored] = await db
      .select({ storageKey: schema.uploads.storageKey })
      .from(schema.uploads)
      .where(eq(schema.uploads.id, upload.id));
    expect(stored?.storageKey).toBeTruthy();

    await expect(
      runSearchPhotoJob(
        { uploadId: upload.id },
        {
          jobId: 'senior-photo-failed',
          userId: userA,
          async setProgress() {},
        },
        {
          db,
          storage,
          now,
          aiStatusOverride: {
            available: false,
            reason: 'no_key',
            testMode: false,
          },
        },
      ),
    ).rejects.toMatchObject({ code: 'ai_unavailable', status: 503 });

    const later = new Date(now.getTime() + 25 * 60 * 60 * 1000);
    const result = await runSearchPhotoCleanupJob({
      db,
      storage,
      now: later,
    });
    expect(result.deleted).toBe(1);
    expect(
      await db
        .select()
        .from(schema.uploads)
        .where(eq(schema.uploads.id, upload.id)),
    ).toHaveLength(0);
    expect(await storage.exists(stored?.storageKey ?? '')).toBe(false);
  });

  it('exports only the caller own photo search rows', async () => {
    const uploadA = await createUpload(
      {
        userId: userA,
        data: await createSmallJpeg(60, 50),
        originalName: 'a.jpg',
      },
      { db, storage },
    );
    const uploadB = await createUpload(
      {
        userId: userB,
        data: await createSmallJpeg(60, 50),
        originalName: 'b.jpg',
      },
      { db, storage },
    );
    await db.insert(schema.searchPhotos).values([
      {
        uploadId: uploadA.id,
        userId: userA,
        understood: {
          what: { en: 'washer plate', ar: 'لوحة غسالة' },
          codes: ['WAN28281GB'],
          words: { en: ['washer'], ar: ['غسالة'] },
        },
      },
      {
        uploadId: uploadB.id,
        userId: userB,
        understood: {
          what: { en: 'private other plate', ar: 'لوحة خاصة' },
          codes: ['OTHER999'],
          words: { en: ['other'], ar: ['آخر'] },
        },
      },
    ]);

    const exported = await exportSearchUserData(userA, db);
    const serialized = JSON.stringify(exported);
    expect(exported).toHaveLength(1);
    expect(serialized).toContain(uploadA.id);
    expect(serialized).not.toContain(uploadB.id);
    expect(serialized).not.toContain('OTHER999');
  });
});
