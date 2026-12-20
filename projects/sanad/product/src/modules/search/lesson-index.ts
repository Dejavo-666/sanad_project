import 'server-only';
import { and, asc, desc, eq, isNull } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  lessonContents,
  lessons,
  lessonSearch,
  type LocalizedText,
  type LocaleCode,
} from '@/db/schema';
import { toSearchVector } from '@/db/text';
import { AppError, isAppError } from '@/lib/errors';
import {
  aiStatus,
  createAi,
  getAi,
  type Ai,
} from '@/server/ai';
import type { JobHandle } from '@/server/jobs';
import { logEvent } from '@/server/log';
import { getSearchJobDeps, type SearchJobDeps } from './job-deps';
import { SEARCH_INDEX_LESSONS_PURPOSE } from './types';

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function pickLocalized(value: unknown, locale: LocaleCode): string {
  if (typeof value === 'string') return value.trim();
  const record = asRecord(value);
  if (!record) return '';
  const other: LocaleCode = locale === 'ar' ? 'en' : 'ar';
  const first = record[locale];
  if (typeof first === 'string' && first.trim().length > 0) {
    return first.trim();
  }
  const second = record[other];
  return typeof second === 'string' ? second.trim() : '';
}

function pickObjectives(value: unknown, locale: LocaleCode): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    const text = pickLocalized(item, locale);
    if (text) out.push(text);
  }
  return out;
}

function buildIndexText(input: {
  locale: LocaleCode;
  lessonTitle: unknown;
  objectives: unknown;
  content: Record<string, unknown>;
}): string {
  const title = pickLocalized(input.lessonTitle, input.locale);
  const objectives = pickObjectives(input.objectives, input.locale);
  const keyPoints = Array.isArray(input.content.keyPoints)
    ? input.content.keyPoints
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean)
    : [];
  return [title, ...objectives, ...keyPoints]
    .filter((part) => part.length > 0)
    .join('\n');
}

function validVector(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === 768 &&
    value.every((item) => typeof item === 'number' && Number.isFinite(item))
  );
}

type LessonIndexRow = {
  lessonId: string;
  locale: LocaleCode;
  version: number;
  content: Record<string, unknown>;
  lessonTitle: LocalizedText;
  lessonObjectives: unknown;
};

export async function runLessonIndexJob(
  _payload: unknown,
  handle?: Pick<JobHandle, 'jobId' | 'userId' | 'setProgress'>,
  options: SearchJobDeps = {},
): Promise<{
  indexed: number;
  embedded: number;
  aiAvailable: boolean;
}> {
  const deps = { ...getSearchJobDeps(), ...options };
  const db: Db = deps.db ?? (await getDb());
  const now = deps.now ?? new Date();

  await handle?.setProgress(5, 'indexing');

  const publishedRows: LessonIndexRow[] = await db
    .select({
      lessonId: lessonContents.lessonId,
      locale: lessonContents.locale,
      version: lessonContents.version,
      content: lessonContents.content,
      lessonTitle: lessons.title,
      lessonObjectives: lessons.objectives,
    })
    .from(lessonContents)
    .innerJoin(lessons, eq(lessons.id, lessonContents.lessonId))
    .where(eq(lessonContents.status, 'published'))
    .orderBy(
      asc(lessonContents.lessonId),
      asc(lessonContents.locale),
      desc(lessonContents.version),
    );

  const latestByKey = new Map<string, LessonIndexRow>();
  for (const row of publishedRows) {
    const key = `${row.lessonId}:${row.locale}`;
    if (!latestByKey.has(key)) {
      latestByKey.set(key, row);
    }
  }

  const existingRows = await db
    .select({
      lessonId: lessonSearch.lessonId,
      locale: lessonSearch.locale,
      contentVersion: lessonSearch.contentVersion,
    })
    .from(lessonSearch);
  const existingVersion = new Map<string, number>(
    existingRows.map(
      (row) =>
        [`${row.lessonId}:${row.locale}`, row.contentVersion] as const,
    ),
  );

  let indexed = 0;
  for (const [key, row] of latestByKey) {
    if (existingVersion.get(key) === row.version) continue;
    const text = buildIndexText({
      locale: row.locale,
      lessonTitle: row.lessonTitle,
      objectives: row.lessonObjectives,
      content: asRecord(row.content) ?? {},
    });
    const search = toSearchVector(text);
    await db
      .insert(lessonSearch)
      .values({
        lessonId: row.lessonId,
        locale: row.locale,
        contentVersion: row.version,
        text,
        search,
        embedding: null,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [lessonSearch.lessonId, lessonSearch.locale],
        set: {
          contentVersion: row.version,
          text,
          search,
          embedding: null,
          updatedAt: now,
        },
      });
    indexed += 1;
  }

  const status = deps.aiStatusOverride ?? aiStatus();
  const explicitAi = deps.ai;
  const aiAvailable = explicitAi
    ? (deps.aiStatusOverride?.available ?? true)
    : status.available;
  if (!aiAvailable) {
    return { indexed, embedded: 0, aiAvailable: false };
  }

  const ai: Ai =
    explicitAi ??
    (deps.db ? createAi({ db }) : getAi());
  let embedded = 0;
  await handle?.setProgress(40, 'indexing');

  while (true) {
    const rows = await db
      .select({
        lessonId: lessonSearch.lessonId,
        locale: lessonSearch.locale,
        text: lessonSearch.text,
        lessonTitle: lessons.title,
      })
      .from(lessonSearch)
      .innerJoin(lessons, eq(lessons.id, lessonSearch.lessonId))
      .where(isNull(lessonSearch.embedding))
      .orderBy(asc(lessonSearch.lessonId), asc(lessonSearch.locale))
      .limit(50);
    if (rows.length === 0) break;

    const texts = rows.map((row) => row.text);
    const titles = rows.map((row) =>
      pickLocalized(
        row.lessonTitle,
        row.locale === 'ar' ? 'ar' : 'en',
      ) || null,
    ) as (string | null)[];

    let vectors: number[][];
    try {
      vectors = await ai.embed(
        {
          userId: handle?.userId ? handle.userId : null,
          purpose: SEARCH_INDEX_LESSONS_PURPOSE,
        },
        texts,
        'document',
        titles,
      );
    } catch (error) {
      logEvent('error', 'search.index_lessons_embed_failed', {
        count: rows.length,
        reason: isAppError(error)
          ? error.code
          : error instanceof Error
            ? error.name
            : 'unknown',
      });
      if (isAppError(error)) throw error;
      throw new AppError('ai_failed', 502, {
        reason: 'search_index_embed_failed',
      });
    }

    if (vectors.length !== rows.length) {
      throw new AppError('ai_failed', 502, {
        reason: 'invalid_embedding_count',
      });
    }

    for (let index = 0; index < rows.length; index += 1) {
      const vector = vectors[index];
      if (!validVector(vector)) {
        throw new AppError('ai_failed', 502, {
          reason: 'invalid_embedding_dimension',
        });
      }
      const row = rows[index]!;
      await db
        .update(lessonSearch)
        .set({ embedding: vector, updatedAt: now })
        .where(
          and(
            eq(lessonSearch.lessonId, row.lessonId),
            eq(lessonSearch.locale, row.locale),
          ),
        );
      embedded += 1;
    }
    await handle?.setProgress(90, 'indexing');
    if (rows.length < 50) break;
  }

  await handle?.setProgress(100, 'done');
  return { indexed, embedded, aiAvailable: true };
}
