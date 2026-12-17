import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { LessonBody } from '@/modules/academy/components/LessonBody';
import {
  collectLessonUploadIds,
  isLessonMediaUpload,
} from '@/modules/academy/media';
import type { LessonContent, LessonContentPublic } from '@/modules/academy/types';
import {
  canReadUpload,
  createUpload,
  deleteUpload,
  getUpload,
  getUploadRecordForAccess,
} from '@/modules/uploads/service';
import { LocalStorage } from '@/server/storage';
import { createSmallJpeg } from '../../fixtures/uploads';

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

const testMessages: Record<string, string> = {
  pictureWanted: 'Picture wanted',
  pictureCreditAi: 'AI illustration',
  pictureCreditPhoto: 'Photo',
  pictureCreditDrawing: 'Drawing',
  pictureOpen: 'Open larger picture',
  pictureDialogLabel: 'Picture preview',
  pictureClose: 'Close',
  videoUnavailable: 'Video clip ({caption})',
  keyPointsHeading: 'Key points',
  exerciseHeading: 'Practical exercise',
  exerciseSafetyHeading: 'Safety first',
  exerciseStepsHeading: 'Steps',
  exerciseDoneWhenHeading: 'Done when',
  warningHeading: 'Safety note',
  compareHeading: 'Good practice vs avoid',
  compareGood: 'Do this',
  compareBad: 'Avoid this',
  termsHeading: 'Key terms',
  diagramItemsLabel: 'Diagram items',
  diagramRight: 'Right way',
  diagramWrong: 'Wrong way',
  diagramReason: 'Why:',
};

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string, values?: Record<string, string | number>) => {
    let text = testMessages[key] ?? key;
    if (values) {
      for (const [name, value] of Object.entries(values)) {
        text = text.replace(`{${name}}`, String(value));
      }
    }
    return text;
  },
}));

vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ refresh: () => undefined }),
  Link: function MockLink() {
    return null;
  },
}));

const sampleBrief = 'Close view of a hand turning a small valve beside a pipe.';
const sampleAlt = 'Hand turning a small valve.';

function picture(extra: Record<string, unknown> = {}) {
  return {
    brief: sampleBrief,
    alt: sampleAlt,
    ...extra,
  };
}

function sampleContent(
  blocks: LessonContent['blocks'],
): LessonContent {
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
    name: `Media user ${suffix}`,
    email: `media-${suffix}-${id.slice(0, 8)}@example.com`,
  });
  return id;
}

async function insertLessonContent(
  db: Db,
  content: LessonContent | Record<string, unknown>,
  status: 'draft' | 'published' | 'rejected' = 'published',
): Promise<string> {
  const suffix = crypto.randomUUID();
  const categorySlug = `media-cat-${suffix}`;
  await db.insert(schema.categories).values({
    slug: categorySlug,
    icon: 'wrench',
    name: { en: 'Media test', ar: 'اختبار' },
    description: { en: 'Media test category', ar: 'فئة اختبار' },
  });
  const courseId = crypto.randomUUID();
  await db.insert(schema.courses).values({
    id: courseId,
    categorySlug,
    level: 1,
    slug: `media-course-${suffix}`,
    title: { en: 'Media course', ar: 'دورة' },
    summary: { en: 'Media course summary', ar: 'ملخص' },
    sort: 1,
  });
  const lessonId = crypto.randomUUID();
  await db.insert(schema.lessons).values({
    id: lessonId,
    courseId,
    slug: `media-lesson-${suffix}`,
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

describe('lesson media upload collection and access', () => {
  let db: Db;
  let storageDir: string;
  let storage: LocalStorage;

  beforeEach(async () => {
    db = await createTestDb();
    dbRef.current = db;
    storageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-lesson-media-'));
    storage = new LocalStorage(storageDir);
  });

  afterEach(async () => {
    dbRef.current = null;
    await fs.rm(storageDir, { recursive: true, force: true });
  });

  it('collects unique upload ids from image blocks, step pictures and video blocks in order', () => {
    const content = sampleContent([
      {
        type: 'image',
        heading: 'Image block',
        picture: picture({ uploadId: 'image-1', credit: 'photo' }),
        caption: 'Caption',
      },
      {
        type: 'steps',
        heading: 'Steps',
        items: ['First', 'Second'],
        pictures: [
          { step: 0, picture: picture({ uploadId: 'step-1' }) },
          { step: 1, picture: picture({ uploadId: 'image-1' }) },
        ],
      },
      {
        type: 'order',
        heading: 'Order',
        items: ['First'],
        pictures: [
          { step: 0, picture: picture() },
          { step: 0, picture: picture({ uploadId: 'step-2' }) },
        ],
      },
      { type: 'video', uploadId: 'video-1', caption: 'Video' },
    ]);

    expect(collectLessonUploadIds(content)).toEqual([
      'image-1',
      'step-1',
      'step-2',
      'video-1',
    ]);
    expect(collectLessonUploadIds(sampleContent([]))).toEqual([]);
  });

  it('finds uploads only in published lesson content and in media places', async () => {
    await insertLessonContent(
      db,
      sampleContent([
        {
          type: 'image',
          heading: 'Published image',
          picture: picture({ uploadId: 'pub-image', credit: 'photo' }),
          caption: '',
        },
        {
          type: 'steps',
          heading: 'Published step',
          items: ['One'],
          pictures: [{ step: 0, picture: picture({ uploadId: 'pub-step' }) }],
        },
        { type: 'video', uploadId: 'pub-video', caption: 'Video' },
      ]),
      'published',
    );
    await insertLessonContent(
      db,
      sampleContent([
        {
          type: 'image',
          heading: 'Draft image',
          picture: picture({ uploadId: 'draft-image', credit: 'photo' }),
          caption: '',
        },
        { type: 'video', uploadId: 'draft-video', caption: 'Video' },
      ]),
      'draft',
    );
    await insertLessonContent(
      db,
      sampleContent([{ type: 'video', uploadId: 'rejected-video', caption: 'Video' }]),
      'rejected',
    );
    await insertLessonContent(
      db,
      sampleContent([
        {
          type: 'text',
          heading: 'Mentions an id only in text',
          body: 'A random text value pub-video copied into prose.',
        },
      ]),
      'published',
    );

    expect(await isLessonMediaUpload(db, 'pub-image')).toBe(true);
    expect(await isLessonMediaUpload(db, 'pub-step')).toBe(true);
    expect(await isLessonMediaUpload(db, 'pub-video')).toBe(true);
    expect(await isLessonMediaUpload(db, 'draft-image')).toBe(false);
    expect(await isLessonMediaUpload(db, 'draft-video')).toBe(false);
    expect(await isLessonMediaUpload(db, 'rejected-video')).toBe(false);
    expect(await isLessonMediaUpload(db, 'not-an-upload')).toBe(false);
    expect(await isLessonMediaUpload(db, '')).toBe(false);
  });

  it('lets another signed-in user read a published lesson upload but not a draft one, and never lets them delete it', async () => {
    const ownerId = await makeUser(db, 'owner');
    const readerId = await makeUser(db, 'reader');
    const upload = await createUpload(
      {
        userId: ownerId,
        data: await createSmallJpeg(),
        originalName: 'lesson-picture.jpg',
      },
      { db, storage },
    );
    const imageBlock: LessonContent['blocks'][number] = {
      type: 'image',
      heading: 'Picture',
      picture: picture({ uploadId: upload.id, credit: 'photo' }),
      caption: '',
    };
    const contentId = await insertLessonContent(
      db,
      sampleContent([imageBlock]),
      'draft',
    );

    expect(await canReadUpload({ id: readerId, role: 'user' }, upload)).toBe(false);
    await expect(
      getUploadRecordForAccess({ id: readerId, role: 'user' }, upload.id, {
        db,
        storage,
      }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    await db
      .update(schema.lessonContents)
      .set({ status: 'published' })
      .where(eq(schema.lessonContents.id, contentId));

    expect(await canReadUpload({ id: readerId, role: 'user' }, upload)).toBe(true);
    const record = await getUploadRecordForAccess(
      { id: readerId, role: 'user' },
      upload.id,
      { db, storage },
    );
    expect(record.id).toBe(upload.id);

    await expect(
      deleteUpload(readerId, upload.id, { db, storage }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    expect((await getUpload(ownerId, upload.id, { db })).id).toBe(upload.id);
    expect(await isLessonMediaUpload(db, upload.id)).toBe(true);
  });

  it('renders step pictures, admin placeholders and video elements', () => {
    const content: LessonContentPublic = sampleContent([
      {
        type: 'steps',
        heading: 'Steps with pictures',
        items: ['First step', 'Second step'],
        pictures: [
          {
            step: 0,
            picture: picture({
              uploadId: 'picture-1',
              credit: 'ai_illustration',
            }),
          },
          { step: 1, picture: picture() },
        ],
      },
      {
        type: 'image',
        heading: 'Hidden image block',
        picture: picture(),
        caption: 'Hidden caption',
      },
      {
        type: 'image',
        heading: 'Visible image block',
        picture: picture({ uploadId: 'picture-2', credit: 'drawing' }),
        caption: 'Visible caption',
      },
      { type: 'video', uploadId: 'video-1', caption: 'Playing video caption' },
    ]);

    const learnerHtml = renderToStaticMarkup(
      createElement(LessonBody, { content }),
    );
    expect(learnerHtml).toContain(
      'src="/api/uploads/picture-1/thumb"',
    );
    expect(learnerHtml).toContain('alt="Hand turning a small valve."');
    expect(learnerHtml).toContain('loading="lazy"');
    expect(learnerHtml).toContain('AI illustration');
    expect(learnerHtml).toContain('Drawing');
    expect(learnerHtml).toContain('Visible caption');

    expect(learnerHtml).not.toContain('lesson-picture-wanted');
    expect(learnerHtml).not.toContain('Picture wanted');
    expect(learnerHtml).not.toContain(sampleBrief);
    expect(learnerHtml).not.toContain('Hidden image block');
    expect(learnerHtml).not.toContain('Hidden caption');

    expect(learnerHtml).toContain('<video');
    expect(learnerHtml).toMatch(/<video[^>]*\bcontrols\b/);
    expect(learnerHtml).toContain('preload="metadata"');
    expect(learnerHtml).toContain('poster="/api/uploads/video-1/thumb"');
    expect(learnerHtml).toContain('src="/api/uploads/video-1"');
    expect(learnerHtml).toContain('Playing video caption');

    const adminHtml = renderToStaticMarkup(
      createElement(LessonBody, { content, isAdmin: true }),
    );
    expect(adminHtml).toContain('data-testid="lesson-picture-wanted"');
    expect(adminHtml).toContain('Picture wanted');
    expect(adminHtml).toContain(sampleBrief);
    expect(adminHtml).toContain('Hidden image block');
  });
});
