import 'server-only';
import type { Db } from '@/db/client';
import { parseStoredGuideContent } from '@/modules/guides/compose';
import type { GuideContent } from '@/modules/guides/types';

export type AdminFixOptions = { db?: Db; now?: Date };

export type AdminFixRow = {
  id: string;
  productType: string;
  manufacturer: string | null;
  faultKey: string;
  categorySlug: string | null;
  riskLevel: string;
  trust: string;
  status: string;
  version: number;
  uses: number;
  solved: number;
  notSolved: number;
  reportCount: number;
  updatedAt: string;
  openCaseId: string | null;
};

export type FixVersionRow = {
  version: number;
  content: GuideContent;
  note: string | null;
  editedBy: string | null;
  createdAt: string;
};

export type FixCheckIssue = {
  code: 'not_editable' | 'privacy' | 'claims' | 'safety' | 'raw_code';
  path: string;
  message: string;
};

export function normalizeFixAdminOptions(
  value?: AdminFixOptions | Db | null,
): AdminFixOptions {
  if (
    value &&
    typeof value === 'object' &&
    'select' in value &&
    typeof (value as { select?: unknown }).select === 'function'
  ) {
    return { db: value as Db };
  }
  return value ?? {};
}

export function parseFixContent(raw: unknown): GuideContent {
  return parseStoredGuideContent(raw);
}

export function fixRowToAdminRow(
  row: {
    id: string;
    productType: string;
    manufacturer: string | null;
    faultKey: string;
    categorySlug: string | null;
    riskLevel: string;
    trust: string;
    status: string;
    version: number;
    uses: number;
    solved: number;
    notSolved: number;
    updatedAt: Date;
  },
  reportCount: number = 0,
): AdminFixRow {
  return {
    id: row.id,
    productType: row.productType,
    manufacturer: row.manufacturer,
    faultKey: row.faultKey,
    categorySlug: row.categorySlug,
    riskLevel: row.riskLevel,
    trust: row.trust,
    status: row.status,
    version: row.version,
    uses: row.uses,
    solved: row.solved,
    notSolved: row.notSolved,
    reportCount,
    updatedAt: row.updatedAt.toISOString(),
    openCaseId: null,
  };
}
