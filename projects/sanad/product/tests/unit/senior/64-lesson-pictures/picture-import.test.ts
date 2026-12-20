import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { and, desc, eq } from 'drizzle-orm';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  countReadyPictures,
  importLessonPictures,
} from '@/modules/academy/picture-import';
import {
  enqueuePictureImportJob,
  runImportPicturesJob,
} from '@/modules/academy/jobs';
import {
  briefHash,
  lessonPictureSlots,
  type LessonPictureSlot,
} from '@/modules/academy/pictures';
import {
  lessonContentSchema,
  type LessonContent,
} from '@/modules/academy/types';
import {
  LocalStorage,
  resetStorageForTests,
  setStorageForTests,
} from '@/server/storage';

const SLUG = 'auto-fluid-level-checks';
const VALID_LESSON = 'auto-main-car-parts';
const BAD_LESSON = 'auto-workshop-safety';
const originalEnv = {
  APP_URL: process.env.APP_URL,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  ACADEMY_PICTURES_DIR: process.env.ACADEMY_PICTURES_DIR,
};

function lessonFile(slug: string): string {
  return path.join(
    process.cwd(),
    'content',
    'academy',
    'lessons',
    'automotive',
    `${slug}.en.json`,
  );
}

function lessonSlotsFor(slug: string): LessonPictureSlot[] {
  const content = lessonContentSchema.parse(
    JSON.parse(fs.readFileSync(lessonFile(slug), 'utf8')),
  );
  return lessonPictureSlots(content);
}

async function makePicture(color: {
  r: number;
  g: number;
  b: number;
}): Promise<Buffer> {
  return sharp({
    create: { width: 1024, height: 768, channels: 3, background: color },
  })
    .webp({ quality: 75 })
    .toBuffer();
}

type FixtureEntry = { slot: string; brief: string; data: Buffer | null };

async function writeManifestFor(
  field: string,
  slug: string,
  entries: FixtureEntry[],
): Promise<Map<string, string>> {
  const dir = path.join(pictureRoot, field, slug);
  fs.mkdirSync(dir, { recursive: true });
  const paths = new Map<string, string>();
  const pictures = [];
  for (const entry of entries) {
    const file = `${entry.slot.replace(/:/g, '-')}.webp`;
    const filePath = path.join(dir, file);
    if (entry.data) fs.writeFileSync(filePath, entry.data);
    paths.set(entry.slot, filePath);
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
  return paths;
}

let db: Db;
let adminId: string;
let secondAdminId: string;
let tempBase: string;
let pictureRoot: string;
let storageDir: string;

async function seedUser(role: 'admin' | 'user', label: string): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({
    id,
    name: `${label} user`,
    email: `${label}-${id.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role,
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  return id;
}

async function latestPublished(
  slug: string,
  locale: 'en' | 'ar',
): Promise<{ id: string; content: LessonContent }> {
  const [row] = await db
    .select({
      id: schema.lessonContents.id,
      content: schema.lessonContents.content,
    })
    .from(schema.lessonContents)
    .innerJoin(schema.lessons, eq(schema.lessonContents.lessonId, schema.lessons.id))
    .where(
      and(
        eq(schema.lessons.slug, slug),
        eq(schema.lessonContents.locale, locale),
        eq(schema.lessonContents.status, 'published'),
      ),
    )
    .orderBy(desc(schema.lessonContents.version))
    .limit(1);
  if (!row) throw new Error(`No published ${locale} content for ${slug}`);
  return { id: row.id, content: row.content as unknown as LessonContent };
}

async function writeValidPictures(
  slug: string,
  slots: LessonPictureSlot[],
): Promise<Map<string, string>> {
  const colors = [
    { r: 11, g: 85, b: 99 },
    { r: 194, g: 65, b: 12 },
  ];
  const entries = await Promise.all(
    slots.map(async (slot, index) => ({
      slot: slot.slot,
      brief: briefHash(slot.brief),
      data: await makePicture(colors[index] ?? colors[0]!),
    })),
  );
  return writeManifestFor('automotive', slug, entries);
}

beforeEach(async () => {
  process.env.APP_URL = 'http://localhost:3000';
  process.env.BETTER_AUTH_SECRET =
    'sanad-senior-picture-import-test-secret-0123456789';
  resetEnvForTests();
  db = await createTestDb();
  adminId = await seedUser('admin', 'senior-picture-admin');
  secondAdminId = await seedUser('admin', 'senior-picture-second-admin');
  tempBase = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-senior-import-'));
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

describe('senior picture import edges', () => {
  it('stores the hash of the bytes it saves when a picture changes during the import', async () => {
    const slots = lessonSlotsFor(SLUG).slice(0, 2);
    const paths = await writeValidPictures(SLUG, slots);
    const secondSlot = slots[1]!;
    const replacement = await makePicture({ r: 33, g: 140, b: 90 });
    const replacementHash = crypto
      .createHash('sha256')
      .update(replacement)
      .digest('hex');
    let replaced = false;
    const result = await importLessonPictures(db, {
      actorUserId: adminId,
      onProgress: async (importedSoFar) => {
        if (importedSoFar === 1 && !replaced) {
          fs.writeFileSync(paths.get(secondSlot.slot)!, replacement);
          replaced = true;
        }
      },
    });
    expect(result.imported).toBe(2);
    const rows = await db.select().from(schema.lessonPictureFiles);
    const stored = rows.find((row) => row.slot === secondSlot.slot);
    expect(stored?.fileSha256).toBe(replacementHash);
    expect(await countReadyPictures(db)).toBe(0);
    const content = await latestPublished(SLUG, 'en');
    const merged = lessonPictureSlots(content.content).find(
      (slot) => slot.slot === secondSlot.slot,
    );
    expect(merged?.picture.uploadId).toBeTruthy();
  });

  it('returns one combined job summary without recounting earlier batches or duplicate failures', async () => {
    const badSlot = lessonSlotsFor(BAD_LESSON)[0]!;
    const badFile = `${badSlot.slot.replace(/:/g, '-')}.webp`;
    const wrongSize = await sharp({
      create: {
        width: 512,
        height: 384,
        channels: 3,
        background: { r: 20, g: 33, b: 43 },
      },
    })
      .webp({ quality: 75 })
      .toBuffer();
    await writeManifestFor('automotive', BAD_LESSON, [
      { slot: badSlot.slot, brief: briefHash(badSlot.brief), data: wrongSize },
    ]);
    const validSlots = lessonSlotsFor(VALID_LESSON).slice(0, 2);
    await writeValidPictures(VALID_LESSON, validSlots);
    const progress: number[] = [];
    const result = await runImportPicturesJob(
      { limit: 1 },
      {
        jobId: 'senior-job',
        userId: adminId,
        setProgress: async (pct) => {
          progress.push(pct);
        },
      },
      db,
    );
    expect({
      imported: result.imported,
      alreadyImported: result.alreadyImported,
      failed: result.failed.map((failure) => failure.file),
    }).toEqual({
      imported: 2,
      alreadyImported: 0,
      failed: [badFile],
    });
    expect(progress.at(-1)).toBe(100);
  });

  it('saves uploads under the importing administrator and records who imported them', async () => {
    const slots = lessonSlotsFor(SLUG).slice(0, 2);
    await writeValidPictures(SLUG, slots);
    const result = await importLessonPictures(db, {
      actorUserId: secondAdminId,
    });
    expect(result).toMatchObject({
      imported: 2,
      alreadyImported: 0,
      ownerEdited: 0,
      stale: 0,
      failed: [],
    });
    const uploads = await db.select().from(schema.uploads);
    expect(uploads).toHaveLength(2);
    expect(uploads.every((upload) => upload.userId === secondAdminId)).toBe(true);
    const rows = await db.select().from(schema.lessonPictureFiles);
    expect(rows).toHaveLength(2);
    expect(rows.every((row) => row.importedBy === secondAdminId)).toBe(true);
  });

  it('counts an entry stale when the database English brief changed but the manifest matches the lesson file', async () => {
    const slots = lessonSlotsFor(SLUG).slice(0, 2);
    await writeValidPictures(SLUG, slots);
    const latest = await latestPublished(SLUG, 'en');
    const changed = JSON.parse(JSON.stringify(latest.content)) as LessonContent;
    const firstSlot = lessonPictureSlots(changed).find(
      (slot) => slot.slot === slots[0]!.slot,
    );
    if (!firstSlot) throw new Error('Expected the first picture slot');
    firstSlot.picture.brief = `${firstSlot.picture.brief} Revised wording.`;
    await db
      .update(schema.lessonContents)
      .set({ content: changed as unknown as Record<string, unknown> })
      .where(eq(schema.lessonContents.id, latest.id));

    const result = await importLessonPictures(db, { actorUserId: adminId });
    expect(result).toMatchObject({
      imported: 1,
      alreadyImported: 0,
      ownerEdited: 0,
      stale: 1,
      failed: [],
    });
    const rows = await db.select().from(schema.lessonPictureFiles);
    expect(rows.map((row) => row.slot)).toEqual([slots[1]!.slot]);
    const content = await latestPublished(SLUG, 'en');
    const pictures = lessonPictureSlots(content.content);
    expect(pictures.find((slot) => slot.slot === slots[0]!.slot)?.picture.uploadId).toBeUndefined();
    expect(pictures.find((slot) => slot.slot === slots[1]!.slot)?.picture.uploadId).toBeTruthy();
  });

  it('deduplicates two administrators requesting an import at the same moment', async () => {
    const outcomes = await Promise.allSettled([
      enqueuePictureImportJob(db, adminId),
      enqueuePictureImportJob(db, secondAdminId),
    ]);
    expect(outcomes.map((outcome) => outcome.status)).toEqual([
      'fulfilled',
      'fulfilled',
    ]);
    const ids = outcomes.map((outcome) =>
      outcome.status === 'fulfilled' ? outcome.value : null,
    );
    expect(new Set(ids).size).toBe(1);
    const rows = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.type, 'academy.import-pictures'));
    expect(rows).toHaveLength(1);
  });
});
