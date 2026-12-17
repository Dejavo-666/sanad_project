import { z } from 'zod';
import type {
  DocumentSourceType,
  DocumentStatus,
  DocumentSuggestedMeta,
  TrustLevel,
  UserRole,
} from '@/db/schema';

export type { DocumentSourceType, DocumentStatus, DocumentSuggestedMeta };

export const DOCUMENT_SOURCE_TYPES = [
  'manufacturer',
  'standard',
  'professional',
  'user',
] as const satisfies readonly DocumentSourceType[];

export const DOCUMENT_STATUSES = [
  'pending',
  'processing',
  'ready',
  'failed',
] as const satisfies readonly DocumentStatus[];

export const DOCUMENTS_INGEST_JOB_TYPE = 'documents.ingest';

export const MAX_DOCUMENTS_FREE_PLAN = 50;
export const MAX_DOCUMENT_PAGES = 1_500;
export const MAX_DOCUMENT_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_QUOTE_CHARS = 400;

export const MAX_DOCUMENT_TITLE_CHARS = 200;
export const MAX_DOCUMENT_PUBLISHER_CHARS = 160;
export const MAX_DOCUMENT_MODELS = 30;
export const MAX_DOCUMENT_MODEL_CHARS = 80;

export const DOCUMENT_STAGE_KEYS = [
  'downloading',
  'reading',
  'indexing',
] as const;

export type DocumentStageKey = (typeof DOCUMENT_STAGE_KEYS)[number];

export type DocumentErrorCode =
  | 'invalid_url'
  | 'ssrf_blocked'
  | 'robots_disallowed'
  | 'source_access_denied'
  | 'too_many_redirects'
  | 'fetch_timeout'
  | 'fetch_failed'
  | 'document_too_large'
  | 'unsupported_type'
  | 'too_many_pages'
  | 'pdf_password_protected'
  | 'pdf_corrupt'
  | 'empty_document'
  | 'document_limit_reached'
  | 'internal';

export type DocumentIngestMeta = {
  title?: string | null;
  publisher?: string | null;
  models?: string[];
  language?: string | null;
  projectId?: string | null;
  sourceType?: DocumentSourceType;
  actorRole?: UserRole;
};

export type DocumentView = {
  id: string;
  title: string;
  publisher: string | null;
  sourceType: DocumentSourceType;
  sourceUrl: string | null;
  uploadId: string | null;
  mime: string | null;
  models: string[];
  language: string | null;
  pages: number;
  status: DocumentStatus;
  errorCode: string | null;
  suggestedMeta: DocumentSuggestedMeta | null;
  unreadablePages: number[];
  hasFile: boolean;
  fileUrl: string | null;
  fits: boolean;
  createdAt: string;
  updatedAt: string;
};

export type DocumentPageView = {
  page: number;
  text: string;
};

export type DocumentDetailView = DocumentView & {
  extractedText: string | null;
};

export type IngestDocumentResult = {
  document: DocumentView;
  jobId: string | null;
  deduplicated: boolean;
  restarted: boolean;
};

export type Passage = {
  documentId: string;
  title: string;
  sourceType: DocumentSourceType;
  pageFrom: number;
  pageTo: number;
  section: string | null;
  text: string;
  score: number;
};

export type SearchPassagesInput = {
  query: string;
  documentIds?: string[];
  projectId?: string;
  models?: string[];
  limit?: number;
};

export type UpdateDocumentInput = {
  title?: string;
  publisher?: string | null;
  language?: string | null;
  models?: string[];
  acceptSuggestion?: boolean;
  dismissSuggestion?: boolean;
};

export function documentSourceToTrustLevel(
  sourceType: DocumentSourceType,
): TrustLevel {
  switch (sourceType) {
    case 'manufacturer':
      return 'manufacturer';
    case 'standard':
      return 'standard';
    case 'professional':
      return 'expert';
    case 'user':
      return 'user_document';
  }
}

export function getDocumentFileUrl(documentId: string, page?: number): string {
  const base = `/api/documents/${encodeURIComponent(documentId)}/file`;
  if (typeof page === 'number' && Number.isInteger(page) && page >= 1) {
    return `${base}#page=${page}`;
  }
  return base;
}

export function quote(text: string, maxLength: number = MAX_QUOTE_CHARS): string {
  const limit = Math.max(2, Math.floor(maxLength));
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= limit) {
    return cleaned;
  }

  const maxBody = limit - 1;
  const slice = cleaned.slice(0, maxBody);
  const lastSpace = slice.lastIndexOf(' ');
  const cut =
    lastSpace >= Math.floor(maxBody * 0.5)
      ? slice.slice(0, lastSpace)
      : slice;
  const trimmed = cut.replace(/[\s,;:.\-–—]+$/u, '').trim();
  const finalBody = trimmed.length > 0 ? trimmed : slice.trimEnd();
  return `${finalBody.slice(0, maxBody)}…`;
}

export function normalizeModelList(
  models: readonly string[] | undefined,
): string[] {
  if (!models || models.length === 0) {
    return [];
  }
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of models) {
    const cleaned = raw.replace(/\s+/g, ' ').trim().slice(0, MAX_DOCUMENT_MODEL_CHARS);
    if (cleaned.length === 0) {
      continue;
    }
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(cleaned);
    }
    if (out.length >= MAX_DOCUMENT_MODELS) {
      break;
    }
  }
  return out;
}

export function parseModelsCsv(raw: string): string[] {
  return normalizeModelList(
    raw
      .split(/[,;\n]+/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0),
  );
}

export function normalizeHostname(host: string): string {
  return host.trim().toLowerCase().replace(/\.+$/, '');
}

export function isHostUnderDomain(host: string, domain: string): boolean {
  const normalizedHost = normalizeHostname(host);
  const normalizedDomain = normalizeHostname(domain);
  if (normalizedHost.length === 0 || normalizedDomain.length === 0) {
    return false;
  }
  return (
    normalizedHost === normalizedDomain ||
    normalizedHost.endsWith(`.${normalizedDomain}`)
  );
}

export function matchManufacturerDomain(
  host: string,
  entries: readonly { domain: string; manufacturer: string }[],
): { domain: string; manufacturer: string } | null {
  let best: { domain: string; manufacturer: string } | null = null;
  let bestLen = -1;

  for (const entry of entries) {
    if (isHostUnderDomain(host, entry.domain)) {
      const normalized = normalizeHostname(entry.domain);
      if (normalized.length > bestLen) {
        best = { domain: normalized, manufacturer: entry.manufacturer };
        bestLen = normalized.length;
      }
    }
  }

  return best;
}

export const ingestDocumentBodySchema = z
  .object({
    uploadId: z.string().trim().min(1).max(100).optional(),
    url: z.string().trim().min(1).max(2048).optional(),
    title: z
      .string()
      .trim()
      .min(1)
      .max(MAX_DOCUMENT_TITLE_CHARS)
      .nullable()
      .optional(),
    publisher: z
      .string()
      .trim()
      .min(1)
      .max(MAX_DOCUMENT_PUBLISHER_CHARS)
      .nullable()
      .optional(),
    models: z
      .array(z.string().trim().min(1).max(MAX_DOCUMENT_MODEL_CHARS))
      .max(MAX_DOCUMENT_MODELS)
      .optional(),
    language: z.string().trim().min(2).max(16).nullable().optional(),
    projectId: z.string().trim().min(1).max(100).nullable().optional(),
  })
  .strict()
  .refine(
    (data) => Boolean(data.uploadId) !== Boolean(data.url),
    { message: 'Provide either uploadId or url, not both.' },
  );

export const updateDocumentBodySchema = z
  .object({
    title: z.string().trim().min(1).max(MAX_DOCUMENT_TITLE_CHARS).optional(),
    publisher: z
      .string()
      .trim()
      .max(MAX_DOCUMENT_PUBLISHER_CHARS)
      .nullable()
      .optional(),
    language: z.string().trim().min(2).max(16).nullable().optional(),
    models: z
      .array(z.string().trim().min(1).max(MAX_DOCUMENT_MODEL_CHARS))
      .max(MAX_DOCUMENT_MODELS)
      .optional(),
    acceptSuggestion: z.boolean().optional(),
    dismissSuggestion: z.boolean().optional(),
  })
  .strict();

export const searchPassagesBodySchema = z
  .object({
    query: z.string().trim().min(1).max(500),
    documentIds: z.array(z.string().trim().min(1).max(100)).max(100).optional(),
    projectId: z.string().trim().min(1).max(100).optional(),
    models: z
      .array(z.string().trim().min(1).max(MAX_DOCUMENT_MODEL_CHARS))
      .max(MAX_DOCUMENT_MODELS)
      .optional(),
    limit: z.number().int().min(1).max(50).optional(),
  })
  .strict();

export const searchPassagesQuerySchema = z
  .object({
    q: z.string().trim().min(1).max(500),
    projectId: z.string().trim().min(1).max(100).optional(),
    documentIds: z.union([z.string(), z.array(z.string())]).optional(),
    models: z.union([z.string(), z.array(z.string())]).optional(),
    limit: z.coerce.number().int().min(1).max(50).optional(),
  })
  .strict();

export const projectDocumentLinkSchema = z
  .object({
    documentId: z.string().trim().min(1).max(100),
  })
  .strict();

export const documentIngestJobPayloadSchema = z
  .object({
    documentId: z.string().trim().min(1).max(100),
  })
  .strict();
