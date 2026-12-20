import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { and, desc, eq } from 'drizzle-orm';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { loadAcademyContent } from '@/modules/academy/loader';
import {
  briefHash,
  lessonPictureSlots,
  type LessonPictureSlot,
} from '@/modules/academy/pictures';
import {
  countReadyPictures,
  importLessonPictures,
} from '@/modules/academy/picture-import';
import {
  lessonContentSchema,
  type LessonContent,
} from '@/modules/academy/types';
import type { SessionUser } from '@/server/auth';
import { runPendingJobsForTests } from '@/server/jobs';
import {
  LocalStorage,
  resetStorageForTests,
  setStorageForTests,
} from '@/server/storage';
import * as importRoute from '@/app/api/admin/lesson-pictures/import/route';

const SLUG = 'auto-fluid-level-checks';
const ORIGIN = 'http://localhost:3000';
const originalEnv = {
  APP_URL: process.env.APP_URL,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
};
const dbRef = vi.hoisted(() => ({ current: null as unknown }));
const sessionRef = vi.hoisted(() => ({ current: null as SessionUser | null }));

vi.mock('@/db/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/db/client')>();
  return {
    ...actual,
    getDb: async () => {
      if (!dbRef.current) throw new Error('Test database is not ready.');
      return dbRef.current as Db;
    },
  };
});

vi.mock('@/server/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/server/auth')>();
  return {
    ...actual,
    getSessionUserFromHeaders: async () => sessionRef.current,
  };
});

function lessonFile(slug: string): string {
  return path.join(process.cwd(), 'content', 'academy', 'lessons', 'automotive', `${slug}.en.json`);
}

function lessonSlotsFor(slug: string): LessonPictureSlot[] {
  const content = lessonContentSchema.parse(JSON.parse(fs.readFileSync(lessonFile(slug), 'utf8')));
  return lessonPictureSlots(content);
}

function lessonSlots(): LessonPictureSlot[] {
  return lessonSlotsFor(SLUG).slice(0, 2);
}

async function makePicture(color: { r: number; g: number; b: number }): Promise<Buffer> {
  return sharp({
    create: { width: 1024, height: 768, channels: 3, background: color },
  })
    .webp({ quality: 75 })
    .toBuffer();
}

type FixtureEntry = { slot: string; brief: string; data: Buffer | null };

async function writeManifestFor(slug: string, entries: FixtureEntry[]): Promise<void> {
  const dir = path.join(pictureRoot, 'automotive', slug);
  fs.mkdirSync(dir, { recursive: true });
  const pictures = [];
  for (const entry of entries) {
    const file = `${entry.slot.replace(/:/g, '-')}.webp`;
    if (entry.data) fs.writeFileSync(path.join(dir, file), entry.data);
    pictures.push({
      slot: entry.slot,
      file,
      brief: entry.brief,
      credit: 'ai_illustration',
      made: '2026-12-21',
      maker: 'gemini-antigravity',
    });
  }
  fs.writeFileSync(path.join(dir, 'pictures.json'), JSON.stringify({ lesson: slug, pictures }));
}

async function writeValidPictures(): Promise<void> {
  const colors = [
    { r: 11, g: 85, b: 99 },
    { r: 194, g: 65, b: 12 },
  ];
  const slots = lessonSlots();
  const entries = await Promise.all(
    slots.map(async (slot, index) => ({
      slot: slot.slot,
      brief: briefHash(slot.brief),
      data: await makePicture(colors[index] ?? colors[0]!),
    })),
  );
  await writeManifestFor(SLUG, entries);
}

let db: Db;
let adminId: string;
let normalId: string;
let tempBase: string;
let pictureRoot: string;
let storageDir: string;

async function seedUser(
  role: 'admin' | 'user',
  email: string,
): Promise<{ id: string; email: string }> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({ id, name: `${role} user`, email });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role,
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  return { id, email };
}

function makeSessionUser(id: string, email: string, role: 'admin' | 'user'): SessionUser {
  return {
    id,
    email,
    name: `${role} user`,
    role,
    locale: 'en',
    profile: {
      userId: id,
      role,
      country: 'JO',
      city: 'Amman',
      locale: 'en',
      units: 'metric',
      currency: 'JOD',
      experience: 'beginner',
      interests: [],
      adultConfirmedAt: new Date(),
      onboardedAt: new Date(),
      planId: 'free',
    },
  };
}

async function latestContent(slug: string, locale: 'en' | 'ar'): Promise<LessonContent> {
  const [row] = await db
    .select({ content: schema.lessonContents.content })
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
  return row.content as unknown as LessonContent;
}

async function slotPicture(content: LessonContent, slotId: string) {
  return lessonPictureSlots(content).find((slot) => slot.slot === slotId)?.picture ?? null;
}

async function uploadCount(): Promise<number> {
  return (await db.select().from(schema.uploads)).length;
}

beforeEach(async () => {
  process.env.APP_URL = ORIGIN;
  process.env.BETTER_AUTH_SECRET = 'sanad-picture-import-test-secret-0123456789';
  resetEnvForTests();
  db = await createTestDb();
  dbRef.current = db;
  sessionRef.current = null;
  adminId = (await seedUser('admin', `pic-admin-${crypto.randomUUID().slice(0, 8)}@example.com`)).id;
  normalId = (await seedUser('user', `pic-user-${crypto.randomUUID().slice(0, 8)}@example.com`)).id;
  tempBase = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-picture-import-'));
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
  if (originalEnv.BETTER_AUTH_SECRET === undefined) delete process.env.BETTER_AUTH_SECRET;
  else process.env.BETTER_AUTH_SECRET = originalEnv.BETTER_AUTH_SECRET;
  resetEnvForTests();
  delete process.env.ACADEMY_PICTURES_DIR;
  dbRef.current = null;
  sessionRef.current = null;
  fs.rmSync(tempBase, { recursive: true, force: true });
});

function routeRequest(method: 'GET' | 'POST'): Request {
  return new Request(`${ORIGIN}/api/admin/lesson-pictures/import`, {
    method,
    headers: {
      Origin: ORIGIN,
      'Content-Type': 'application/json',
      'x-locale': 'en',
    },
    body: method === 'POST' ? '{}' : undefined,
  });
}

describe('lesson picture import', () => {
  it('imports once, fills both languages, skips a second import, and keeps pictures after reload and text edits', async () => {
    await writeValidPictures();
    expect(await countReadyPictures(db)).toBe(2);
    const first = await importLessonPictures(db, { actorUserId: adminId });
    expect(first).toMatchObject({ imported: 2, alreadyImported: 0, ownerEdited: 0, stale: 0 });
    expect(first.failed).toEqual([]);
    expect(await uploadCount()).toBe(2);
    expect((await db.select().from(schema.lessonPictureFiles)).length).toBe(2);
    expect(await countReadyPictures(db)).toBe(0);
    const slots = lessonSlots();
    for (const locale of ['en', 'ar'] as const) {
      const content = await latestContent(SLUG, locale);
      for (const slot of slots) {
        const picture = await slotPicture(content, slot.slot);
        expect(picture?.uploadId).toBeTruthy();
        expect(picture?.credit).toBe('ai_illustration');
      }
    }
    const second = await importLessonPictures(db, { actorUserId: adminId });
    expect(second.imported).toBe(0);
    expect(second.alreadyImported).toBe(2);
    expect(await uploadCount()).toBe(2);

    await loadAcademyContent(db);
    for (const locale of ['en', 'ar'] as const) {
      const content = await latestContent(SLUG, locale);
      for (const slot of slots) {
        expect((await slotPicture(content, slot.slot))?.uploadId).toBeTruthy();
      }
    }

    const tempLessons = path.join(tempBase, 'lessons', 'automotive');
    fs.mkdirSync(tempLessons, { recursive: true });
    const tempFiles: string[] = [];
    for (const locale of ['en', 'ar'] as const) {
      const content = lessonContentSchema.parse(
        JSON.parse(fs.readFileSync(lessonFile(SLUG), 'utf8')),
      );
      content.intro = `${content.intro} TEXT-EDIT-MARKER`;
      const filePath = path.join(tempLessons, `${SLUG}.${locale}.json`);
      fs.writeFileSync(filePath, JSON.stringify(content));
      tempFiles.push(filePath);
    }
    await loadAcademyContent(db, { lessonFiles: tempFiles });
    for (const locale of ['en', 'ar'] as const) {
      const content = await latestContent(SLUG, locale);
      expect(content.intro).toContain('TEXT-EDIT-MARKER');
      for (const slot of slots) {
        expect((await slotPicture(content, slot.slot))?.uploadId).toBeTruthy();
      }
    }
  });

  it('reports an imported picture as already imported after the owner publishes an edit of its lesson', async () => {
    await writeValidPictures();
    const first = await importLessonPictures(db, { actorUserId: adminId });
    expect(first.imported).toBe(2);
    const [lessonRow] = await db
      .select({ id: schema.lessons.id })
      .from(schema.lessons)
      .where(eq(schema.lessons.slug, SLUG));
    if (!lessonRow) throw new Error('Lesson row missing');
    const [latest] = await db
      .select({
        version: schema.lessonContents.version,
        content: schema.lessonContents.content,
        trust: schema.lessonContents.trust,
      })
      .from(schema.lessonContents)
      .where(
        and(
          eq(schema.lessonContents.lessonId, lessonRow.id),
          eq(schema.lessonContents.locale, 'en'),
          eq(schema.lessonContents.status, 'published'),
        ),
      )
      .orderBy(desc(schema.lessonContents.version))
      .limit(1);
    if (!latest) throw new Error('Published content missing');
    await db.insert(schema.lessonContents).values({
      id: crypto.randomUUID(),
      lessonId: lessonRow.id,
      locale: 'en',
      version: latest.version + 1,
      content: latest.content,
      trust: latest.trust,
      status: 'published',
      source: 'admin',
      editedBy: adminId,
    });
    const second = await importLessonPictures(db, { actorUserId: adminId });
    expect(second).toMatchObject({ imported: 0, alreadyImported: 2, ownerEdited: 0, stale: 0 });
    expect(second.failed).toEqual([]);
    expect(await uploadCount()).toBe(2);
  });

  it('makes one upload per file when two imports run at once', async () => {
    await writeValidPictures();
    const [first, second] = await Promise.all([
      importLessonPictures(db, { actorUserId: adminId }),
      importLessonPictures(db, { actorUserId: adminId }),
    ]);
    expect(first.failed).toEqual([]);
    expect(second.failed).toEqual([]);
    expect(first.imported + second.imported).toBe(2);
    expect((await db.select().from(schema.lessonPictureFiles)).length).toBe(2);
    expect(await uploadCount()).toBe(2);
  });

  it('counts owner-edited lessons and stale entries without importing them', async () => {
    await writeValidPictures();
    const [lessonRow] = await db
      .select({ id: schema.lessons.id })
      .from(schema.lessons)
      .where(eq(schema.lessons.slug, SLUG));
    if (!lessonRow) throw new Error('Lesson row missing');
    await db
      .update(schema.lessonContents)
      .set({ source: 'admin' })
      .where(
        and(
          eq(schema.lessonContents.lessonId, lessonRow.id),
          eq(schema.lessonContents.locale, 'ar'),
        ),
      );
    const edited = await importLessonPictures(db, { actorUserId: adminId });
    expect(edited.imported).toBe(0);
    expect(edited.ownerEdited).toBe(2);
    expect(await uploadCount()).toBe(0);
    expect(await countReadyPictures(db)).toBe(0);

    await db
      .update(schema.lessonContents)
      .set({ source: 'file' })
      .where(eq(schema.lessonContents.lessonId, lessonRow.id));
    const slots = lessonSlots();
    const valid = slots[0]!;
    const stale = slots[1]!;
    await writeManifestFor(SLUG, [
      { slot: valid.slot, brief: briefHash(valid.brief), data: await makePicture({ r: 11, g: 85, b: 99 }) },
      { slot: stale.slot, brief: '0000000000000000', data: await makePicture({ r: 194, g: 65, b: 12 }) },
    ]);
    const mixed = await importLessonPictures(db, { actorUserId: adminId });
    expect(mixed.imported).toBe(1);
    expect(mixed.stale).toBe(1);
    expect(mixed.failed).toEqual([]);
    expect(await uploadCount()).toBe(1);
    const content = await latestContent(SLUG, 'en');
    expect((await slotPicture(content, valid.slot))?.uploadId).toBeTruthy();
    expect((await slotPicture(content, stale.slot))?.uploadId).toBeUndefined();
  });

  it('caps a call by limit and reports a file that breaks the picture rules', async () => {
    await writeValidPictures();
    const first = await importLessonPictures(db, { actorUserId: adminId, limit: 1 });
    expect(first.imported).toBe(1);
    expect(await countReadyPictures(db)).toBe(1);
    const second = await importLessonPictures(db, { actorUserId: adminId, limit: 1 });
    expect(second.imported).toBe(1);
    expect((await db.select().from(schema.lessonPictureFiles)).length).toBe(2);

    const otherSlug = 'auto-tyre-inspection';
    const otherSlot = lessonSlotsFor(otherSlug)[0]!;
    const wrongSize = await sharp({
      create: { width: 512, height: 384, channels: 3, background: { r: 20, g: 33, b: 43 } },
    })
      .webp({ quality: 75 })
      .toBuffer();
    await writeManifestFor(otherSlug, [
      { slot: otherSlot.slot, brief: briefHash(otherSlot.brief), data: wrongSize },
    ]);
    const failed = await importLessonPictures(db, { actorUserId: adminId });
    expect(failed.imported).toBe(0);
    expect(failed.failed).toHaveLength(1);
    expect(failed.failed[0]?.file).toContain('webp');
    expect(failed.failed[0]?.reason).toContain('1024 x 768');
    expect(await uploadCount()).toBe(2);

    await expect(
      importLessonPictures(db, { actorUserId: normalId }),
    ).rejects.toMatchObject({ status: 403 });
  });

  it('returns 403 to non-admins and runs the admin route job with audit counts', async () => {
    await writeValidPictures();
    sessionRef.current = makeSessionUser(
      normalId,
      'normal@example.com',
      'user',
    );
    expect((await importRoute.GET(routeRequest('GET'))).status).toBe(403);
    expect((await importRoute.POST(routeRequest('POST'))).status).toBe(403);

    sessionRef.current = makeSessionUser(adminId, 'admin@example.com', 'admin');
    const initialGet = await importRoute.GET(routeRequest('GET'));
    expect(initialGet.status).toBe(200);
    expect(await initialGet.json()).toEqual({ ready: 2, job: null });

    const firstPost = await importRoute.POST(routeRequest('POST'));
    expect(firstPost.status).toBe(200);
    const firstBody = (await firstPost.json()) as { jobId: string };
    expect(firstBody.jobId).toBeTruthy();
    const secondPost = await importRoute.POST(routeRequest('POST'));
    expect((await secondPost.json()) as { jobId: string }).toEqual({ jobId: firstBody.jobId });
    const jobRows = await db.select().from(schema.jobs);
    expect(jobRows).toHaveLength(1);
    expect(jobRows[0]?.dedupeKey).toBe('academy.import-pictures');

    expect(await runPendingJobsForTests({ db })).toBe(1);
    const finalGet = await importRoute.GET(routeRequest('GET'));
    const finalBody = (await finalGet.json()) as {
      ready: number;
      job: { status: string; done: number; total: number; result: { imported: number } };
    };
    expect(finalBody.ready).toBe(0);
    expect(finalBody.job.status).toBe('done');
    expect(finalBody.job.done).toBe(2);
    expect(finalBody.job.total).toBe(2);
    expect(finalBody.job.result.imported).toBe(2);
    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.action, 'lesson.pictures_import'));
    expect(audits).toHaveLength(1);
    expect(audits[0]?.actorId).toBe(adminId);
    expect(audits[0]?.data).toMatchObject({
      imported: 2,
      alreadyImported: 0,
      ownerEdited: 0,
      stale: 0,
      failed: 0,
    });
  });
});
