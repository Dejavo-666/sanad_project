import 'server-only';
import crypto from 'node:crypto';
import { and, asc, desc, eq, inArray, type SQL } from 'drizzle-orm';
import { z } from 'zod';
import { getDb, type Db } from '@/db/client';
import {
  documentPages,
  documents,
  facts,
  identifications,
  projects,
  type DocumentSourceType,
  type TrustLevel,
} from '@/db/schema';
import { AppError, isAppError } from '@/lib/errors';
import { searchPassages } from '@/modules/documents/service';
import type { Passage } from '@/modules/documents/types';
import { aiStatus, createAi, getAi, type Ai } from '@/server/ai';
import { logEvent } from '@/server/log';
import {
  extractModelsFromUnknown,
  extractNamedModelTokens,
  modelsFit,
  normalizeDigits,
  normalizeFactValue,
  normalizeForComparison,
  quoteOccursInText,
  unitOccursInHeadingLine,
  unitOccursInText,
  valueOccursInQuote,
} from './numbers';
import {
  buildFactExtractSystemPrompt,
  buildFactExtractUserPrompt,
} from './prompts';
import type { AllowedNumber } from './scan';
import { normalizeUnit } from './units';
import type {
  ExtractFactsOptions,
  FactCandidate,
  FactConflictGroup,
  FactRowView,
  FactVerificationReason,
  FactVerificationResult,
  FactView,
  ListFactsOptions,
  VerifyFactOptions,
} from './types';

export type {
  ExtractFactsOptions,
  FactCandidate,
  FactConflictGroup,
  FactRowView,
  FactVerificationReason,
  FactVerificationResult,
  FactView,
  ListFactsOptions,
  VerifyFactOptions,
} from './types';

const factItemSchema = z.object({
  name: z.string().min(1).max(200),
  value: z.union([z.string().min(1).max(120), z.number()]),
  unit: z.string().max(60).nullable().optional(),
  quote: z.string().min(1).max(800),
  documentId: z.string().min(1).max(120).optional(),
  document_id: z.string().min(1).max(120).optional(),
  page: z.union([z.number().int().min(1), z.string().min(1).max(12)]),
  section: z.string().max(400).nullable().optional(),
});

const factExtractAiSchema = z.union([
  z.object({ facts: z.array(factItemSchema).max(40) }),
  z.array(factItemSchema).max(40),
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDbLike(value: unknown): value is Db {
  return (
    isRecord(value) &&
    typeof value.select === 'function' &&
    typeof value.insert === 'function' &&
    typeof value.update === 'function' &&
    typeof value.delete === 'function'
  );
}

function normalizeVerifyOptions(
  value: unknown,
): VerifyFactOptions {
  if (isDbLike(value)) {
    return { db: value };
  }
  if (!isRecord(value)) {
    return {};
  }
  const opts: VerifyFactOptions = {};
  if (isDbLike(value.db)) {
    opts.db = value.db;
  }
  if (typeof value.userId === 'string') {
    opts.userId = value.userId;
  }
  if (typeof value.projectId === 'string') {
    opts.projectId = value.projectId;
  }
  if ('product' in value) {
    opts.product = value.product;
  }
  if (Array.isArray(value.models)) {
    opts.models = value.models.filter(
      (item): item is string => typeof item === 'string' && item.trim().length > 0,
    );
  }
  if (Array.isArray(value.allowedDocumentIds)) {
    opts.allowedDocumentIds = value.allowedDocumentIds.filter(
      (item): item is string => typeof item === 'string',
    );
  }
  if (Array.isArray(value.documentIds)) {
    opts.documentIds = value.documentIds.filter(
      (item): item is string => typeof item === 'string',
    );
  }
  return opts;
}

function normalizeExtractOptions(
  value: unknown,
): ExtractFactsOptions {
  const base = normalizeVerifyOptions(value);
  const opts: ExtractFactsOptions = { ...base };
  if (isRecord(value)) {
    if (isRecord(value.ai) && typeof value.ai.generate === 'function') {
      opts.ai = value.ai as unknown as Ai;
    }
    if (typeof value.limitPerTopic === 'number' && Number.isFinite(value.limitPerTopic)) {
      opts.limitPerTopic = value.limitPerTopic;
    }
  }
  return opts;
}

function trustForSourceType(sourceType: DocumentSourceType | null): TrustLevel {
  if (sourceType === 'manufacturer') {
    return 'manufacturer';
  }
  if (sourceType === 'standard') {
    return 'standard';
  }
  return 'user_document';
}

function failedVerification(input: {
  reason: FactVerificationReason;
  trust?: TrustLevel;
  documentId: string | null;
  sourceType: DocumentSourceType | null;
  models?: string[];
  page?: number | null;
  checkedPages?: number[];
}): FactVerificationResult {
  return {
    verified: false,
    ok: false,
    reason: input.reason,
    page: input.page ?? null,
    correctedPage: null,
    matchedPage: null,
    trust: input.trust ?? 'user_document',
    documentId: input.documentId,
    sourceType: input.sourceType,
    models: input.models ?? [],
    checkedPages: input.checkedPages ?? [],
  };
}

function normalizeCandidateFact(
  raw: unknown,
): {
  fact: FactCandidate;
  section: string | null;
} | null {
  if (!isRecord(raw)) {
    return null;
  }
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const valueRaw = raw.value;
  if (
    name.length === 0 ||
    valueRaw === null ||
    valueRaw === undefined ||
    String(valueRaw).trim().length === 0
  ) {
    return null;
  }
  const quote = typeof raw.quote === 'string' ? raw.quote.trim() : '';
  if (quote.length === 0) {
    return null;
  }
  const unitRaw = raw.unit;
  const unit =
    typeof unitRaw === 'string'
      ? unitRaw.trim()
      : typeof unitRaw === 'number'
        ? String(unitRaw)
        : '';
  const documentIdRaw = raw.documentId ?? raw.document_id;
  const documentId =
    typeof documentIdRaw === 'string' && documentIdRaw.trim().length > 0
      ? documentIdRaw.trim()
      : null;
  const pageRaw = raw.page;
  const pageNumber =
    typeof pageRaw === 'number'
      ? pageRaw
      : typeof pageRaw === 'string'
        ? Number.parseInt(normalizeDigits(pageRaw), 10)
        : Number.NaN;
  const page = Number.isInteger(pageNumber) && pageNumber >= 1 ? pageNumber : null;
  const section =
    typeof raw.section === 'string' && raw.section.trim().length > 0
      ? raw.section.trim()
      : null;
  return {
    fact: {
      name,
      value: typeof valueRaw === 'number' ? valueRaw : String(valueRaw).trim(),
      unit,
      quote,
      documentId,
      page,
      section,
    },
    section,
  };
}

async function collectProductModels(
  db: Db,
  opts: VerifyFactOptions,
  fact: FactCandidate,
  documentId: string | null,
  page: number | null,
): Promise<string[]> {
  const models: string[] = [];
  const seen = new Set<string>();
  const add = (model: string) => {
    const cleaned = model.trim();
    if (!cleaned) {
      return;
    }
    const key = normalizeForComparison(cleaned).replace(/[^a-z0-9\u0600-\u06ff]/g, '');
    if (!key || seen.has(key)) {
      return;
    }
    seen.add(key);
    models.push(cleaned);
  };

  for (const model of opts.models ?? []) {
    add(model);
  }
  for (const model of extractModelsFromUnknown(opts.product)) {
    add(model);
  }
  if (isRecord(fact) && 'product' in fact) {
    for (const model of extractModelsFromUnknown((fact as Record<string, unknown>).product)) {
      add(model);
    }
  }

  if (opts.projectId) {
    const [projectRow] = await db
      .select({ title: projects.title, goal: projects.goal })
      .from(projects)
      .where(eq(projects.id, opts.projectId))
      .limit(1);
    if (projectRow) {
      const [identified] = await db
        .select({ result: identifications.result })
        .from(identifications)
        .where(
          and(
            eq(identifications.projectId, opts.projectId),
            eq(identifications.status, 'confirmed'),
          ),
        )
        .orderBy(desc(identifications.version), desc(identifications.createdAt))
        .limit(1);
      if (identified) {
        for (const model of extractModelsFromUnknown(identified.result)) {
          add(model);
        }
      }
      for (const text of [projectRow.title, projectRow.goal ?? '']) {
        for (const token of extractNamedModelTokens(text)) {
          add(token);
        }
      }
    }
  }

  // Page and section model checks happen after the quote is verified.
  void documentId;
  void page;
  return models;
}

export async function verifyFact(
  factInput: unknown,
  optionsInput?: VerifyFactOptions | Db,
  extraOptions?: VerifyFactOptions | Db,
): Promise<FactVerificationResult> {
  const normalized = normalizeCandidateFact(factInput);
  if (!normalized) {
    return failedVerification({
      reason: 'invalid_fact',
      documentId: null,
      sourceType: null,
    });
  }
  const { fact, section } = normalized;
  const opts: VerifyFactOptions = {
    ...normalizeVerifyOptions(optionsInput),
    ...normalizeVerifyOptions(extraOptions),
  };
  if (isRecord(factInput)) {
    if (!opts.projectId && typeof factInput.projectId === 'string') {
      opts.projectId = factInput.projectId;
    }
    if (opts.product === undefined && 'product' in factInput) {
      opts.product = factInput.product;
    }
  }

  const db = opts.db ?? (await getDb());
  const quote = fact.quote.trim();
  const normalizedQuote = normalizeForComparison(quote);

  const allowedIds = opts.allowedDocumentIds ?? opts.documentIds;
  const allowedById =
    !allowedIds || (fact.documentId !== null && allowedIds.includes(fact.documentId));
  const docRows = fact.documentId
    ? await db
        .select({
          id: documents.id,
          ownerId: documents.ownerId,
          sourceType: documents.sourceType,
          models: documents.models,
        })
        .from(documents)
        .where(eq(documents.id, fact.documentId))
        .limit(1)
    : [];
  const docRow = docRows[0];
  // The document must belong to the project's owner. When a project is named,
  // its owner decides; a caller's userId that differs from it is refused, so a
  // second user's document can never be verified into another user's project.
  // A named project that does not exist has no owner, so nothing is permitted.
  let projectOwnerOk = true;
  if (opts.projectId && docRow) {
    const [projectOwner] = await db
      .select({ userId: projects.userId })
      .from(projects)
      .where(eq(projects.id, opts.projectId))
      .limit(1);
    projectOwnerOk = Boolean(projectOwner && projectOwner.userId === docRow.ownerId);
  }
  const ownerAllowed = Boolean(
    docRow &&
      (!opts.userId || docRow.ownerId === opts.userId) &&
      projectOwnerOk,
  );
  const documentPermitted = Boolean(
    fact.documentId && allowedById && docRow && ownerAllowed,
  );
  const safeDocumentId = documentPermitted && docRow ? docRow.id : null;
  const safeSourceType = documentPermitted && docRow ? docRow.sourceType : null;
  const safeTrust = trustForSourceType(safeSourceType);
  const safeModels =
    documentPermitted && docRow && Array.isArray(docRow.models)
      ? docRow.models.filter((item): item is string => typeof item === 'string')
      : [];

  if (normalizedQuote.length < 15) {
    return failedVerification({
      reason: 'quote_too_short',
      trust: safeTrust,
      documentId: safeDocumentId,
      sourceType: safeSourceType,
      models: safeModels,
    });
  }

  if (!fact.documentId) {
    return failedVerification({
      reason: 'document_not_found',
      documentId: null,
      sourceType: null,
    });
  }

  if (!allowedById) {
    return failedVerification({
      reason: 'document_not_allowed',
      documentId: null,
      sourceType: null,
    });
  }

  if (!docRow || !ownerAllowed) {
    return failedVerification({
      reason: 'document_not_found',
      documentId: null,
      sourceType: null,
    });
  }
  const sourceType = docRow.sourceType;
  const trust = trustForSourceType(sourceType);
  const docModels = Array.isArray(docRow.models)
    ? docRow.models.filter((item): item is string => typeof item === 'string')
    : [];

  if (!fact.page || !Number.isInteger(fact.page) || fact.page < 1) {
    return failedVerification({
      reason: 'page_not_found',
      trust,
      documentId: docRow.id,
      sourceType,
      models: docModels,
    });
  }

  const candidatePages = Array.from(
    new Set([fact.page, fact.page - 1, fact.page + 1].filter((p) => p >= 1)),
  );
  const pageRows = await db
    .select({ page: documentPages.page, text: documentPages.text })
    .from(documentPages)
    .where(
      and(
        eq(documentPages.documentId, docRow.id),
        inArray(documentPages.page, candidatePages),
      ),
    );
  const pageTextByNumber = new Map<number, string>(
    pageRows.map((row) => [row.page, row.text]),
  );
  const checkedPages: number[] = [];
  let matchedPage: number | null = null;
  let matchedText: string | null = null;
  for (const candidatePage of [fact.page, fact.page - 1, fact.page + 1]) {
    if (candidatePage < 1 || checkedPages.includes(candidatePage)) {
      continue;
    }
    const text = pageTextByNumber.get(candidatePage);
    if (text === undefined) {
      continue;
    }
    checkedPages.push(candidatePage);
    if (quoteOccursInText(quote, text)) {
      matchedPage = candidatePage;
      matchedText = text;
      break;
    }
  }
  if (matchedPage === null || matchedText === null) {
    return failedVerification({
      reason: 'quote_not_found',
      trust,
      documentId: docRow.id,
      sourceType,
      models: docModels,
      page: fact.page,
      checkedPages,
    });
  }

  if (!valueOccursInQuote(fact.value, quote)) {
    return failedVerification({
      reason: 'value_not_in_quote',
      trust,
      documentId: docRow.id,
      sourceType,
      models: docModels,
      page: matchedPage,
      checkedPages,
    });
  }

  const unit = fact.unit ?? '';
  if (
    unit.trim().length > 0 &&
    !unitOccursInText(unit, quote) &&
    !unitOccursInHeadingLine(unit, matchedText, quote)
  ) {
    return failedVerification({
      reason: 'unit_not_in_quote_or_heading',
      trust,
      documentId: docRow.id,
      sourceType,
      models: docModels,
      page: matchedPage,
      checkedPages,
    });
  }

  const productModels = await collectProductModels(
    db,
    opts,
    fact,
    docRow.id,
    matchedPage,
  );
  const namedModels = Array.from(
    new Set([
      ...extractNamedModelTokens(quote),
      ...(section ? extractNamedModelTokens(section) : []),
    ]),
  );

  if (productModels.length > 0 && docModels.length > 0) {
    const fits = docModels.some((docModel) =>
      productModels.some((productModel) => modelsFit(docModel, productModel)),
    );
    if (!fits) {
      return failedVerification({
        reason: 'model_mismatch',
        trust,
        documentId: docRow.id,
        sourceType,
        models: docModels,
        page: matchedPage,
        checkedPages,
      });
    }
  }

  if (namedModels.length > 0) {
    const referenceModels =
      productModels.length > 0 ? productModels : docModels;
    if (referenceModels.length > 0) {
      const fits = namedModels.some((namedModel) =>
        referenceModels.some((reference) => modelsFit(namedModel, reference)),
      );
      if (!fits) {
        return failedVerification({
          reason: 'model_mismatch',
          trust,
          documentId: docRow.id,
          sourceType,
          models: docModels,
          page: matchedPage,
          checkedPages,
        });
      }
    }
  }

  return {
    verified: true,
    ok: true,
    reason: 'ok',
    page: matchedPage,
    correctedPage: matchedPage,
    matchedPage,
    trust,
    documentId: docRow.id,
    sourceType,
    models: docModels,
    checkedPages,
  };
}

function normalizeProjectReference(
  projectInput:
    | {
        id: string;
        userId?: string;
        title?: string | null;
        goal?: string | null;
        categorySlug?: string | null;
        product?: unknown;
      }
    | string,
): { id: string; userId: string | null; title: string | null; goal: string | null; product: unknown } {
  if (typeof projectInput === 'string') {
    return {
      id: projectInput,
      userId: null,
      title: null,
      goal: null,
      product: undefined,
    };
  }
  return {
    id: projectInput.id,
    userId: projectInput.userId ?? null,
    title: projectInput.title ?? null,
    goal: projectInput.goal ?? null,
    product: projectInput.product,
  };
}

type ExtractFactsArgs = {
  projectInput:
    | {
        id: string;
        userId?: string;
        title?: string | null;
        goal?: string | null;
        categorySlug?: string | null;
        product?: unknown;
      }
    | string;
  topics: string[];
  allowedDocumentIds: readonly string[] | undefined;
  opts: ExtractFactsOptions;
};

function parseExtractFactsArguments(
  projectInput: ExtractFactsArgs['projectInput'],
  topicsInput: string | readonly string[],
  documentIdsOrOptions?: readonly string[] | ExtractFactsOptions | Db | null,
  maybeOptions?: ExtractFactsOptions | Db | null,
): ExtractFactsArgs {
  const topics = (typeof topicsInput === 'string' ? [topicsInput] : [...topicsInput])
    .map((topic) => topic.trim())
    .filter((topic) => topic.length > 0);
  const uniqueTopics = Array.from(new Set(topics));

  let allowedDocumentIds: readonly string[] | undefined;
  let opts: ExtractFactsOptions = {};

  if (Array.isArray(documentIdsOrOptions)) {
    allowedDocumentIds = Array.from(
      new Set(
        documentIdsOrOptions.filter(
          (item): item is string => typeof item === 'string',
        ),
      ),
    );
    opts = normalizeExtractOptions(maybeOptions);
  } else if (documentIdsOrOptions !== undefined && documentIdsOrOptions !== null) {
    opts = normalizeExtractOptions(documentIdsOrOptions);
    allowedDocumentIds = opts.allowedDocumentIds ?? opts.documentIds;
  }

  if (maybeOptions !== undefined && maybeOptions !== null) {
    const maybe = normalizeExtractOptions(maybeOptions);
    opts = {
      ...maybe,
      ...opts,
      db: opts.db ?? maybe.db,
      ai: opts.ai ?? maybe.ai,
    };
    if (allowedDocumentIds === undefined) {
      allowedDocumentIds = maybe.allowedDocumentIds ?? maybe.documentIds;
    }
  }
  if (allowedDocumentIds === undefined) {
    allowedDocumentIds = opts.allowedDocumentIds ?? opts.documentIds;
  }

  return {
    projectInput,
    topics: uniqueTopics,
    allowedDocumentIds,
    opts,
  };
}

function factKey(input: {
  documentId: string | null;
  page: number | null;
  name: string;
  value: string;
  unit: string;
  quote: string;
}): string {
  return [
    input.documentId ?? '',
    input.page ?? '',
    normalizeForComparison(input.name),
    normalizeFactValue(input.value),
    normalizeForComparison(input.unit ?? ''),
    normalizeForComparison(input.quote),
  ].join('|');
}

function mapFactRow(row: typeof facts.$inferSelect): FactRowView {
  return {
    id: row.id,
    projectId: row.projectId,
    documentId: row.documentId,
    page: row.page,
    name: row.name,
    value: row.value,
    unit: row.unit,
    quote: row.quote,
    trust: row.trust,
    verified: row.verified,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function fallbackPassages(
  db: Db,
  userId: string,
  documentIds: readonly string[],
): Promise<Passage[]> {
  if (documentIds.length === 0) {
    return [];
  }
  const docRows = await db
    .select({
      id: documents.id,
      title: documents.title,
      sourceType: documents.sourceType,
    })
    .from(documents)
    .where(
      and(
        eq(documents.ownerId, userId),
        inArray(documents.id, [...documentIds]),
      ),
    );
  if (docRows.length === 0) {
    return [];
  }
  const docMap = new Map(docRows.map((row) => [row.id, row]));
  const pageRows = await db
    .select({
      documentId: documentPages.documentId,
      page: documentPages.page,
      text: documentPages.text,
    })
    .from(documentPages)
    .where(inArray(documentPages.documentId, docRows.map((row) => row.id)))
    .orderBy(asc(documentPages.documentId), asc(documentPages.page))
    .limit(30);
  const passages: Passage[] = [];
  for (const row of pageRows) {
    const doc = docMap.get(row.documentId);
    if (!doc || row.text.trim().length === 0) {
      continue;
    }
    passages.push({
      documentId: doc.id,
      title: doc.title,
      sourceType: doc.sourceType,
      pageFrom: row.page,
      pageTo: row.page,
      section: null,
      text: row.text,
      score: 0,
    });
  }
  return passages;
}

export async function extractFacts(
  projectInput:
    | {
        id: string;
        userId?: string;
        title?: string | null;
        goal?: string | null;
        categorySlug?: string | null;
        product?: unknown;
      }
    | string,
  topicsInput: string | readonly string[],
  documentIdsOrOptions?: readonly string[] | ExtractFactsOptions | Db | null,
  maybeOptions?: ExtractFactsOptions | Db | null,
): Promise<FactRowView[]> {
  const args = parseExtractFactsArguments(
    projectInput,
    topicsInput,
    documentIdsOrOptions,
    maybeOptions,
  );
  if (args.topics.length === 0) {
    return [];
  }
  if (args.allowedDocumentIds && args.allowedDocumentIds.length === 0) {
    return [];
  }
  const db = args.opts.db ?? (await getDb());
  const projectRef = normalizeProjectReference(args.projectInput);

  const [projectRow] = await db
    .select({
      id: projects.id,
      userId: projects.userId,
      title: projects.title,
      goal: projects.goal,
    })
    .from(projects)
    .where(eq(projects.id, projectRef.id))
    .limit(1);

  // Facts are stored on the project, so the project must exist and the caller
  // (when named) must be its owner; documents are then searched as that owner.
  if (!projectRow) {
    return [];
  }
  if (args.opts.userId && args.opts.userId !== projectRow.userId) {
    logEvent('warn', 'facts.extract_wrong_owner', { projectId: projectRow.id });
    return [];
  }
  const userId = projectRow.userId;

  let ai: Ai | null = null;
  if (args.opts.ai) {
    ai = args.opts.ai;
  } else if (aiStatus().available) {
    ai = args.opts.db ? createAi({ db }) : getAi();
  }
  if (!ai) {
    return [];
  }

  const product = args.opts.product ?? projectRef.product;
  const allowedIds =
    args.allowedDocumentIds ?? args.opts.allowedDocumentIds ?? args.opts.documentIds;

  const aiFacts: FactCandidate[] = [];
  const seenAiFactKeys = new Set<string>();

  for (const topic of args.topics) {
    let passages: Passage[] = [];
    try {
      passages = await searchPassages(
        userId,
        {
          query: topic,
          ...(allowedIds !== undefined
            ? { documentIds: [...allowedIds] }
            : { projectId: projectRef.id }),
          limit: Math.max(1, Math.min(20, args.opts.limitPerTopic ?? 5)),
        },
        { db, ai },
      );
    } catch (error) {
      logEvent('warn', 'facts.search_failed', {
        projectId: projectRef.id,
        reason: isAppError(error)
          ? error.code
          : error instanceof Error
            ? error.name
            : 'unknown',
      });
    }

    if (passages.length === 0 && allowedIds && allowedIds.length > 0) {
      passages = await fallbackPassages(db, userId, allowedIds);
    }
    if (passages.length === 0) {
      continue;
    }

    try {
      const result = await ai.generate(
        {
          userId,
          purpose: 'facts.extract',
          projectId: projectRef.id,
        },
        {
          schema: factExtractAiSchema,
          system: buildFactExtractSystemPrompt(),
          parts: [
            {
              kind: 'text',
              text: buildFactExtractUserPrompt(topic, passages),
            },
          ],
          tier: 'lite',
          maxOutputTokens: 1400,
        },
      );
      const items = Array.isArray(result) ? result : result.facts;
      for (const rawItem of items) {
        const name = rawItem.name.trim();
        const quote = rawItem.quote.trim();
        const value =
          typeof rawItem.value === 'number'
            ? String(rawItem.value)
            : rawItem.value.trim();
        const unit = (rawItem.unit ?? '').trim();
        const documentId =
          (rawItem.documentId ?? rawItem.document_id ?? '').trim() || null;
        const pageNumber =
          typeof rawItem.page === 'number'
            ? rawItem.page
            : Number.parseInt(normalizeDigits(rawItem.page), 10);
        const page = Number.isInteger(pageNumber) && pageNumber >= 1 ? pageNumber : null;
        const candidate: FactCandidate = {
          name,
          value,
          unit,
          quote,
          documentId,
          page,
          section: rawItem.section ?? null,
        };
        const key = factKey({
          documentId: candidate.documentId,
          page: candidate.page,
          name: candidate.name,
          value: String(candidate.value),
          unit: candidate.unit ?? '',
          quote: candidate.quote,
        });
        if (seenAiFactKeys.has(key)) {
          continue;
        }
        seenAiFactKeys.add(key);
        aiFacts.push(candidate);
      }
    } catch (error) {
      logEvent('warn', 'facts.extract_failed', {
        projectId: projectRef.id,
        reason: isAppError(error)
          ? error.code
          : error instanceof Error
            ? error.name
            : 'unknown',
      });
    }
  }

  if (aiFacts.length === 0) {
    return [];
  }

  const existingRows = await db
    .select()
    .from(facts)
    .where(eq(facts.projectId, projectRef.id));
  const existingByKey = new Map(
    existingRows.map((row) => [
      factKey({
        documentId: row.documentId,
        page: row.page,
        name: row.name,
        value: row.value,
        unit: row.unit,
        quote: row.quote,
      }),
      row,
    ]),
  );

  const storedByKey = new Map<string, FactRowView>();
  const resultViews: FactRowView[] = [];

  for (const candidate of aiFacts) {
    const verification = await verifyFact(candidate, {
      db,
      userId,
      projectId: projectRef.id,
      product,
      models: args.opts.models,
      allowedDocumentIds: allowedIds,
      documentIds: args.opts.documentIds,
    });

    const documentId = verification.documentId;
    const page =
      verification.verified && verification.page
        ? verification.page
        : documentId
          ? candidate.page
          : null;
    const key = factKey({
      documentId,
      page,
      name: candidate.name,
      value: String(candidate.value),
      unit: candidate.unit ?? '',
      quote: candidate.quote,
    });
    const already = storedByKey.get(key);
    if (already) {
      resultViews.push(already);
      continue;
    }
    const existing = existingByKey.get(key);
    const now = new Date();
    if (existing) {
      const [updated] = await db
        .update(facts)
        .set({
          documentId,
          page,
          trust: verification.trust,
          verified: verification.verified,
          quote: candidate.quote,
          updatedAt: now,
        })
        .where(eq(facts.id, existing.id))
        .returning();
      if (updated) {
        const view = mapFactRow(updated);
        storedByKey.set(key, view);
        resultViews.push(view);
        continue;
      }
    }
    const [inserted] = await db
      .insert(facts)
      .values({
        id: crypto.randomUUID(),
        projectId: projectRef.id,
        documentId,
        page,
        name: candidate.name,
        value: String(candidate.value),
        unit: candidate.unit ?? '',
        quote: candidate.quote,
        trust: verification.trust,
        verified: verification.verified,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    if (inserted) {
      const view = mapFactRow(inserted);
      storedByKey.set(key, view);
      resultViews.push(view);
    }
  }

  return resultViews;
}

function normalizeFactListOptions(
  optionsInput?: ListFactsOptions | Db | null,
  maybeOptions?: ListFactsOptions | Db | null,
): { verified?: boolean; db?: Db } {
  const parse = (value: unknown): { verified?: boolean; db?: Db } => {
    if (isDbLike(value)) {
      return { db: value };
    }
    if (!isRecord(value)) {
      return {};
    }
    const result: { verified?: boolean; db?: Db } = {};
    if (typeof value.verified === 'boolean') {
      result.verified = value.verified;
    }
    if (isDbLike(value.db)) {
      result.db = value.db;
    }
    return result;
  };
  const a = parse(optionsInput);
  const b = parse(maybeOptions);
  return {
    verified: b.verified ?? a.verified,
    db: b.db ?? a.db,
  };
}

function normalizeFactValueKey(value: string): string {
  const norm = normalizeFactValue(value).replace(/,/g, '.');
  const numberValue = /^-?\d+(?:\.\d+)?$/.test(norm) ? Number(norm) : Number.NaN;
  if (Number.isFinite(numberValue)) {
    return `num:${numberValue}`;
  }
  return `str:${normalizeForComparison(value)}`;
}

export function detectFactConflicts(
  factList: readonly Pick<FactRowView, 'id' | 'name' | 'value' | 'verified'>[],
): FactConflictGroup[] {
  const groups = new Map<
    string,
    { name: string; factIds: string[]; valueKeys: Set<string>; values: string[]; valueSeen: Set<string> }
  >();
  for (const fact of factList) {
    if (!fact.verified) {
      continue;
    }
    const key = normalizeForComparison(fact.name);
    if (!key) {
      continue;
    }
    const group =
      groups.get(key) ??
      {
        name: fact.name,
        factIds: [],
        valueKeys: new Set<string>(),
        values: [],
        valueSeen: new Set<string>(),
      };
    group.factIds.push(fact.id);
    const valueKey = normalizeFactValueKey(fact.value);
    group.valueKeys.add(valueKey);
    if (!group.valueSeen.has(valueKey)) {
      group.valueSeen.add(valueKey);
      group.values.push(fact.value);
    }
    groups.set(key, group);
  }
  const conflicts: FactConflictGroup[] = [];
  for (const [key, group] of groups) {
    if (group.valueKeys.size > 1) {
      conflicts.push({
        key,
        name: group.name,
        factIds: group.factIds,
        values: group.values,
      });
    }
  }
  return conflicts;
}

export async function listFacts(
  projectId: string,
  optionsInput?: ListFactsOptions | Db | null,
  maybeOptions?: ListFactsOptions | Db | null,
): Promise<FactView[]> {
  const id = projectId.trim();
  if (!id) {
    return [];
  }
  const options = normalizeFactListOptions(optionsInput, maybeOptions);
  const db = options.db ?? (await getDb());
  const [projectRow] = await db
    .select({ userId: projects.userId })
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);
  if (!projectRow) {
    return [];
  }
  const conditions: SQL[] = [eq(facts.projectId, id)];
  if (options.verified !== undefined) {
    conditions.push(eq(facts.verified, options.verified));
  }
  const rows = await db
    .select({
      fact: facts,
      documentTitle: documents.title,
      documentJoinedId: documents.id,
    })
    .from(facts)
    .leftJoin(
      documents,
      and(
        eq(facts.documentId, documents.id),
        eq(documents.ownerId, projectRow.userId),
      ),
    )
    .where(and(...conditions))
    .orderBy(asc(facts.createdAt), asc(facts.id));

  const conflicts = detectFactConflicts(rows.map((row) => row.fact));
  const conflictByFactId = new Map<string, FactConflictGroup>();
  for (const conflict of conflicts) {
    for (const factId of conflict.factIds) {
      conflictByFactId.set(factId, conflict);
    }
  }

  return rows.map(({ fact, documentTitle, documentJoinedId }) => {
    const base = mapFactRow(fact);
    const ownedDocument = documentJoinedId !== null;
    const visibleDocumentId = ownedDocument ? fact.documentId : null;
    const visiblePage = ownedDocument ? fact.page : null;
    const conflict = conflictByFactId.get(fact.id);
    return {
      ...base,
      documentId: visibleDocumentId,
      page: visiblePage,
      documentTitle: documentTitle ?? null,
      documentUrl:
        visibleDocumentId && visiblePage
          ? `/api/documents/${encodeURIComponent(visibleDocumentId)}/file#page=${visiblePage}`
          : visibleDocumentId
            ? `/api/documents/${encodeURIComponent(visibleDocumentId)}/file`
            : null,
      conflict: Boolean(conflict),
      conflictWith: conflict
        ? conflict.factIds.filter((factId) => factId !== fact.id)
        : [],
      conflictValues: conflict ? conflict.values : [],
    };
  });
}

export type FactForAllowed = {
  id?: string;
  name?: string;
  value: string | number;
  unit?: string | null;
  verified?: boolean;
  conflict?: boolean;
};

export function factsToAllowed(
  factList: readonly FactForAllowed[],
): AllowedNumber[] {
  const verifiedFacts = factList.filter((fact) => fact.verified === true);
  const conflictGroups = new Map<string, Set<string>>();
  for (const fact of verifiedFacts) {
    const nameKey = normalizeForComparison(fact.name ?? '');
    if (!nameKey) {
      continue;
    }
    const values =
      conflictGroups.get(nameKey) ?? new Set<string>();
    values.add(normalizeFactValueKey(String(fact.value)));
    conflictGroups.set(nameKey, values);
  }

  const allowed: AllowedNumber[] = [];
  const seen = new Set<string>();
  for (const fact of verifiedFacts) {
    if (fact.conflict === true) {
      continue;
    }
    const nameKey = normalizeForComparison(fact.name ?? '');
    const values = nameKey ? conflictGroups.get(nameKey) : undefined;
    if (values && values.size > 1) {
      continue;
    }
    const normalizedValue = normalizeFactValue(fact.value).replace(/,/g, '.');
    const value = Number(normalizedValue);
    if (!Number.isFinite(value)) {
      continue;
    }
    const rawUnit = (fact.unit ?? '').trim();
    if (!rawUnit) {
      continue;
    }
    const canonicalUnit = normalizeUnit(rawUnit) ?? rawUnit;
    const key = `${canonicalUnit}:${value}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    allowed.push({ value, unit: canonicalUnit, source: 'fact' });
  }
  return allowed;
}

export async function resolveFactConflict(
  projectId: string,
  chosenFactId: string,
  optionsInput?: { db?: Db } | Db,
): Promise<FactView[]> {
  const opts = normalizeFactListOptions(optionsInput);
  const db = opts.db ?? (await getDb());
  const all = await listFacts(projectId, { db });
  const chosen = all.find((fact) => fact.id === chosenFactId);
  if (!chosen) {
    throw new AppError('not_found', 404);
  }
  if (!chosen.verified) {
    throw new AppError('bad_request', 400, { detail: 'fact_not_verified' });
  }
  const chosenKey = normalizeForComparison(chosen.name);
  const chosenValueKey = normalizeFactValueKey(chosen.value);
  const conflictingFacts = all.filter(
    (fact) =>
      fact.id !== chosen.id &&
      fact.verified &&
      normalizeForComparison(fact.name) === chosenKey &&
      normalizeFactValueKey(fact.value) !== chosenValueKey,
  );
  if (conflictingFacts.length === 0) {
    throw new AppError('bad_request', 400, { detail: 'no_fact_conflict' });
  }
  for (const fact of conflictingFacts) {
    await db
      .update(facts)
      .set({ verified: false, updatedAt: new Date() })
      .where(eq(facts.id, fact.id));
  }
  return listFacts(projectId, { db });
}

export function factsToRows(
  rowList: readonly (typeof facts.$inferSelect)[],
): FactRowView[] {
  return rowList.map(mapFactRow);
}
