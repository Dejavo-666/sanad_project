// Pure claims types shared by browser components and server services; intentionally omits 'server-only'.
import type {
  DocumentSourceType,
  TrustLevel,
} from '@/db/schema';

export type { DocumentSourceType, TrustLevel };

export type FactCandidate = {
  name: string;
  value: string | number;
  unit?: string | null;
  quote: string;
  documentId: string | null;
  page: number | null;
  section?: string | null;
};

export type FactVerificationReason =
  | 'ok'
  | 'invalid_fact'
  | 'quote_too_short'
  | 'quote_not_found'
  | 'value_not_in_quote'
  | 'unit_not_in_quote'
  | 'unit_not_in_quote_or_heading'
  | 'model_mismatch'
  | 'document_not_found'
  | 'document_not_allowed'
  | 'page_not_found';

export type FactVerificationResult = {
  verified: boolean;
  ok: boolean;
  reason: FactVerificationReason;
  page: number | null;
  correctedPage: number | null;
  matchedPage: number | null;
  trust: TrustLevel;
  documentId: string | null;
  sourceType: DocumentSourceType | null;
  models: string[];
  checkedPages: number[];
};

export type FactRowView = {
  id: string;
  projectId: string;
  documentId: string | null;
  page: number | null;
  name: string;
  value: string;
  unit: string;
  quote: string;
  trust: TrustLevel;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
};

export type FactView = FactRowView & {
  documentTitle: string | null;
  documentUrl: string | null;
  conflict: boolean;
  conflictWith: string[];
  conflictValues: string[];
};

export type FactConflictGroup = {
  key: string;
  name: string;
  factIds: string[];
  values: string[];
};

export type ListFactsOptions = {
  verified?: boolean;
  db?: import('@/db/client').Db;
};

export type VerifyFactOptions = {
  db?: import('@/db/client').Db;
  userId?: string | null;
  projectId?: string | null;
  product?: unknown;
  models?: readonly string[];
  allowedDocumentIds?: readonly string[];
  documentIds?: readonly string[];
};

export type ExtractFactsOptions = VerifyFactOptions & {
  ai?: import('@/server/ai').Ai;
  limitPerTopic?: number;
};
