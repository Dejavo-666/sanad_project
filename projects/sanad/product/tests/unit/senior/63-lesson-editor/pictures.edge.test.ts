import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import type { LessonContent } from '@/modules/academy/types';
import {
  attachLessonPicture,
  getEditableLesson,
  listMissingPictures,
  saveLessonDraft,
} from '@/modules/lesson-editor/service';

const SLUG = 'auto-main-car-parts';

async function seedAdmin(db: Db): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({
    id,
    name: 'Pictures admin',
    email: `pictures-admin-${id.slice(0, 8)}@example.com`,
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

async function insertImageUpload(db: Db, userId: string): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.uploads).values({
    id,
    userId,
    kind: 'image',
    mime: 'image/jpeg',
    size: 100,
    storageKey: `${userId}/${id}/file.jpg`,
    thumbKey: null,
    originalName: 'picture.jpg',
    sha256: `sha-${id}`,
  });
  return id;
}

describe('senior Pictures wanted listing', () => {
  it('lists both image-block and step-picture slots and keeps added plus missing equal to total', async () => {
    const db = await createTestDb();
    const result = await listMissingPictures({ db, locale: 'en' });

    expect(result.totalPictures).toBeGreaterThan(0);
    expect(result.addedPictures).toBe(0);
    expect(result.missingPictures).toBe(result.totalPictures);
    expect(result.addedPictures + result.missingPictures).toBe(result.totalPictures);
    expect(result.items.every((item) => item.slot.length > 0)).toBe(true);
    expect(new Set(result.items.map((item) => item.kind))).toEqual(
      new Set(['image', 'step']),
    );
  });

  it('defaults to 50 items per page and clamps a page beyond the last one', async () => {
    const db = await createTestDb();
    const first = await listMissingPictures({ db, locale: 'en' });
    expect(first.pageSize).toBe(50);
    expect(first.items.length).toBeLessThanOrEqual(50);
    expect(first.totalPages).toBe(Math.max(1, Math.ceil(first.missingPictures / 50)));

    const explicit = await listMissingPictures({ db, locale: 'en', page: 2, pageSize: 2 });
    expect(explicit.pageSize).toBe(2);
    expect(explicit.page).toBe(2);
    expect(explicit.items.length).toBeLessThanOrEqual(2);
    if (explicit.items.length > 0) {
      expect(explicit.items[0]?.slot).toBeTruthy();
    }

    const far = await listMissingPictures({
      db,
      locale: 'en',
      page: 99999,
      pageSize: 2,
    });
    expect(far.page).toBe(far.totalPages);
    expect(far.items.length).toBeGreaterThan(0);
  });

  it('filters by field and keeps grouping aligned with the returned items', async () => {
    const db = await createTestDb();
    const filtered = await listMissingPictures({
      db,
      locale: 'en',
      field: 'automotive',
      // Task 65 adds at least two picture slots to every automotive lesson,
      // so the filtered set is larger than the default page size of 50.
      pageSize: 200,
    });

    expect(filtered.items.length).toBeGreaterThan(0);
    expect(filtered.items.every((item) => item.field.slug === 'automotive')).toBe(true);
    expect(filtered.filteredMissingPictures).toBe(filtered.items.length);
    expect(filtered.field).toBe('automotive');

    const flattened = filtered.groups.flatMap((fieldGroup) =>
      fieldGroup.courses.flatMap((courseGroup) =>
        courseGroup.lessons.flatMap((lessonGroup) =>
          lessonGroup.items.map((item) => `${fieldGroup.field.slug}|${courseGroup.course.id}|${lessonGroup.lesson.id}|${item.slot}`),
        ),
      ),
    );
    expect(flattened).toHaveLength(filtered.items.length);
    expect(new Set(flattened)).toEqual(
      new Set(
        filtered.items.map(
          (item) => `${item.field.slug}|${item.course.id}|${item.lesson.id}|${item.slot}`,
        ),
      ),
    );
  });

  it('shows the Arabic brief and alt text when Arabic is requested', async () => {
    const db = await createTestDb();
    const result = await listMissingPictures({ db, locale: 'ar', field: 'automotive', pageSize: 200 });
    const item = result.find((entry) => entry.lesson.slug === SLUG);
    expect(item).toBeDefined();
    if (!item) return;
    expect(item.briefs.ar.length).toBeGreaterThan(0);
    expect(item.altTexts.ar.length).toBeGreaterThan(0);
    expect(item.brief).toBe(item.briefs.ar);
    expect(item.alt).toBe(item.altTexts.ar);
  });

  it('ignores picture slots added only in a draft', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const before = await listMissingPictures({ db, locale: 'en' });
    const editable = await getEditableLesson(SLUG, db);
    const input = {
      title: clone(editable.title),
      objectives: clone(editable.objectives),
      content: clone(editable.content),
      note: '',
    };
    for (const locale of ['en', 'ar'] as const) {
      input.content[locale].blocks.push({
        type: 'image',
        heading: locale === 'en' ? 'Draft picture' : 'صورة مسودة',
        picture: {
          brief: 'A clear view of a dry hand pointing at a cooling system part.',
          alt: 'Hand pointing at a cooling part.',
        },
        caption: '',
      });
    }
    await saveLessonDraft(SLUG, input, adminId, db);

    const after = await listMissingPictures({ db, locale: 'en' });
    expect(after.totalPictures).toBe(before.totalPictures);
    expect(after.missingPictures).toBe(before.missingPictures);
    expect(
      after.some(
        (item) =>
          item.lesson.slug === SLUG && item.slot === `image:${input.content.en.blocks.length - 1}`,
      ),
    ).toBe(false);
  });

  it('removes a filled slot from the list and increments the added count', async () => {
    const db = await createTestDb();
    const adminId = await seedAdmin(db);
    const before = await listMissingPictures({ db, locale: 'en', field: 'automotive', pageSize: 200 });
    const item = before.find((entry) => entry.lesson.slug === SLUG);
    expect(item).toBeDefined();
    if (!item) return;
    const uploadId = await insertImageUpload(db, adminId);

    await attachLessonPicture(SLUG, item.slot, uploadId, 'photo', adminId, db);
    const after = await listMissingPictures({ db, locale: 'en', field: 'automotive', pageSize: 200 });

    expect(after.totalPictures).toBe(before.totalPictures);
    expect(after.addedPictures).toBe(before.addedPictures + 1);
    expect(after.missingPictures).toBe(before.missingPictures - 1);
    expect(
      after.some(
        (entry) =>
          entry.lesson.slug === SLUG && entry.slot === item.slot,
      ),
    ).toBe(false);
  });
});
