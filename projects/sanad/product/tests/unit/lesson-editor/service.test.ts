import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { isAppError } from '@/lib/errors';
import { loadAcademyContent } from '@/modules/academy/loader';
import type { LessonContent } from '@/modules/academy/types';
import { diffLessonContents } from '@/modules/lesson-editor/diff';
import {
  attachLessonPicture,
  getEditableLesson,
  listLessonVersions,
  listMissingPictures,
  publishLesson,
  restoreLessonVersion,
  saveLessonDraft,
} from '@/modules/lesson-editor/service';
import {
  appendBlockInBothLanguages,
  findPictureInContent,
  parsePictureSlot,
} from '@/modules/lesson-editor/types';

const SLUG = 'auto-main-car-parts';

async function seedAdmin(db: Db): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({
    id,
    name: 'Lesson Admin',
    email: `lesson-admin-${id.slice(0, 8)}@example.com`,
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

async function editableInput(db: Db, slug = SLUG) {
  const editable = await getEditableLesson(slug, db);
  return {
    editable,
    input: {
      title: clone(editable.title),
      objectives: clone(editable.objectives),
      content: clone(editable.content),
      note: '',
    },
  };
}

describe('lesson editor service', () => {
  it('loads both languages and keeps one overwritten draft per locale', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const { editable, input } = await editableInput(db);

    expect(editable.slug).toBe(SLUG);
    expect(editable.title.en.length).toBeGreaterThan(0);
    expect(editable.title.ar.length).toBeGreaterThan(0);
    expect(editable.content.en.blocks.length).toBeGreaterThan(0);
    expect(editable.content.ar.blocks.length).toBe(
      editable.content.en.blocks.length,
    );

    const first = clone(input);
    first.content.en.intro = `${first.content.en.intro} First draft.`;
    await saveLessonDraft(SLUG, first, adminId, db);
    const second = clone(first);
    second.content.en.intro = `${input.content.en.intro} Second draft.`;
    second.note = 'Second draft note';
    const saved = await saveLessonDraft(SLUG, second, adminId, db);
    expect(saved.status).toBe('draft');
    expect(saved.content.en.intro).toContain('Second draft.');

    const drafts = await db
      .select()
      .from(schema.lessonContents)
      .where(
        and(
          eq(schema.lessonContents.lessonId, editable.lessonId),
          eq(schema.lessonContents.status, 'draft'),
        ),
      );
    expect(drafts).toHaveLength(2);
    expect(new Set(drafts.map((row) => row.locale))).toEqual(new Set(['en', 'ar']));
    const enDraft = drafts.find((row) => row.locale === 'en');
    expect(enDraft?.source).toBe('admin');
    expect(enDraft?.editedBy).toBe(adminId);
    expect(enDraft?.note).toBe('Second draft note');
    expect((enDraft?.content as unknown as LessonContent).intro).toContain('Second draft.');
  });

  it('refuses publishing empty Arabic and names the field', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const { input } = await editableInput(db);
    input.content.ar.intro = '';

    let caught: unknown;
    try {
      await publishLesson(SLUG, input, adminId, db);
    } catch (error) {
      caught = error;
    }
    expect(isAppError(caught)).toBe(true);
    if (!isAppError(caught)) return;
    expect(caught.code).toBe('bad_request');
    const details = caught.details as {
      errors: Array<{ path: string; message: string }>;
    };
    expect(details.errors.some((issue) => issue.path === 'ar.intro')).toBe(true);
    expect(details.errors.find((issue) => issue.path === 'ar.intro')?.message).toContain('ar.intro');

    const titleInput = clone(input);
    titleInput.content.ar.intro = input.content.en.intro;
    titleInput.title.ar = '';
    let titleError: unknown;
    try {
      await publishLesson(SLUG, titleInput, adminId, db);
    } catch (error) {
      titleError = error;
    }
    expect(isAppError(titleError)).toBe(true);
    if (!isAppError(titleError)) return;
    const titleDetails = titleError.details as {
      errors: Array<{ path: string }>;
    };
    expect(titleDetails.errors.some((issue) => issue.path === 'title.ar')).toBe(true);
  });

  it('refuses publishing a value with a unit', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const { input } = await editableInput(db);
    const textBlock = input.content.en.blocks.find((block) => block.type === 'text');
    expect(textBlock).toBeDefined();
    if (textBlock?.type === 'text') {
      textBlock.body = `${textBlock.body} Tighten to 45 Nm.`;
    }

    let caught: unknown;
    try {
      await publishLesson(SLUG, input, adminId, db);
    } catch (error) {
      caught = error;
    }
    expect(isAppError(caught)).toBe(true);
    if (!isAppError(caught)) return;
    const details = caught.details as {
      errors: Array<{ code: string; path: string; message: string }>;
    };
    const claim = details.errors.find((issue) => issue.code === 'claim');
    expect(claim).toBeDefined();
    expect(claim?.message).toContain('45 Nm');
    expect(claim?.path.startsWith('en.blocks')).toBe(true);
  });

  it('publishes max version + 1 with source admin and turns expert into general_ai', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const { editable, input } = await editableInput(db);
    const rowsBefore = await db
      .select({ version: schema.lessonContents.version })
      .from(schema.lessonContents)
      .where(eq(schema.lessonContents.lessonId, editable.lessonId));
    const maxBefore = rowsBefore.reduce((max, row) => Math.max(max, row.version), 0);

    await db
      .update(schema.lessonContents)
      .set({ trust: 'expert' })
      .where(
        and(
          eq(schema.lessonContents.lessonId, editable.lessonId),
          eq(schema.lessonContents.status, 'published'),
        ),
      );

    input.content.en.intro = `${input.content.en.intro} Administrator update.`;
    input.content.ar.intro = `${input.content.ar.intro} تحديث المسؤول.`;
    input.note = 'Clarified the introduction';
    const result = await publishLesson(SLUG, input, adminId, db);
    expect(result.version).toBe(maxBefore + 1);
    expect(result.source).toBe('admin');
    expect(result.trust.en).toBe('general_ai');
    expect(result.trust.ar).toBe('general_ai');
    expect(result.note).toBe('Clarified the introduction');

    const published = await db
      .select()
      .from(schema.lessonContents)
      .where(
        and(
          eq(schema.lessonContents.lessonId, editable.lessonId),
          eq(schema.lessonContents.version, result.version),
          eq(schema.lessonContents.status, 'published'),
        ),
      );
    expect(published).toHaveLength(2);
    for (const row of published) {
      expect(row.source).toBe('admin');
      expect(row.editedBy).toBe(adminId);
      expect(row.note).toBe('Clarified the introduction');
      expect(row.trust).toBe('general_ai');
    }

    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(
        and(
          eq(schema.auditLog.action, 'lesson.publish'),
          eq(schema.auditLog.target, SLUG),
        ),
      );
    expect(audits).toHaveLength(2);
    expect(audits.map((row) => row.data.locale).sort()).toEqual(['ar', 'en']);
    for (const row of audits) {
      expect(row.actorId).toBe(adminId);
      expect(row.data.version).toBe(result.version);
    }

    const reload = await loadAcademyContent(db);
    expect(reload.keptEdited).toBeGreaterThanOrEqual(2);
    const latest = await db
      .select()
      .from(schema.lessonContents)
      .where(
        and(
          eq(schema.lessonContents.lessonId, editable.lessonId),
          eq(schema.lessonContents.version, result.version),
        ),
      );
    expect(latest).toHaveLength(2);
    expect(
      (latest.find((row) => row.locale === 'en')?.content as unknown as LessonContent).intro,
    ).toContain('Administrator update.');
  });

  it('restores a copy as a new version with source admin and the restore note', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const { editable, input } = await editableInput(db);
    const originalContent = clone(editable.content);
    const originalVersion = editable.latest.en?.version ?? 1;

    const first = clone(input);
    first.content.en.intro = `${first.content.en.intro} First change.`;
    first.content.ar.intro = `${first.content.ar.intro} تغيير أول.`;
    const firstPublish = await publishLesson(SLUG, first, adminId, db);
    expect(firstPublish.version).toBeGreaterThan(originalVersion);

    const second = clone(first);
    second.content.en.intro = `${input.content.en.intro} Second change.`;
    second.content.ar.intro = `${input.content.ar.intro} تغيير ثان.`;
    const secondPublish = await publishLesson(SLUG, second, adminId, db);
    expect(secondPublish.version).toBe(firstPublish.version + 1);

    const restored = await restoreLessonVersion(SLUG, originalVersion, adminId, db);
    expect(restored.version).toBe(secondPublish.version + 1);
    expect(restored.source).toBe('admin');
    expect(restored.note).toBe(`Restored version ${originalVersion}`);
    expect(restored.content.en.intro).toBe(originalContent.en.intro);
    expect(restored.content.ar.intro).toBe(originalContent.ar.intro);

    const rows = await db
      .select()
      .from(schema.lessonContents)
      .where(
        and(
          eq(schema.lessonContents.lessonId, editable.lessonId),
          eq(schema.lessonContents.version, restored.version),
        ),
      );
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(row.source).toBe('admin');
      expect(row.note).toBe(`Restored version ${originalVersion}`);
      expect(row.editedBy).toBe(adminId);
    }

    const restoreAudits = await db
      .select()
      .from(schema.auditLog)
      .where(
        and(
          eq(schema.auditLog.action, 'lesson.restore'),
          eq(schema.auditLog.target, SLUG),
        ),
      );
    expect(restoreAudits).toHaveLength(2);

    const versions = await listLessonVersions(SLUG, db);
    expect(versions[0]?.version).toBe(restored.version);
    expect(versions.some((version) => version.version === originalVersion)).toBe(true);
  });

  it('attaches a picture to both languages and publishes a new version', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const editable = await getEditableLesson(SLUG, db);
    const missing = await listMissingPictures({ db, locale: 'en', field: 'automotive', pageSize: 200 });
    const item = missing.find((entry) => entry.lesson.slug === SLUG);
    expect(item).toBeDefined();
    if (!item) return;

    const uploadId = crypto.randomUUID();
    await db.insert(schema.uploads).values({
      id: uploadId,
      userId: adminId,
      kind: 'image',
      mime: 'image/jpeg',
      size: 100,
      storageKey: `${adminId}/${uploadId}/file.jpg`,
      thumbKey: null,
      originalName: 'picture.jpg',
      sha256: 'deadbeef',
    });

    const result = await attachLessonPicture(
      SLUG,
      item.slot,
      uploadId,
      'drawing',
      adminId,
      db,
    );
    expect(result.version).toBeGreaterThan(editable.latest.en?.version ?? 0);
    expect(result.slot).toBe(item.slot);
    const parsed = parsePictureSlot(item.slot);
    expect(parsed).not.toBeNull();
    if (!parsed) return;
    for (const locale of ['en', 'ar'] as const) {
      const picture = findPictureInContent(result.content[locale], parsed);
      expect(picture?.picture.uploadId).toBe(uploadId);
      expect(picture?.picture.credit).toBe('drawing');
    }

    const rows = await db
      .select()
      .from(schema.lessonContents)
      .where(
        and(
          eq(schema.lessonContents.lessonId, editable.lessonId),
          eq(schema.lessonContents.version, result.version),
          eq(schema.lessonContents.status, 'published'),
        ),
      );
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      const content = row.content as unknown as LessonContent;
      const picture = findPictureInContent(content, parsed);
      expect(picture?.picture.uploadId).toBe(uploadId);
      expect(picture?.picture.credit).toBe('drawing');
    }
  });

  it('lists missing pictures grouped with counts and field filter', async () => {
    const db = await createTestDb();
    const all = await listMissingPictures({ db, locale: 'en' });
    expect(all.totalPictures).toBeGreaterThanOrEqual(all.missingPictures);
    expect(all.addedPictures).toBe(0);
    expect(all.missingPictures).toBe(all.totalPictures);
    expect(all.groups.length).toBeGreaterThan(0);
    expect(all.fields.length).toBeGreaterThan(0);

    const filtered = await listMissingPictures({ db, locale: 'en', field: 'automotive' });
    expect(filtered.items.every((item) => item.field.slug === 'automotive')).toBe(true);
    expect(filtered.totalPictures).toBe(all.totalPictures);

    const pageOne = await listMissingPictures({ db, locale: 'en', page: 1, pageSize: 1 });
    const pageTwo = await listMissingPictures({ db, locale: 'en', page: 2, pageSize: 1 });
    expect(pageOne.items).toHaveLength(1);
    expect(pageOne.pageSize).toBe(1);
    expect(pageOne.totalPages).toBe(all.missingPictures);
    if (all.missingPictures > 1) {
      const firstKey = `${pageOne.items[0]?.lesson.slug}:${pageOne.items[0]?.slot}`;
      const secondKey = `${pageTwo.items[0]?.lesson.slug}:${pageTwo.items[0]?.slot}`;
      expect(secondKey).not.toBe(firstKey);
      expect(pageTwo.page).toBe(2);
    }
  });
});

describe('lesson editor helpers', () => {
  it('adds an empty block to both languages at once', () => {
    const dbPromise = createTestDb();
    return dbPromise.then(async (db) => {
      const editable = await getEditableLesson(SLUG, db);
      const beforeEn = editable.content.en.blocks.length;
      const beforeAr = editable.content.ar.blocks.length;
      const next = appendBlockInBothLanguages(editable.content, 'warning');
      expect(next.en.blocks).toHaveLength(beforeEn + 1);
      expect(next.ar.blocks).toHaveLength(beforeAr + 1);
      expect(next.en.blocks[next.en.blocks.length - 1]).toEqual({
        type: 'warning',
        body: '',
      });
      expect(next.ar.blocks[next.ar.blocks.length - 1]).toEqual({
        type: 'warning',
        body: '',
      });
    });
  });

  it('compares blocks and marks added, removed and changed blocks', () => {
    const base: LessonContent = {
      minutes: 10,
      recap: '',
      objectiveBlocks: [],
      intro: 'Intro',
      blocks: [
        { type: 'text', heading: 'Keep', body: 'Same text.' },
        { type: 'text', heading: 'Change me', body: 'Old text.' },
        { type: 'warning', body: 'Removed warning.' },
      ],
      keyPoints: ['Point'],
      exercise: { title: 'Exercise', steps: ['Step'], doneWhen: 'Done', safety: [] },
      quiz: [],
    };
    const next = clone(base);
    next.blocks = [
      base.blocks[0]!,
      { type: 'text', heading: 'Change me', body: 'New text.' },
      { type: 'image', heading: 'Added picture', picture: { brief: 'Brief', alt: 'Alt' }, caption: '' },
    ];
    const diff = diffLessonContents(base, next);
    expect(diff.added).toHaveLength(1);
    expect(diff.removed).toHaveLength(1);
    expect(diff.changed).toHaveLength(1);
    expect(diff.changed[0]?.changes[0]).toMatchObject({
      before: 'Old text.',
      after: 'New text.',
    });
    expect(diff.same).toBe(false);
  });
});
