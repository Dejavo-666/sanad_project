import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { isAppError, type AppError } from '@/lib/errors';
import { loadAcademyContent } from '@/modules/academy/loader';
import type { LessonContent, PictureCredit } from '@/modules/academy/types';
import { getLesson } from '@/modules/academy/service';
import {
  attachLessonPicture,
  getEditableLesson,
  listMissingPictures,
  publishLesson,
  restoreLessonVersion,
  saveLessonDraft,
} from '@/modules/lesson-editor/service';
import { findPictureInContent, parsePictureSlot } from '@/modules/lesson-editor/types';
import { deleteUpload } from '@/modules/uploads/service';
import type { Storage } from '@/server/storage';

const SLUG = 'auto-main-car-parts';

type EditorInput = {
  title: { en: string; ar: string };
  objectives: Array<{ en: string; ar: string }>;
  content: { en: LessonContent; ar: LessonContent };
  note: string;
};

const memoryStorage: Storage = {
  put: async () => {},
  get: async () => Buffer.alloc(0),
  delete: async () => {},
  exists: async () => false,
};

async function seedAdmin(db: Db, suffix = 'admin'): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({
    id,
    name: `Lesson editor ${suffix}`,
    email: `lesson-editor-${suffix}-${id.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role: 'admin',
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  return id;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

async function editableInput(db: Db, slug = SLUG): Promise<EditorInput> {
  const editable = await getEditableLesson(slug, db);
  return {
    title: clone(editable.title),
    objectives: clone(editable.objectives),
    content: clone(editable.content),
    note: '',
  };
}

async function captureError(run: () => Promise<unknown>): Promise<AppError> {
  let caught: unknown;
  try {
    await run();
  } catch (error) {
    caught = error;
  }
  expect(isAppError(caught)).toBe(true);
  if (!isAppError(caught)) {
    throw new Error('Expected an AppError.');
  }
  return caught;
}

function fieldsOf(error: AppError): Array<{ path?: string; code?: string }> {
  const details = error.details as { fields?: Array<{ path?: string; code?: string }> } | undefined;
  return details?.fields ?? [];
}

async function insertUpload(
  db: Db,
  userId: string,
  kind: 'image' | 'video' = 'image',
): Promise<string> {
  const id = crypto.randomUUID();
  const extension = kind === 'image' ? 'jpg' : 'mp4';
  await db.insert(schema.uploads).values({
    id,
    userId,
    kind,
    mime: kind === 'image' ? 'image/jpeg' : 'video/mp4',
    size: 100,
    storageKey: `${userId}/${id}/file.${extension}`,
    thumbKey: null,
    originalName: `lesson-${kind}.${extension}`,
    sha256: `sha-${id}`,
  });
  return id;
}

async function missingItemFor(db: Db, slug = SLUG, locale: 'en' | 'ar' = 'en') {
  const all = await listMissingPictures({ db, locale, field: 'automotive', pageSize: 200 });
  const item = all.find((entry) => entry.lesson.slug === slug);
  if (!item) throw new Error(`No missing picture item for ${slug}.`);
  return item;
}

describe('senior lesson editor drafts, restore, attach and loader', () => {
  it('keeps a saved draft title out of the learner-visible lesson until publishing', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const before = await getLesson(SLUG, 'en', undefined, db);
    expect(before?.title.en).toBeTruthy();
    const input = await editableInput(db);
    input.title = { en: 'Draft only title', ar: 'عنوان مسودة فقط' };

    await saveLessonDraft(SLUG, input, adminId, db);

    const live = await getLesson(SLUG, 'en', undefined, db);
    expect(live?.title.en).toBe(before?.title.en);
  });

  it('keeps a draft row when a picture is attached from Pictures wanted', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    input.content.en.intro = `${input.content.en.intro} Draft marker kept.`;
    input.content.ar.intro = `${input.content.ar.intro} علامة مسودة محفوظة.`;
    await saveLessonDraft(SLUG, input, adminId, db);
    const item = await missingItemFor(db, SLUG);
    const uploadId = await insertUpload(db, adminId);

    await attachLessonPicture(SLUG, item.slot, uploadId, 'photo', adminId, db);

    const after = await getEditableLesson(SLUG, db);
    expect(after.drafts.en?.content.intro).toContain('Draft marker kept.');
    expect(after.drafts.ar?.content.intro).toContain('علامة مسودة محفوظة.');
  });

  it('refuses to attach a picture and publish when the stored lesson content has an unsupported claim', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const editable = await getEditableLesson(SLUG, db);
    const enContent = clone(editable.content.en);
    enContent.intro = `${enContent.intro} Tighten the bolt to 45 Nm.`;
    await db
      .update(schema.lessonContents)
      .set({ content: enContent as unknown as Record<string, unknown> })
      .where(
        and(
          eq(schema.lessonContents.lessonId, editable.lessonId),
          eq(schema.lessonContents.locale, 'en'),
          eq(schema.lessonContents.status, 'published'),
        ),
      );
    const item = await missingItemFor(db, SLUG);
    const uploadId = await insertUpload(db, adminId);

    const error = await captureError(() =>
      attachLessonPicture(SLUG, item.slot, uploadId, 'photo', adminId, db),
    );
    expect(error.code).toBe('bad_request');
    expect(
      fieldsOf(error).some((field) => field.code === 'claim'),
    ).toBe(true);
  });

  it('refuses attaching an upload owned by another administrator', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db, 'owner');
    const otherAdminId = await seedAdmin(db, 'other');
    const item = await missingItemFor(db, SLUG);
    const uploadId = await insertUpload(db, otherAdminId);

    const error = await captureError(() =>
      attachLessonPicture(SLUG, item.slot, uploadId, 'photo', adminId, db),
    );
    expect(error.code).toBe('not_found');
    expect(error.status).toBe(404);
  });

  it('refuses attaching a video upload to a picture slot', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const item = await missingItemFor(db, SLUG);
    const uploadId = await insertUpload(db, adminId, 'video');

    const error = await captureError(() =>
      attachLessonPicture(SLUG, item.slot, uploadId, 'photo', adminId, db),
    );
    expect(error.code).toBe('bad_request');
    expect(
      fieldsOf(error).some((field) => field.code === 'upload_not_image'),
    ).toBe(true);
  });

  it('refuses an invalid picture credit before touching the lesson', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const item = await missingItemFor(db, SLUG);
    const uploadId = await insertUpload(db, adminId);

    const error = await captureError(() =>
      attachLessonPicture(
        SLUG,
        item.slot,
        uploadId,
        'sketch' as unknown as PictureCredit,
        adminId,
        db,
      ),
    );
    expect(error.code).toBe('bad_request');
    expect(fieldsOf(error).some((field) => field.code === 'credit_invalid')).toBe(true);
  });

  it('refuses an invalid slot and a slot that is absent from the lesson', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const uploadId = await insertUpload(db, adminId);

    const invalid = await captureError(() =>
      attachLessonPicture(SLUG, 'not-a-slot', uploadId, 'photo', adminId, db),
    );
    expect(invalid.code).toBe('bad_request');
    expect(fieldsOf(invalid).some((field) => field.code === 'slot_invalid')).toBe(true);

    const absent = await captureError(() =>
      attachLessonPicture(SLUG, 'image:999', uploadId, 'photo', adminId, db),
    );
    expect(absent.code).toBe('not_found');
    expect(fieldsOf(absent).some((field) => field.code === 'slot_missing')).toBe(true);
  });

  it('attaches with source ai_pictures, note, both locales and turns expert trust into general_ai', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const editable = await getEditableLesson(SLUG, db);
    await db
      .update(schema.lessonContents)
      .set({ trust: 'expert' })
      .where(
        and(
          eq(schema.lessonContents.lessonId, editable.lessonId),
          eq(schema.lessonContents.status, 'published'),
        ),
      );
    const item = await missingItemFor(db, SLUG);
    const uploadId = await insertUpload(db, adminId);

    const result = await attachLessonPicture(
      SLUG,
      item.slot,
      uploadId,
      'ai_illustration',
      { actorId: adminId, source: 'ai_pictures', note: 'AI illustration run', db },
    );

    expect(result.source).toBe('ai_pictures');
    expect(result.note).toBe('AI illustration run');
    expect(result.trust).toEqual({ en: 'general_ai', ar: 'general_ai' });
    const parsed = parsePictureSlot(item.slot);
    expect(parsed).not.toBeNull();
    if (!parsed) return;
    for (const locale of ['en', 'ar'] as const) {
      const found = findPictureInContent(result.content[locale], parsed);
      expect(found?.picture.uploadId).toBe(uploadId);
      expect(found?.picture.credit).toBe('ai_illustration');
    }
  });

  it('attaches to an image block slot in both languages', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const all = await listMissingPictures({ db, locale: 'en' });
    const item = all.find((entry) => entry.kind === 'image');
    expect(item).toBeDefined();
    if (!item) return;
    const uploadId = await insertUpload(db, adminId);

    const result = await attachLessonPicture(
      item.lesson.slug,
      item.slot,
      uploadId,
      'drawing',
      adminId,
      db,
    );
    const parsed = parsePictureSlot(item.slot);
    expect(parsed).not.toBeNull();
    if (!parsed) return;
    for (const locale of ['en', 'ar'] as const) {
      const found = findPictureInContent(result.content[locale], parsed);
      expect(found?.picture.uploadId).toBe(uploadId);
      expect(found?.picture.credit).toBe('drawing');
    }
  });

  it('returns 404 when restoring a version that does not exist and 400 for version zero', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);

    const missing = await captureError(() =>
      restoreLessonVersion(SLUG, 999, adminId, db),
    );
    expect(missing.code).toBe('not_found');
    expect(missing.status).toBe(404);

    const zero = await captureError(() => restoreLessonVersion(SLUG, 0, adminId, db));
    expect(zero.code).toBe('bad_request');
    expect(fieldsOf(zero).some((field) => field.code === 'version_invalid')).toBe(true);
  });

  it('keeps admin-published title, objectives and content and reports keptEdited after reloading files', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const newTitle = { en: 'Administrator edited title', ar: 'عنوان المحرر المسؤول' };
    const newObjective = {
      en: 'Explain the edited objective without any hands-on instruction',
      ar: 'شرح الهدف المعدل دون أي تعليمات عملية',
    };
    input.title = newTitle;
    input.objectives[0] = newObjective;
    input.content.en.intro = `${input.content.en.intro} Admin intro marker.`;
    input.content.ar.intro = `${input.content.ar.intro} علامة مقدمة المسؤول.`;
    const published = await publishLesson(SLUG, input, adminId, db);

    const reload = await loadAcademyContent(db);
    expect(reload.keptEdited).toBeGreaterThanOrEqual(2);
    const editable = await getEditableLesson(SLUG, db);
    expect(editable.title).toEqual(newTitle);
    expect(editable.objectives[0]).toEqual(newObjective);
    expect(editable.versions.en).toBe(published.version);
    expect(editable.versions.ar).toBe(published.version);
    expect(editable.content.en.intro).toContain('Admin intro marker.');
    expect(editable.content.ar.intro).toContain('علامة مقدمة المسؤول.');
  });

  it('blocks deleting an upload referenced by a published lesson picture version', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const item = await missingItemFor(db, SLUG);
    const uploadId = await insertUpload(db, adminId);
    await attachLessonPicture(SLUG, item.slot, uploadId, 'photo', adminId, db);

    const error = await captureError(() =>
      deleteUpload(adminId, uploadId, { db, storage: memoryStorage }),
    );
    expect(error.code).toBe('conflict');
    expect(error.status).toBe(409);
    const details = error.details as { usedBy?: string[] } | undefined;
    expect(details?.usedBy).toContain('lesson');
  });

  it('blocks deleting an upload referenced only by a draft step picture', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const uploadId = await insertUpload(db, adminId);
    const orderBlock = input.content.en.blocks.find(
      (block) => block.type === 'order' || block.type === 'steps',
    );
    if (!orderBlock || (orderBlock.type !== 'order' && orderBlock.type !== 'steps')) {
      throw new Error('Steps block missing.');
    }
    const picture = orderBlock.pictures?.[0]?.picture;
    if (!picture) throw new Error('Step picture missing.');
    picture.uploadId = uploadId;
    picture.credit = 'photo';
    await saveLessonDraft(SLUG, input, adminId, db);

    const error = await captureError(() =>
      deleteUpload(adminId, uploadId, { db, storage: memoryStorage }),
    );
    expect(error.code).toBe('conflict');
    const details = error.details as { usedBy?: string[] } | undefined;
    expect(details?.usedBy).toContain('lesson');
  });

  it('blocks deleting a video upload referenced by a draft video block', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const input = await editableInput(db);
    const uploadId = await insertUpload(db, adminId, 'video');
    for (const locale of ['en', 'ar'] as const) {
      input.content[locale].blocks.push({
        type: 'video',
        uploadId,
        caption: locale === 'en' ? 'Lesson video' : 'فيديو الدرس',
      });
    }
    await saveLessonDraft(SLUG, input, adminId, db);

    const error = await captureError(() =>
      deleteUpload(adminId, uploadId, { db, storage: memoryStorage }),
    );
    expect(error.code).toBe('conflict');
    const details = error.details as { usedBy?: string[] } | undefined;
    expect(details?.usedBy).toContain('lesson');
  });

  it('enforces the 200-character note check in the database', async () => {
    const db = await createTestDb();
    const editable = await getEditableLesson(SLUG, db);
    await expect(
      db
        .update(schema.lessonContents)
        .set({ note: 'x'.repeat(201) })
        .where(
          and(
            eq(schema.lessonContents.lessonId, editable.lessonId),
            eq(schema.lessonContents.locale, 'en'),
            eq(schema.lessonContents.status, 'published'),
          ),
        ),
    ).rejects.toThrow();
  });
});
