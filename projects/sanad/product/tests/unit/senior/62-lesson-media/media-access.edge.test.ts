import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  collectLessonUploadIds,
  isLessonMediaUpload,
} from '@/modules/academy/media';
import type { LessonContent } from '@/modules/academy/types';
import {
  canReadUpload,
  createUpload,
  deleteUpload,
  getUpload,
  getUploadRecordForAccess,
} from '@/modules/uploads/service';
import { LocalStorage } from '@/server/storage';
import { createSmallJpeg } from '../../../fixtures/uploads';

const dbRef = vi.hoisted(() => ({ current: null as unknown }));

vi.mock('@/db/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/db/client')>();
  return {
    ...actual,
    getDb: async () => {
      if (!dbRef.current) throw new Error('Test database is not ready.');
      return dbRef.current;
    },
  };
});

const sampleBrief = 'Close view of a hand turning a small valve beside a pipe.';
const sampleAlt = 'Hand turning a small valve.';

function picture(extra: Record<string, unknown> = {}) {
  return {
    brief: sampleBrief,
    alt: sampleAlt,
    ...extra,
  };
}

function sampleContent(blocks: LessonContent['blocks']): LessonContent {
  return {
    minutes: 10,
    recap: '',
    objectiveBlocks: [],
    intro: 'Intro',
    blocks,
    keyPoints: ['Remember this.'],
    exercise: {
      title: 'Exercise',
      steps: ['Do the exercise.'],
      doneWhen: 'The exercise is complete.',
      safety: [],
    },
    quiz: [],
  };
}

async function makeUser(db: Db, suffix: string): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({
    id,
    name: `Media edge user ${suffix}`,
    email: `media-edge-${suffix}-${id.slice(0, 8)}@example.com`,
  });
  return id;
}

async function insertLessonContent(
  db: Db,
  content: LessonContent | Record<string, unknown>,
  status: 'draft' | 'published' | 'rejected' = 'published',
): Promise<string> {
  const suffix = crypto.randomUUID();
  const categorySlug = `media-edge-cat-${suffix}`;
  await db.insert(schema.categories).values({
    slug: categorySlug,
    icon: 'wrench',
    name: { en: 'Media edge test', ar: 'اختبار' },
    description: { en: 'Media edge test category', ar: 'فئة اختبار' },
  });
  const courseId = crypto.randomUUID();
  await db.insert(schema.courses).values({
    id: courseId,
    categorySlug,
    level: 1,
    slug: `media-edge-course-${suffix}`,
    title: { en: 'Media course', ar: 'دورة' },
    summary: { en: 'Media course summary', ar: 'ملخص' },
    sort: 1,
  });
  const lessonId = crypto.randomUUID();
  await db.insert(schema.lessons).values({
    id: lessonId,
    courseId,
    slug: `media-edge-lesson-${suffix}`,
    sort: 1,
    title: { en: 'Media lesson', ar: 'درس' },
    objectives: [],
    requires: [],
    minutes: 10,
  });
  const contentId = crypto.randomUUID();
  await db.insert(schema.lessonContents).values({
    id: contentId,
    lessonId,
    locale: 'en',
    version: 1,
    content: { ...content } as Record<string, unknown>,
    trust: 'general_ai',
    status,
  });
  return contentId;
}

describe('senior lesson media collection and access', () => {
  let db: Db;
  let storageDir: string;
  let storage: LocalStorage;

  beforeEach(async () => {
    db = await createTestDb();
    dbRef.current = db;
    storageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-senior62-media-'));
    storage = new LocalStorage(storageDir);
  });

  afterEach(async () => {
    dbRef.current = null;
    await fs.rm(storageDir, { recursive: true, force: true });
  });

  it('collects unique upload ids in reading order from image, steps, order and video blocks', () => {
    const content = sampleContent([
      {
        type: 'image',
        heading: 'Image block',
        picture: picture({ uploadId: 'image-one', credit: 'photo' }),
        caption: '',
      },
      {
        type: 'steps',
        heading: 'Steps',
        items: ['First step'],
        pictures: [
          { step: 0, picture: picture({ uploadId: 'steps-picture' }) },
        ],
      },
      {
        type: 'order',
        heading: 'Order',
        items: ['First item'],
        pictures: [
          { step: 0, picture: picture({ uploadId: 'image-one' }) },
          { step: 0, picture: picture({ uploadId: 'order-picture' }) },
        ],
      },
      { type: 'video', uploadId: 'video-one', caption: 'Video' },
    ]);

    expect(collectLessonUploadIds(content)).toEqual([
      'image-one',
      'steps-picture',
      'order-picture',
      'video-one',
    ]);
  });

  it('ignores blocks without uploads, blank upload ids and malformed content', () => {
    const content = sampleContent([
      { type: 'text', heading: 'Text', body: 'No uploads here.' },
      {
        type: 'image',
        heading: 'Empty picture',
        picture: picture(),
        caption: '',
      },
      {
        type: 'steps',
        heading: 'Blank upload',
        items: ['First step'],
        pictures: [
          { step: 0, picture: picture({ uploadId: '   ' }) },
        ],
      },
      { type: 'video', uploadId: '', caption: 'Empty video' },
    ]);

    expect(collectLessonUploadIds(content)).toEqual([]);
    expect(collectLessonUploadIds(sampleContent([]))).toEqual([]);
    expect(
      collectLessonUploadIds(
        { blocks: null } as unknown as LessonContent,
      ),
    ).toEqual([]);
  });

  it('finds uploads in published order-block step pictures but not in draft or rejected rows', async () => {
    await insertLessonContent(
      db,
      sampleContent([
        {
          type: 'order',
          heading: 'Published order',
          items: ['First item', 'Second item'],
          pictures: [
            {
              step: 1,
              picture: picture({ uploadId: 'published-order-picture' }),
            },
          ],
        },
      ]),
      'published',
    );
    await insertLessonContent(
      db,
      sampleContent([
        {
          type: 'order',
          heading: 'Draft order',
          items: ['First item'],
          pictures: [
            { step: 0, picture: picture({ uploadId: 'draft-order-picture' }) },
          ],
        },
      ]),
      'draft',
    );
    await insertLessonContent(
      db,
      sampleContent([
        {
          type: 'order',
          heading: 'Rejected order',
          items: ['First item'],
          pictures: [
            {
              step: 0,
              picture: picture({ uploadId: 'rejected-order-picture' }),
            },
          ],
        },
      ]),
      'rejected',
    );

    expect(await isLessonMediaUpload(db, 'published-order-picture')).toBe(true);
    expect(await isLessonMediaUpload(db, 'draft-order-picture')).toBe(false);
    expect(await isLessonMediaUpload(db, 'rejected-order-picture')).toBe(false);
    expect(await isLessonMediaUpload(db, 'order-picture-unknown')).toBe(false);
  });

  it('does not match an upload id that appears only in prose, alt text or a picture brief', async () => {
    const proseId = 'prose-only-id';
    await insertLessonContent(
      db,
      sampleContent([
        { type: 'text', heading: 'Prose', body: `See ${proseId} in the text.` },
        {
          type: 'image',
          heading: 'No upload',
          picture: picture({
            brief: `A close view of a valve beside a pipe mentioning ${proseId} clearly.`,
            alt: `Valve beside a pipe with ${proseId}.`,
          }),
          caption: `Caption mentioning ${proseId}`,
        },
        {
          type: 'steps',
          heading: 'No step upload',
          items: ['First step'],
          pictures: [
            {
              step: 0,
              picture: picture({
                brief: `Close view of a pipe with ${proseId} written beside it.`,
                alt: `Pipe beside ${proseId}.`,
              }),
            },
          ],
        },
      ]),
      'published',
    );

    expect(await isLessonMediaUpload(db, proseId)).toBe(false);
  });

  it('does not treat an upload id in a non-media block shape as lesson media', async () => {
    await insertLessonContent(
      db,
      {
        ...sampleContent([]),
        blocks: [
          {
            type: 'text',
            heading: 'Text with extra fields',
            body: 'No real media here.',
            uploadId: 'flat-upload-id',
            picture: { uploadId: 'text-picture-upload-id' },
          },
          {
            type: 'image',
            heading: 'Wrong image shape',
            uploadId: 'image-flat-upload-id',
            picture: picture(),
            caption: '',
          },
          {
            type: 'video',
            heading: 'Wrong video shape',
            picture: { uploadId: 'video-picture-upload-id' },
            caption: 'No upload id',
          },
        ],
      },
      'published',
    );

    expect(await isLessonMediaUpload(db, 'flat-upload-id')).toBe(false);
    expect(await isLessonMediaUpload(db, 'text-picture-upload-id')).toBe(false);
    expect(await isLessonMediaUpload(db, 'image-flat-upload-id')).toBe(false);
    expect(await isLessonMediaUpload(db, 'video-picture-upload-id')).toBe(false);
  });

  it('lets another signed-in user read a published order step upload but not a draft one, and never lets them delete it', async () => {
    const ownerId = await makeUser(db, 'owner');
    const readerId = await makeUser(db, 'reader');
    const upload = await createUpload(
      {
        userId: ownerId,
        data: await createSmallJpeg(),
        originalName: 'lesson-order-picture.jpg',
      },
      { db, storage },
    );
    const contentId = await insertLessonContent(
      db,
      sampleContent([
        {
          type: 'order',
          heading: 'Order with picture',
          items: ['First item'],
          pictures: [
            { step: 0, picture: picture({ uploadId: upload.id, credit: 'photo' }) },
          ],
        },
      ]),
      'draft',
    );

    const reader = { id: readerId, role: 'user' as const };
    expect(await canReadUpload(reader, upload)).toBe(false);
    await expect(
      getUploadRecordForAccess(reader, upload.id, { db, storage }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    await db
      .update(schema.lessonContents)
      .set({ status: 'published' })
      .where(eq(schema.lessonContents.id, contentId));

    expect(await canReadUpload(reader, upload)).toBe(true);
    const record = await getUploadRecordForAccess(reader, upload.id, {
      db,
      storage,
    });
    expect(record.id).toBe(upload.id);
    expect(record.thumbKey).toBeTruthy();

    await expect(deleteUpload(readerId, upload.id, { db, storage })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });
    await expect(getUpload(readerId, upload.id, { db })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });
    expect((await getUpload(ownerId, upload.id, { db })).id).toBe(upload.id);
  });

  it('allows signed-in users of any role to read published lesson media but denies an empty user id', async () => {
    const ownerId = await makeUser(db, 'publisher');
    const reviewerId = await makeUser(db, 'reviewer');
    const upload = await createUpload(
      {
        userId: ownerId,
        data: await createSmallJpeg(),
        originalName: 'lesson-video-poster.jpg',
      },
      { db, storage },
    );
    await insertLessonContent(
      db,
      sampleContent([
        { type: 'video', uploadId: upload.id, caption: 'Lesson clip' },
      ]),
      'published',
    );

    expect(await canReadUpload({ id: reviewerId, role: 'reviewer' }, upload)).toBe(true);
    expect(await canReadUpload({ id: '', role: 'user' }, upload)).toBe(false);
  });

  it('stops granting read access after a published lesson row goes back to draft', async () => {
    const ownerId = await makeUser(db, 'status-owner');
    const readerId = await makeUser(db, 'status-reader');
    const upload = await createUpload(
      {
        userId: ownerId,
        data: await createSmallJpeg(),
        originalName: 'lesson-status.jpg',
      },
      { db, storage },
    );
    const contentId = await insertLessonContent(
      db,
      sampleContent([
        {
          type: 'image',
          heading: 'Image',
          picture: picture({ uploadId: upload.id, credit: 'drawing' }),
          caption: '',
        },
      ]),
      'published',
    );

    expect(await canReadUpload({ id: readerId, role: 'user' }, upload)).toBe(true);
    await db
      .update(schema.lessonContents)
      .set({ status: 'draft' })
      .where(eq(schema.lessonContents.id, contentId));
    expect(await canReadUpload({ id: readerId, role: 'user' }, upload)).toBe(false);
  });

  it('does not treat a non-step block with a pictures array as lesson media', async () => {
    await insertLessonContent(
      db,
      {
        ...sampleContent([]),
        blocks: [
          {
            type: 'text',
            heading: 'Text block with an extra pictures field',
            body: 'This is not a steps or order block.',
            pictures: [
              {
                step: 0,
                picture: picture({ uploadId: 'non-step-pictures-upload' }),
              },
            ],
          },
        ],
      },
      'published',
    );

    expect(await isLessonMediaUpload(db, 'non-step-pictures-upload')).toBe(false);
  });

  it('does not treat a pictures array on warning, terms or diagram blocks as lesson media', async () => {
    await insertLessonContent(
      db,
      {
        ...sampleContent([]),
        blocks: [
          {
            type: 'warning',
            body: 'A warning block with an extra pictures field.',
            pictures: [
              {
                step: 0,
                picture: picture({ uploadId: 'warning-pictures-upload' }),
              },
            ],
          },
          {
            type: 'terms',
            items: [{ term: 'Valve', original: 'Valve', meaning: 'A control device.' }],
            pictures: [
              {
                step: 0,
                picture: picture({ uploadId: 'terms-pictures-upload' }),
              },
            ],
          },
          {
            type: 'diagram',
            heading: 'Diagram with an extra pictures field',
            spec: { type: 'sequence', boxes: [] },
            pictures: [
              {
                step: 0,
                picture: picture({ uploadId: 'diagram-pictures-upload' }),
              },
            ],
          },
        ],
      },
      'published',
    );

    expect(await isLessonMediaUpload(db, 'warning-pictures-upload')).toBe(false);
    expect(await isLessonMediaUpload(db, 'terms-pictures-upload')).toBe(false);
    expect(await isLessonMediaUpload(db, 'diagram-pictures-upload')).toBe(false);
  });

  it('matches an image block upload but ignores an extra pictures array on that block', async () => {
    await insertLessonContent(
      db,
      {
        ...sampleContent([]),
        blocks: [
          {
            type: 'image',
            heading: 'Image block with an extra pictures field',
            picture: picture({ uploadId: 'image-real-upload', credit: 'photo' }),
            caption: '',
            pictures: [
              {
                step: 0,
                picture: picture({ uploadId: 'image-extra-pictures-upload' }),
              },
            ],
          },
        ],
      },
      'published',
    );

    expect(await isLessonMediaUpload(db, 'image-real-upload')).toBe(true);
    expect(await isLessonMediaUpload(db, 'image-extra-pictures-upload')).toBe(false);
  });

  it('matches a video upload but ignores an extra pictures array on that block', async () => {
    await insertLessonContent(
      db,
      {
        ...sampleContent([]),
        blocks: [
          {
            type: 'video',
            uploadId: 'video-real-upload',
            caption: 'Video with an extra pictures field.',
            pictures: [
              {
                step: 0,
                picture: picture({ uploadId: 'video-extra-pictures-upload' }),
              },
            ],
          },
        ],
      },
      'published',
    );

    expect(await isLessonMediaUpload(db, 'video-real-upload')).toBe(true);
    expect(await isLessonMediaUpload(db, 'video-extra-pictures-upload')).toBe(false);
  });

  it('matches a published step picture upload id containing quotes and a backslash', async () => {
    const uploadId = 'lesson-picture\'"\\-1';
    await insertLessonContent(
      db,
      sampleContent([
        {
          type: 'steps',
          heading: 'Steps with a special upload id',
          items: ['First step'],
          pictures: [{ step: 0, picture: picture({ uploadId }) }],
        },
      ]),
      'published',
    );

    expect(await isLessonMediaUpload(db, uploadId)).toBe(true);
  });

  it('does not match an upload id placed directly on a step picture instead of its picture', async () => {
    await insertLessonContent(
      db,
      {
        ...sampleContent([]),
        blocks: [
          {
            type: 'steps',
            heading: 'Steps with a misplaced upload id',
            items: ['First step'],
            pictures: [
              {
                step: 0,
                uploadId: 'step-wrong-place-upload',
                picture: picture(),
              },
            ],
          },
        ],
      },
      'published',
    );

    expect(await isLessonMediaUpload(db, 'step-wrong-place-upload')).toBe(false);
  });

  it('collects upload ids from real media only and ignores extra pictures arrays on non-step blocks', () => {
    const content = {
      ...sampleContent([
        {
          type: 'image',
          heading: 'Image block',
          picture: picture({ uploadId: 'image-upload' }),
          caption: '',
        },
      ]),
      blocks: [
        {
          type: 'text',
          heading: 'Text block with extra pictures',
          body: 'No media here.',
          pictures: [
            {
              step: 0,
              picture: picture({ uploadId: 'text-pictures-upload' }),
            },
          ],
        },
        {
          type: 'warning',
          body: 'Warning block with extra pictures.',
          pictures: [
            {
              step: 0,
              picture: picture({ uploadId: 'warning-pictures-upload' }),
            },
          ],
        },
        {
          type: 'steps',
          heading: 'Steps block',
          items: ['First step'],
          pictures: [
            {
              step: 0,
              uploadId: 'misplaced-step-upload',
              picture: picture({ uploadId: 'real-step-upload' }),
            },
          ],
        },
        {
          type: 'image',
          heading: 'Image block',
          picture: picture({ uploadId: 'image-upload' }),
          caption: '',
        },
      ],
    } as unknown as LessonContent;

    expect(collectLessonUploadIds(content)).toEqual([
      'real-step-upload',
      'image-upload',
    ]);
  });
});
