import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { runImportPicturesJob } from '@/modules/academy/jobs';
import {
  briefHash,
  lessonPictureSlots,
  type LessonPictureSlot,
} from '@/modules/academy/pictures';
import { lessonContentSchema } from '@/modules/academy/types';
import {
  LocalStorage,
  resetStorageForTests,
  setStorageForTests,
} from '@/server/storage';
import { runPictureSheets } from '../../../../scripts/academy/picture-sheets';

const originalEnv = {
  APP_URL: process.env.APP_URL,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  ACADEMY_PICTURES_DIR: process.env.ACADEMY_PICTURES_DIR,
};

let db: Db;
let adminId: string;
let tempBase: string;
let pictureRoot: string;
let storageDir: string;

function lessonSlotsFor(slug: string): LessonPictureSlot[] {
  const filePath = path.join(
    process.cwd(),
    'content',
    'academy',
    'lessons',
    'automotive',
    `${slug}.en.json`,
  );
  const content = lessonContentSchema.parse(
    JSON.parse(fs.readFileSync(filePath, 'utf8')),
  );
  return lessonPictureSlots(content);
}

async function makePicture(color: { r: number; g: number; b: number }): Promise<Buffer> {
  return sharp({
    create: { width: 1024, height: 768, channels: 3, background: color },
  })
    .webp({ quality: 75 })
    .toBuffer();
}

async function makeWrongSizePicture(): Promise<Buffer> {
  return sharp({
    create: {
      width: 512,
      height: 384,
      channels: 3,
      background: { r: 20, g: 33, b: 43 },
    },
  })
    .webp({ quality: 75 })
    .toBuffer();
}

type FixtureEntry = { slot: string; brief: string; data: Buffer };

function writeManifestFor(slug: string, entries: FixtureEntry[]): void {
  const dir = path.join(pictureRoot, 'automotive', slug);
  fs.mkdirSync(dir, { recursive: true });
  const pictures = [];
  for (const entry of entries) {
    const file = `${entry.slot.replace(/:/g, '-')}.webp`;
    fs.writeFileSync(path.join(dir, file), entry.data);
    pictures.push({
      slot: entry.slot,
      file,
      brief: entry.brief,
      credit: 'ai_illustration',
      made: '2026-12-21',
      maker: 'gemini-antigravity',
    });
  }
  fs.writeFileSync(
    path.join(dir, 'pictures.json'),
    JSON.stringify({ lesson: slug, pictures }),
  );
}

beforeEach(async () => {
  process.env.APP_URL = 'http://localhost:3000';
  process.env.BETTER_AUTH_SECRET =
    'sanad-senior-picture-fix-a2-test-secret-0123456789';
  resetEnvForTests();
  db = await createTestDb();
  adminId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: adminId,
    name: 'Fix A2 Admin',
    email: `fix-a2-${adminId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId: adminId,
    role: 'admin',
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  tempBase = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-senior-fix-a2-'));
  pictureRoot = path.join(tempBase, 'pictures');
  storageDir = path.join(tempBase, 'storage');
  fs.mkdirSync(pictureRoot, { recursive: true });
  fs.mkdirSync(storageDir, { recursive: true });
  process.env.ACADEMY_PICTURES_DIR = pictureRoot;
  setStorageForTests(new LocalStorage(storageDir));
});

afterEach(() => {
  resetStorageForTests();
  if (originalEnv.APP_URL === undefined) delete process.env.APP_URL;
  else process.env.APP_URL = originalEnv.APP_URL;
  if (originalEnv.BETTER_AUTH_SECRET === undefined) {
    delete process.env.BETTER_AUTH_SECRET;
  } else {
    process.env.BETTER_AUTH_SECRET = originalEnv.BETTER_AUTH_SECRET;
  }
  if (originalEnv.ACADEMY_PICTURES_DIR === undefined) {
    delete process.env.ACADEMY_PICTURES_DIR;
  } else {
    process.env.ACADEMY_PICTURES_DIR = originalEnv.ACADEMY_PICTURES_DIR;
  }
  resetEnvForTests();
  fs.rmSync(tempBase, { recursive: true, force: true });
});

function jobHandle() {
  return {
    jobId: 'senior-fix-a2-job',
    userId: adminId,
    setProgress: async () => {},
  };
}

describe('fix attempt 2 job summary and sheet edges', () => {
  it('keeps one failure for each lesson when two broken files share a name and reason', async () => {
    const firstSlug = 'auto-fluid-level-checks';
    const secondSlug = 'auto-tyre-inspection';
    const firstSlot = lessonSlotsFor(firstSlug).find(
      (slot) => slot.slot === 'steps:3:2',
    );
    const secondSlot = lessonSlotsFor(secondSlug).find(
      (slot) => slot.slot === 'steps:3:2',
    );
    if (!firstSlot || !secondSlot) throw new Error('Expected steps:3:2 in both lessons');
    const wrongSize = await makeWrongSizePicture();
    writeManifestFor(firstSlug, [
      { slot: firstSlot.slot, brief: briefHash(firstSlot.brief), data: wrongSize },
    ]);
    writeManifestFor(secondSlug, [
      { slot: secondSlot.slot, brief: briefHash(secondSlot.brief), data: wrongSize },
    ]);

    const result = await runImportPicturesJob({ limit: 10 }, jobHandle(), db);

    expect(result.failed.map((failure) => failure.file)).toEqual([
      'steps-3-2.webp',
      'steps-3-2.webp',
    ]);
    const [auditRow] = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.action, 'lesson.pictures_import'));
    expect((auditRow?.data as { failed?: number } | undefined)?.failed).toBe(2);
  });

  it('counts stale entries after the last imported picture when the job runs in limit-sized batches', async () => {
    const slug = 'auto-fluid-level-checks';
    const [firstSlot, secondSlot] = lessonSlotsFor(slug).slice(0, 2);
    if (!firstSlot || !secondSlot) throw new Error('Expected two slots');
    writeManifestFor(slug, [
      {
        slot: firstSlot.slot,
        brief: briefHash(firstSlot.brief),
        data: await makePicture({ r: 11, g: 85, b: 99 }),
      },
      {
        slot: secondSlot.slot,
        brief: '0000000000000000',
        data: await makePicture({ r: 194, g: 65, b: 12 }),
      },
    ]);

    const result = await runImportPicturesJob({ limit: 1 }, jobHandle(), db);

    expect(result).toMatchObject({
      imported: 1,
      alreadyImported: 0,
      ownerEdited: 0,
      stale: 1,
    });
    expect(result.failed).toEqual([]);
  });

  it('fails picture sheets when --all finds an invalid manifest and names its path', async () => {
    const dir = path.join(pictureRoot, 'automotive', 'auto-fluid-level-checks');
    fs.mkdirSync(dir, { recursive: true });
    const manifestPath = path.join(dir, 'pictures.json');
    fs.writeFileSync(manifestPath, '{"lesson":"auto-fluid-level-checks","pictures":[');
    const academyRoot = path.join(process.cwd(), 'content', 'academy');

    await expect(
      runPictureSheets({
        out: path.join(tempBase, 'sheets'),
        files: null,
        all: true,
        academyRoot,
      }),
    ).rejects.toThrow(manifestPath);
  });
});
