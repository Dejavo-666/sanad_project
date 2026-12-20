import 'server-only';
import { asc, desc, eq, inArray } from 'drizzle-orm';
import { facts, guides, identifications, projects } from '@/db/schema';
import type { LocaleCode, TrustLevel } from '@/db/schema';
import type { GuideFactTokenView } from '@/modules/guides/types';
import {
  buildSnippet,
  finalizeProviderHits,
  normalizedText,
  resolveCaller,
  resolveDefaultDb,
  SEARCH_WEIGHTS,
  type CandidateHit,
} from '../ranking';
import { countWordsInText } from '../word-variants';
import { extractProductFromResult } from '../product-context';
import { resolveDisplayText } from '../display';
import { containsExactCode } from '../query';
import type {
  Hit,
  ParsedQuery,
  SearchCaller,
  SearchProvider,
  SearchProviderContext,
  SearchUser,
} from '../types';

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function readString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

type GuideField = { text: string; kind: string };

function collectGuideFields(content: Record<string, unknown>): GuideField[] {
  const fields: GuideField[] = [];
  const add = (text: string, kind: string) => {
    if (text.trim().length > 0) {
      fields.push({ text: text.trim(), kind });
    }
  };
  add(readString(content.title), 'title');

  const tools = Array.isArray(content.tools) ? content.tools : [];
  for (const tool of tools) {
    const record = asRecord(tool);
    add(readString(record?.name), 'tool');
  }

  const steps = Array.isArray(content.steps) ? content.steps : [];
  for (const step of steps) {
    const record = asRecord(step);
    if (!record) continue;
    add(readString(record.title), 'step');
    const problems = Array.isArray(record.problems) ? record.problems : [];
    for (const problem of problems) {
      if (typeof problem === 'string') {
        add(problem, 'problem');
        continue;
      }
      const problemRecord = asRecord(problem);
      if (!problemRecord) continue;
      add(readString(problemRecord.sign), 'problem');
      add(readString(problemRecord.cause), 'problem');
      add(readString(problemRecord.action), 'problem');
    }
  }
  return fields;
}

type GuideRow = {
  id: string;
  projectId: string;
  version: number;
  locale: LocaleCode;
  content: Record<string, unknown>;
  status: 'draft' | 'ready' | 'failed';
  trust: TrustLevel;
  createdAt: Date;
  updatedAt: Date;
  projectTitle: string;
  categorySlug: string | null;
  projectGoal: string | null;
  identificationResult: unknown;
};

async function searchGuides(
  user: SearchCaller | SearchUser | string,
  q: ParsedQuery,
  limit: number,
  ctx?: SearchProviderContext,
): Promise<Hit[]> {
  const caller = resolveCaller(user);
  const db = await resolveDefaultDb(ctx?.db);
  const filters = ctx?.filters ?? { onlyMine: false, sort: 'best' as const };

  const rows: GuideRow[] = await db
    .select({
      id: guides.id,
      projectId: guides.projectId,
      version: guides.version,
      locale: guides.locale,
      content: guides.content,
      status: guides.status,
      trust: guides.trust,
      createdAt: guides.createdAt,
      updatedAt: guides.updatedAt,
      projectTitle: projects.title,
      categorySlug: projects.categorySlug,
      projectGoal: projects.goal,
      identificationResult: identifications.result,
    })
    .from(guides)
    .innerJoin(projects, eq(guides.projectId, projects.id))
    .leftJoin(
      identifications,
      eq(projects.confirmedIdentificationId, identifications.id),
    )
    .where(eq(projects.userId, caller.id))
    .orderBy(
      asc(guides.projectId),
      asc(guides.locale),
      desc(guides.version),
      desc(guides.updatedAt),
    );

  const latestByProject = new Map<
    string,
    Map<LocaleCode, GuideRow>
  >();
  for (const row of rows) {
    if (row.status === 'failed') continue;
    let byLocale = latestByProject.get(row.projectId);
    if (!byLocale) {
      byLocale = new Map();
      latestByProject.set(row.projectId, byLocale);
    }
    if (!byLocale.has(row.locale)) {
      byLocale.set(row.locale, row);
    }
  }

  const chosen: GuideRow[] = [];
  for (const byLocale of latestByProject.values()) {
    const picked =
      byLocale.get(caller.locale) ?? byLocale.get('en') ?? byLocale.get('ar');
    if (picked) chosen.push(picked);
  }
  if (chosen.length === 0) return [];

  const projectIds = Array.from(new Set(chosen.map((row) => row.projectId)));
  const factRows = await db
    .select({
      id: facts.id,
      projectId: facts.projectId,
      name: facts.name,
      value: facts.value,
      unit: facts.unit,
      trust: facts.trust,
      verified: facts.verified,
      quote: facts.quote,
      documentId: facts.documentId,
      page: facts.page,
    })
    .from(facts)
    .where(inArray(facts.projectId, projectIds));
  const factsByProject = new Map<string, GuideFactTokenView[]>();
  for (const fact of factRows) {
    const list = factsByProject.get(fact.projectId) ?? [];
    list.push({
      id: fact.id,
      name: fact.name,
      value: fact.value,
      unit: fact.unit,
      trust: fact.trust,
      verified: fact.verified,
      quote: fact.quote,
      documentId: fact.documentId,
      page: fact.page,
    });
    factsByProject.set(fact.projectId, list);
  }

  const matched = chosen
    .map((row) => {
      const content = asRecord(row.content) ?? {};
      const fields = collectGuideFields(content);
      const product = extractProductFromResult(row.identificationResult);
      const searchText = fields.map((field) => field.text).join('\n');
      const wordScore = countWordsInText(normalizedText(searchText), q.words);
      const exact = containsExactCode(
        [searchText, product.manufacturer ?? '', product.model ?? ''],
        q.codes,
      );
      return { row, content, fields, product, wordScore, exact };
    })
    .filter((item) => item.wordScore > 0 || item.exact);

  const ranked = [...matched].sort(
    (a, b) =>
      b.wordScore - a.wordScore ||
      b.row.updatedAt.getTime() - a.row.updatedAt.getTime(),
  );
  const wordRankById = new Map<string, number>();
  let rank = 0;
  for (const item of ranked) {
    if (item.wordScore > 0) {
      rank += 1;
      wordRankById.set(item.row.id, rank);
    }
  }

  const candidates: CandidateHit[] = matched.map(
    ({ row, content, fields, product, exact }) => {
      const factList = factsByProject.get(row.projectId) ?? [];
      const titleSource =
        readString(content.title) || row.projectTitle || 'Guide';
      let bestField: GuideField | null = null;
      let bestScore = -1;
      for (const field of fields) {
        const score = countWordsInText(
          normalizedText(field.text),
          q.words,
        );
        if (score > bestScore) {
          bestScore = score;
          bestField = field;
        }
      }
      const snippetSource =
        (bestField && bestField.text) ||
        fields[0]?.text ||
        row.projectGoal ||
        row.projectTitle;
      return {
        key: `guide:${row.id}`,
        type: 'guide',
        title: resolveDisplayText(titleSource, caller.locale, factList),
        snippet: buildSnippet(
          resolveDisplayText(snippetSource, caller.locale, factList),
          [...q.codes, ...q.words],
        ),
        href: `/${caller.locale}/projects/${row.projectId}/guide`,
        trust: row.trust,
        exact,
        wordRank: wordRankById.get(row.id) ?? null,
        meta: {
          guideId: row.id,
          projectId: row.projectId,
          categorySlug: row.categorySlug,
          manufacturer: product.manufacturer,
          model: product.model,
          locale: row.locale,
          languageTag: row.locale !== caller.locale ? row.locale : null,
          createdAt: row.createdAt.toISOString(),
          updatedAt: row.updatedAt.toISOString(),
        },
      };
    },
  );

  return finalizeProviderHits(candidates, {
    weight: SEARCH_WEIGHTS.guides,
    limit,
    filters,
    sort: filters.sort,
  });
}

export const guidesSearchProvider: SearchProvider = {
  key: 'guides',
  weight: SEARCH_WEIGHTS.guides,
  group: 'guides',
  search: (user, q, limit, ctx) => searchGuides(user, q, limit, ctx),
};
