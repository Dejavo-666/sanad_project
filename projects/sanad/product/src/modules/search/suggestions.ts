import 'server-only';
import { and, eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  categories,
  documents,
  lessonContents,
  lessons,
  projects,
  userProfiles,
  type LocaleCode,
  type LocalizedText,
} from '@/db/schema';
import {
  normalizedText,
  resolveCaller,
  resolveDefaultDb,
} from './ranking';
import { cleanQueryText, normalizeQueryText } from './query';
import { isFillerWord } from './query-terms';
import { resolveDisplayText } from './display';
import {
  textMatchesWord,
  tokenizeNormalizedText,
} from './word-variants';
import type {
  SearchCaller,
  SearchSuggestionType,
  SearchUser,
  Suggestion,
} from './types';

export type SuggestOptions = {
  db?: Db;
  locale?: LocaleCode;
};

function pickLocalized(value: unknown, locale: LocaleCode): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null) {
    const record = value as Record<string, unknown>;
    const other: LocaleCode = locale === 'ar' ? 'en' : 'ar';
    if (typeof record[locale] === 'string') return record[locale] as string;
    if (typeof record[other] === 'string') return record[other] as string;
  }
  return '';
}

type MatchKind = 'word' | 'part' | null;

// "word": every typed word is a word of the candidate (in any of its forms);
// "part": the typed text only appears inside the candidate's letters.
function makeMatcher(rawQuery: string) {
  const normalized = normalizeQueryText(rawQuery);
  const tokens = tokenizeNormalizedText(normalized).filter(
    (token) => !isFillerWord(token),
  );
  const compactQuery = normalized.replace(/[^\p{L}\p{N}]+/gu, '');
  return (candidate: string): MatchKind => {
    if (!candidate.trim() || tokens.length === 0) return null;
    const candidateNorm = normalizedText(candidate);
    const candidateTokens = tokenizeNormalizedText(candidateNorm);
    if (tokens.every((token) => textMatchesWord(candidateTokens, token))) {
      return 'word';
    }
    if (compactQuery.length < 2) return null;
    const compactCandidate = candidateNorm.replace(/[^\p{L}\p{N}]+/gu, '');
    return compactCandidate.includes(compactQuery) ? 'part' : null;
  };
}

const MAX_SUGGESTIONS = 8;

// Keeps the list at eight while a field (category) whose name holds the typed
// words is never pushed out by lessons, projects or documents that sort before
// it: such fields take their places first, the rest of the places go in the
// usual order, and the list keeps the usual order. With no such field (for
// example only the user's own projects match), the first eight are shown.
function capSuggestions(
  sorted: Suggestion[],
  isWordField: (item: Suggestion) => boolean,
): Suggestion[] {
  if (sorted.length <= MAX_SUGGESTIONS) return sorted;
  const kept = new Set<Suggestion>(
    sorted.filter(isWordField).slice(0, MAX_SUGGESTIONS),
  );
  for (const item of sorted) {
    if (kept.size >= MAX_SUGGESTIONS) break;
    kept.add(item);
  }
  return sorted.filter((item) => kept.has(item));
}

function typeRank(type: SearchSuggestionType): number {
  switch (type) {
    case 'project':
      return 0;
    case 'document':
      return 1;
    case 'model':
      return 2;
    case 'lesson':
      return 3;
    case 'category':
      return 4;
  }
}

export async function suggestSearchForUser(
  user: SearchCaller | SearchUser | string,
  rawQuery: string,
  options: SuggestOptions = {},
): Promise<Suggestion[]> {
  const cleaned = cleanQueryText(rawQuery);
  if (cleaned.length < 2) return [];
  const db = await resolveDefaultDb(options.db);
  const base = resolveCaller(user);
  const userProfile =
    typeof user !== 'string' && 'profile' in user ? user.profile : undefined;
  const profileLocale = userProfile?.locale;
  const explicitLocale: LocaleCode | null =
    options.locale ??
    (typeof user !== 'string' && (user.locale === 'en' || user.locale === 'ar')
      ? user.locale
      : profileLocale === 'en' || profileLocale === 'ar'
        ? profileLocale
        : null);
  let locale: LocaleCode = explicitLocale ?? base.locale;
  if (!options.locale && !explicitLocale) {
    const [profile] = await db
      .select({ locale: userProfiles.locale })
      .from(userProfiles)
      .where(eq(userProfiles.userId, base.id))
      .limit(1);
    locale = profile?.locale === 'ar' ? 'ar' : 'en';
  }
  const matches = makeMatcher(cleaned);
  const suggestions: Suggestion[] = [];
  const seen = new Set<string>();
  const wordFields = new Set<Suggestion>();
  const add = (
    type: SearchSuggestionType,
    label: string,
    match: MatchKind = 'part',
  ) => {
    const trimmed = resolveDisplayText(label.trim(), locale);
    if (!trimmed) return;
    const key = `${type}:${normalizedText(trimmed)}`;
    if (seen.has(key)) return;
    seen.add(key);
    const suggestion: Suggestion = {
      type,
      title: trimmed,
      label: trimmed,
      text: trimmed,
    };
    suggestions.push(suggestion);
    if (type === 'category' && match === 'word') wordFields.add(suggestion);
  };

  const [projectRows, documentRows, lessonRows, categoryRows] =
    await Promise.all([
      db
        .select({ id: projects.id, title: projects.title })
        .from(projects)
        .where(eq(projects.userId, base.id)),
      db
        .select({
          id: documents.id,
          title: documents.title,
          models: documents.models,
        })
        .from(documents)
        .where(
          and(eq(documents.ownerId, base.id), eq(documents.status, 'ready')),
        ),
      db
        .select({
          id: lessons.id,
          slug: lessons.slug,
          title: lessons.title,
          contentLocale: lessonContents.locale,
        })
        .from(lessons)
        .innerJoin(
          lessonContents,
          and(
            eq(lessonContents.lessonId, lessons.id),
            eq(lessonContents.status, 'published'),
          ),
        ),
      db
        .select({
          slug: categories.slug,
          name: categories.name,
        })
        .from(categories)
        .where(eq(categories.active, true)),
    ]);

  for (const row of projectRows) {
    if (matches(row.title)) add('project', row.title);
  }
  for (const row of documentRows) {
    if (matches(row.title)) add('document', row.title);
    for (const model of Array.isArray(row.models) ? row.models : []) {
      if (matches(model)) add('model', model);
    }
  }
  const seenLessons = new Set<string>();
  for (const row of lessonRows) {
    if (seenLessons.has(row.id)) continue;
    seenLessons.add(row.id);
    const title: LocalizedText = row.title;
    if (matches(title.en) || matches(title.ar)) {
      add('lesson', pickLocalized(title, locale));
    }
  }
  for (const row of categoryRows) {
    const name: LocalizedText = row.name;
    const enMatch = matches(name.en);
    const arMatch = matches(name.ar);
    if (enMatch || arMatch) {
      add(
        'category',
        pickLocalized(name, locale),
        enMatch === 'word' || arMatch === 'word' ? 'word' : 'part',
      );
    }
  }

  const queryNorm = normalizedText(cleaned);
  suggestions.sort((a, b) => {
    const aStarts = normalizedText(a.label).startsWith(queryNorm) ? 0 : 1;
    const bStarts = normalizedText(b.label).startsWith(queryNorm) ? 0 : 1;
    if (aStarts !== bStarts) return aStarts - bStarts;
    const typeDiff = typeRank(a.type) - typeRank(b.type);
    if (typeDiff !== 0) return typeDiff;
    return a.label.localeCompare(b.label);
  });
  return capSuggestions(suggestions, (item) => wordFields.has(item));
}

export const suggestForUser = suggestSearchForUser;
