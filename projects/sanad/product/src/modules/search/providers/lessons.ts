import 'server-only';
import {
  and,
  asc,
  cosineDistance,
  desc,
  eq,
  inArray,
  isNotNull,
  lte,
  sql,
} from 'drizzle-orm';
import {
  courses,
  lessonContents,
  lessons,
  lessonSearch,
  moderationCases,
} from '@/db/schema';
import type { LocaleCode, LocalizedText, TrustLevel } from '@/db/schema';
import { normalizeSearch } from '@/lib/search-normalize';
import {
  buildSnippet,
  finalizeProviderHits,
  MAX_MEANING_DISTANCE,
  normalizedText,
  resolveCaller,
  resolveDefaultDb,
  SEARCH_WEIGHTS,
  type CandidateHit,
} from '../ranking';
import {
  countWordsInText,
  hasNumberSearchWord,
} from '../word-variants';
import { resolveDisplayText } from '../display';
import { containsExactCode } from '../query';
import { buildWordTsQuery } from '../word-query';
import {
  findExactCodeLessonRows,
  lessonSearchBaseSelect,
} from './lesson-rows';
import type {
  Hit,
  ParsedQuery,
  SearchCaller,
  SearchProvider,
  SearchProviderContext,
  SearchUser,
} from '../types';

const CANDIDATE_LIMIT = 160;

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function pickLocalized(value: unknown, locale: LocaleCode): string {
  if (typeof value === 'string') return value;
  const record = asRecord(value);
  if (!record) return '';
  const other: LocaleCode = locale === 'ar' ? 'en' : 'ar';
  const first = record[locale];
  if (typeof first === 'string' && first.trim().length > 0) return first;
  const second = record[other];
  return typeof second === 'string' ? second : '';
}

function pickObjectives(value: unknown, locale: LocaleCode): string[] {
  if (!Array.isArray(value)) return [];
  const result: string[] = [];
  for (const item of value) {
    const text = pickLocalized(item, locale).trim();
    if (text) result.push(text);
  }
  return result;
}

type LessonRow = {
  lessonId: string;
  locale: LocaleCode | string;
  text: string;
  lessonSlug: string;
  lessonTitle: LocalizedText;
  lessonObjectives: unknown;
  lessonContent: Record<string, unknown>;
  trust: TrustLevel;
  lessonCreatedAt: Date;
  lessonUpdatedAt: Date;
  courseSlug: string;
  courseTitle: LocalizedText;
  courseSummary: LocalizedText;
  courseCategorySlug: string;
};

function lessonSnippetSource(row: LessonRow): string {
  const content = asRecord(row.lessonContent) ?? {};
  const keyPoints = Array.isArray(content.keyPoints)
    ? content.keyPoints.filter(
        (item): item is string => typeof item === 'string' && item.trim().length > 0,
      )
    : [];
  if (keyPoints[0]) return keyPoints[0];
  const intro = typeof content.intro === 'string' ? content.intro.trim() : '';
  if (intro) return intro;
  const objectives = pickObjectives(
    row.lessonObjectives,
    row.locale === 'ar' ? 'ar' : 'en',
  );
  return objectives[0] ?? row.text;
}

async function searchLessons(
  user: SearchCaller | SearchUser | string,
  q: ParsedQuery,
  limit: number,
  ctx?: SearchProviderContext,
): Promise<Hit[]> {
  const caller = resolveCaller(user);
  const db = await resolveDefaultDb(ctx?.db);
  const filters = ctx?.filters ?? { onlyMine: false, sort: 'best' as const };
  const queryVector = ctx?.queryVector ?? null;
  const wordQuery = buildWordTsQuery(q);
  const candidates: CandidateHit[] = [];

  const publishedLocaleRows = await db
    .select({ lessonId: lessonSearch.lessonId, locale: lessonSearch.locale })
    .from(lessonSearch)
    .innerJoin(
      lessonContents,
      and(
        eq(lessonContents.lessonId, lessonSearch.lessonId),
        eq(lessonContents.locale, lessonSearch.locale),
        eq(lessonContents.version, lessonSearch.contentVersion),
        eq(lessonContents.status, 'published'),
      ),
    );
  const localesByLesson = new Map<string, Set<string>>();
  for (const row of publishedLocaleRows) {
    const set = localesByLesson.get(row.lessonId) ?? new Set<string>();
    set.add(row.locale);
    localesByLesson.set(row.lessonId, set);
  }
  const chosenLocale = new Map<string, LocaleCode>();
  for (const [lessonId, set] of localesByLesson) {
    if (set.has(caller.locale)) chosenLocale.set(lessonId, caller.locale);
    else if (set.has('en')) chosenLocale.set(lessonId, 'en');
    else if (set.has('ar')) chosenLocale.set(lessonId, 'ar');
  }

  const baseSelect = lessonSearchBaseSelect;

  const toLessonCandidate = (
    row: LessonRow,
    locale: LocaleCode,
    extra: Partial<CandidateHit> = {},
  ): CandidateHit => {
    const title = pickLocalized(row.lessonTitle, locale) || row.lessonSlug;
    const languageTag = locale !== caller.locale ? locale : null;
    const snippetSource = lessonSnippetSource(row);
    return {
      key: `lesson:${row.lessonId}`,
      type: 'lesson',
      title: resolveDisplayText(title, caller.locale),
      snippet: buildSnippet(
        resolveDisplayText(snippetSource, caller.locale),
        [...q.codes, ...q.words],
      ),
      href: `/${caller.locale}/academy/lesson/${row.lessonSlug}`,
      trust: row.trust,
      exact: containsExactCode([row.text, title], q.codes),
      meta: {
        lessonId: row.lessonId,
        slug: row.lessonSlug,
        locale,
        languageTag,
        categorySlug: row.courseCategorySlug,
        courseSlug: row.courseSlug,
        createdAt: row.lessonCreatedAt.toISOString(),
        updatedAt: row.lessonUpdatedAt.toISOString(),
      },
      ...extra,
    };
  };

  const notHeld = sql`not exists (
    select 1 from moderation_cases mc
    where mc.target_type = 'lesson' and mc.target_id = ${lessonSearch.lessonId}
      and mc.trigger = 'reports' and mc.status = 'waiting'
  )`;
  if (wordQuery) {
    const rankExpr = sql<number>`ts_rank_cd(${lessonSearch.search}, ${wordQuery})`;
    const wordRows = await db
      .select({ ...baseSelect, rank: rankExpr })
      .from(lessonSearch)
      .innerJoin(
        lessonContents,
        and(
          eq(lessonContents.lessonId, lessonSearch.lessonId),
          eq(lessonContents.locale, lessonSearch.locale),
          eq(lessonContents.version, lessonSearch.contentVersion),
          eq(lessonContents.status, 'published'),
        ),
      )
      .innerJoin(lessons, eq(lessons.id, lessonSearch.lessonId))
      .innerJoin(courses, eq(courses.id, lessons.courseId))
      .where(and(sql`${lessonSearch.search} @@ ${wordQuery}`, notHeld))
      .orderBy(
        desc(rankExpr),
        asc(lessonSearch.lessonId),
        asc(lessonSearch.locale),
      )
      .limit(CANDIDATE_LIMIT);
    let rank = 0;
    for (const row of wordRows) {
      const locale = chosenLocale.get(row.lessonId);
      if (!locale || locale !== row.locale) continue;
      if (
        hasNumberSearchWord(q.words) &&
        countWordsInText(normalizeSearch(row.text), q.words) === 0
      ) {
        continue;
      }
      rank += 1;
      candidates.push(toLessonCandidate(row, locale, { wordRank: rank }));
    }
  }

  if (q.codes.length > 0) {
    const exactRows = await findExactCodeLessonRows(
      db,
      q.codes,
      CANDIDATE_LIMIT,
    );
    const exactIds = Array.from(new Set(exactRows.map((row) => row.lessonId)));
    const heldExactIds =
      exactIds.length > 0
        ? new Set(
            (
              await db
                .select({ targetId: moderationCases.targetId })
                .from(moderationCases)
                .where(
                  and(
                    eq(moderationCases.targetType, 'lesson'),
                    eq(moderationCases.trigger, 'reports'),
                    eq(moderationCases.status, 'waiting'),
                    inArray(moderationCases.targetId, exactIds),
                  ),
                )
            ).map((row) => row.targetId),
          )
        : new Set<string>();
    for (const row of exactRows) {
      if (heldExactIds.has(row.lessonId)) continue;
      const locale = chosenLocale.get(row.lessonId);
      if (!locale || locale !== row.locale) continue;
      const title = pickLocalized(row.lessonTitle, locale) || row.lessonSlug;
      if (!containsExactCode([row.text, title], q.codes)) continue;
      const existing = candidates.find(
        (candidate) => candidate.key === `lesson:${row.lessonId}`,
      );
      if (existing) {
        existing.exact = true;
      } else {
        candidates.push(toLessonCandidate(row, locale, { exact: true }));
      }
    }
  }

  if (queryVector) {
    const distance = cosineDistance(lessonSearch.embedding, queryVector);
    const meaningRows = await db
      .select({ ...baseSelect, distance })
      .from(lessonSearch)
      .innerJoin(
        lessonContents,
        and(
          eq(lessonContents.lessonId, lessonSearch.lessonId),
          eq(lessonContents.locale, lessonSearch.locale),
          eq(lessonContents.version, lessonSearch.contentVersion),
          eq(lessonContents.status, 'published'),
        ),
      )
      .innerJoin(lessons, eq(lessons.id, lessonSearch.lessonId))
      .innerJoin(courses, eq(courses.id, lessons.courseId))
      .where(
        and(
          isNotNull(lessonSearch.embedding),
          lte(distance, MAX_MEANING_DISTANCE),
          notHeld,
        ),
      )
      .orderBy(
        asc(distance),
        asc(lessonSearch.lessonId),
        asc(lessonSearch.locale),
      )
      .limit(CANDIDATE_LIMIT);
    let rank = 0;
    for (const row of meaningRows) {
      const locale = chosenLocale.get(row.lessonId);
      if (!locale || locale !== row.locale) continue;
      rank += 1;
      candidates.push(
        toLessonCandidate(row, locale, { meaningRank: rank }),
      );
    }
  }

  const courseRows = await db
    .select({
      id: courses.id,
      slug: courses.slug,
      title: courses.title,
      summary: courses.summary,
      categorySlug: courses.categorySlug,
      createdAt: courses.createdAt,
      updatedAt: courses.updatedAt,
    })
    .from(courses);
  const matchedCourses = courseRows
    .map((course) => {
      const enText = normalizedText(pickLocalized(course.title, 'en'));
      const arText = normalizedText(pickLocalized(course.title, 'ar'));
      const enScore = countWordsInText(enText, q.words);
      const arScore = countWordsInText(arText, q.words);
      const exact =
        containsExactCode(
          [pickLocalized(course.title, 'en'), pickLocalized(course.title, 'ar')],
          q.codes,
        );
      return { course, enScore, arScore, score: enScore + arScore, exact };
    })
    .filter((item) => item.score > 0 || item.exact)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.course.updatedAt.getTime() - a.course.updatedAt.getTime(),
    );
  matchedCourses.forEach((item, index) => {
    const { course, enScore, arScore } = item;
    const matchedLocale: LocaleCode =
      caller.locale === 'ar'
        ? arScore > 0
          ? 'ar'
          : 'en'
        : enScore > 0
          ? 'en'
          : 'ar';
    const displayLocale =
      caller.locale === matchedLocale ||
      (caller.locale === 'ar' ? arScore > 0 : enScore > 0)
        ? caller.locale
        : matchedLocale;
    const languageTag = displayLocale !== caller.locale ? displayLocale : null;
    const title = pickLocalized(course.title, displayLocale) || course.slug;
    const summary = pickLocalized(course.summary, displayLocale);
    candidates.push({
      key: `course:${course.id}`,
      type: 'course',
      title: resolveDisplayText(title, caller.locale),
      snippet: buildSnippet(
        resolveDisplayText(summary, caller.locale),
        [...q.codes, ...q.words],
      ),
      href: `/${caller.locale}/academy/course/${course.slug}`,
      trust: 'general_ai',
      exact: item.exact,
      wordRank: index + 1,
      meta: {
        courseId: course.id,
        slug: course.slug,
        categorySlug: course.categorySlug,
        locale: displayLocale,
        languageTag,
        createdAt: course.createdAt.toISOString(),
        updatedAt: course.updatedAt.toISOString(),
      },
    });
  });

  return finalizeProviderHits(candidates, {
    weight: SEARCH_WEIGHTS.lessons,
    limit,
    filters,
    sort: filters.sort,
  });
}

export const lessonsSearchProvider: SearchProvider = {
  key: 'lessons',
  weight: SEARCH_WEIGHTS.lessons,
  group: 'lessons',
  search: (user, q, limit, ctx) => searchLessons(user, q, limit, ctx),
};
