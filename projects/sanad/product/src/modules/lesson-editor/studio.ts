import 'server-only';
import crypto from 'node:crypto';
import { and, asc, desc, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  auditLog,
  courses,
  lessonContents,
  lessons,
  type LocalizedText,
  type TrustLevel,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { lessonContentSchema, type LessonContent } from '@/modules/academy/types';

export type StudioLessonPublishOptions = { db?: Db };

export type CreateLessonForStudioInput = {
  courseId?: string;
  moduleSlug?: string;
  categorySlug?: string;
  level?: number;
  slug?: string;
  title: LocalizedText;
  objectives: LocalizedText[];
  content: { en: LessonContent; ar: LessonContent };
  actorId?: string | null;
  note?: string | null;
  trust?: TrustLevel;
};

export type CreateLessonForStudioResult = {
  slug: string;
  lessonId: string;
  version: number;
  versions: { en: number; ar: number };
  source: 'admin';
  trust: { en: TrustLevel; ar: TrustLevel };
  note: string | null;
  content: { en: LessonContent; ar: LessonContent };
  title: LocalizedText;
  objectives: LocalizedText[];
};

function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function normalizeOptions(
  value?: StudioLessonPublishOptions | Db | null,
): StudioLessonPublishOptions {
  if (!value) return {};
  if (
    'insert' in value &&
    typeof (value as { insert?: unknown }).insert === 'function'
  ) {
    return { db: value as Db };
  }
  return value as StudioLessonPublishOptions;
}

export async function createLessonForStudio(
  input: CreateLessonForStudioInput,
  optionsInput?: StudioLessonPublishOptions | Db | null,
): Promise<CreateLessonForStudioResult> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const content = {
    en: lessonContentSchema.parse(input.content.en),
    ar: lessonContentSchema.parse(input.content.ar),
  };
  const now = new Date();
  const slugBase = slugify(input.title.en) || slugify(input.title.ar) || 'lesson';
  const slug = input.slug?.trim() || `studio-${slugBase}-${crypto.randomBytes(3).toString('hex')}`;
  if (
    !slug.startsWith('studio-') ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
  ) {
    throw new AppError('bad_request', 400, { detail: 'invalid_slug' });
  }
  const trust: TrustLevel = input.trust ?? 'general_ai';

  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    let courseRow: { id: string; slug: string } | undefined;
    if (input.courseId) {
      [courseRow] = await txDb
        .select({ id: courses.id, slug: courses.slug })
        .from(courses)
        .where(eq(courses.id, input.courseId))
        .limit(1);
    } else if (input.moduleSlug) {
      [courseRow] = await txDb
        .select({ id: courses.id, slug: courses.slug })
        .from(courses)
        .where(eq(courses.slug, input.moduleSlug))
        .limit(1);
    } else if (input.categorySlug && input.level) {
      [courseRow] = await txDb
        .select({ id: courses.id, slug: courses.slug })
        .from(courses)
        .where(
          and(
            eq(courses.categorySlug, input.categorySlug),
            eq(courses.level, input.level),
          ),
        )
        .orderBy(asc(courses.sort), asc(courses.slug))
        .limit(1);
    }
    if (!courseRow) {
      throw new AppError('bad_request', 400, { detail: 'module_required' });
    }

    const [existingSlug] = await txDb
      .select({ id: lessons.id })
      .from(lessons)
      .where(eq(lessons.slug, slug))
      .limit(1);
    if (existingSlug) {
      throw new AppError('conflict', 409, { detail: 'slug_taken' });
    }
    const [maxSortRow] = await txDb
      .select({ sort: lessons.sort })
      .from(lessons)
      .where(eq(lessons.courseId, courseRow.id))
      .orderBy(desc(lessons.sort))
      .limit(1);
    const nextSort = (maxSortRow?.sort ?? 0) + 1;
    const lessonId = crypto.randomUUID();
    await txDb.insert(lessons).values({
      id: lessonId,
      courseId: courseRow.id,
      slug,
      sort: nextSort,
      title: input.title,
      objectives: input.objectives,
      requires: [],
      minutes: content.en.minutes,
      createdAt: now,
      updatedAt: now,
    });

    for (const locale of ['en', 'ar'] as const) {
      await txDb.insert(lessonContents).values({
        id: crypto.randomUUID(),
        lessonId,
        locale,
        version: 1,
        content: content[locale] as unknown as Record<string, unknown>,
        trust,
        status: 'published',
        source: 'admin',
        editedBy: input.actorId ?? null,
        note: input.note ?? null,
        reviewedBy: trust === 'expert' ? (input.actorId ?? null) : null,
        createdAt: now,
        updatedAt: now,
      });
    }

    await txDb.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: input.actorId ?? null,
      action: 'lesson.publish',
      target: slug,
      data: {
        source: 'studio',
        version: 1,
        lessonId,
        ...(input.note ? { note: input.note } : {}),
      },
      createdAt: now,
    });

    return {
      slug,
      lessonId,
      version: 1,
      versions: { en: 1, ar: 1 },
      source: 'admin',
      trust: { en: trust, ar: trust },
      note: input.note ?? null,
      content,
      title: input.title,
      objectives: input.objectives,
    };
  });
}
