// Pure fix-library types and helpers usable in browser and server; intentionally omits 'server-only'.
import { z } from 'zod';
import type {
  LocaleCode,
  RiskLevel,
  TrustLevel,
} from '@/db/schema';
import type { GuideContent } from '@/modules/guides/types';

export type {
  FixStatus,
  FixUseOutcome,
} from '@/db/schema';

export const FIX_PRIVACY_PURPOSE = 'fixes.privacy';
export const FIX_KEY_PURPOSE = 'fixes.key';
export const FIX_ADAPT_PURPOSE = 'fixes.adapt';
export const FIX_EMBED_PURPOSE = 'fixes.embed';
export const FIX_SEARCH_PURPOSE = 'fixes.search';
export const FIX_CAPTURE_JOB_TYPE = 'fixes.capture';

export const FIX_LIBRARY_MAX_CANDIDATES = 200;
export const FIX_DUPLICATE_SIMILARITY = 0.92;
export const FIX_SAME_MODEL_SIMILARITY = 0.8;
export const FIX_SAME_TYPE_SIMILARITY = 0.86;

export type FixView = {
  id: string;
  categorySlug: string | null;
  productType: string;
  manufacturer: string | null;
  modelKey: string | null;
  faultKey: string;
  symptoms: string[];
  topics: string[];
  locale: LocaleCode;
  content: GuideContent;
  riskLevel: RiskLevel;
  trust: TrustLevel;
  uses: number;
  solved: number;
  notSolved: number;
  status: 'active' | 'hidden' | 'review';
  version: number;
  createdAt: string;
  updatedAt: string;
};

export type FixCounts = {
  uses: number;
  solved: number;
  notSolved: number;
};

export type FixReportInput = {
  reason?: string | null;
  details?: string | null;
  note?: string | null;
};

export type FixCaptureOptions = {
  db?: import('@/db/client').Db;
  ai?: import('@/server/ai').Ai;
  userId?: string;
  now?: Date;
};

export type FixServiceOptions = {
  db?: import('@/db/client').Db;
  ai?: import('@/server/ai').Ai;
};

export type FixSearchOptions = FixServiceOptions & {
  limit?: number;
  includeInactive?: boolean;
};

/**
 * AWAN28281GB and "wan 28281 gb" give the same key: lower-case,
 * with spaces, dashes and dots removed.
 */
export function normalizeModelKey(
  manufacturer: string | null | undefined,
  model: string | null | undefined,
): string | null {
  const maker = typeof manufacturer === 'string' ? manufacturer.trim() : '';
  const modelText = typeof model === 'string' ? model.trim() : '';
  if (!maker || !modelText) {
    return null;
  }
  const combined = `${maker}${modelText}`
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u0660-\u0669]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x0660),
    )
    .replace(/[\u06f0-\u06f9]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x06f0),
    )
    .replace(/[\s\u00a0\u200b-\u200f\u202a-\u202e\u2060\ufeff]+/g, '')
    .replace(/[\-–—_.]+/g, '');
  return combined.length > 0 ? combined : null;
}

export const normalizeFixModelKey = normalizeModelKey;
export const buildModelKey = normalizeModelKey;

export function normalizeFixProductType(value: string | null | undefined): string {
  return (value ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function normalizeFixManufacturer(value: string | null | undefined): string {
  return normalizeFixProductType(value);
}

export const fixPrivacyOutputSchema = z.union([
  z.object({
    quotes: z.array(z.string().max(4000)).max(100).optional(),
    personal: z.array(z.string().max(4000)).max(100).optional(),
    spans: z.array(z.string().max(4000)).max(100).optional(),
    items: z.array(z.string().max(4000)).max(100).optional(),
  }),
  z.array(z.string().max(4000)).max(100),
]);

export type FixPrivacyOutput = z.infer<typeof fixPrivacyOutputSchema>;

export const fixKeyOutputSchema = z
  .object({
    productType: z.string().max(300).optional(),
    product_type: z.string().max(300).optional(),
    product: z.string().max(300).optional(),
    type: z.string().max(300).optional(),
    faultKey: z.string().max(600).optional(),
    fault_key: z.string().max(600).optional(),
    fault: z.string().max(600).optional(),
    key: z.string().max(600).optional(),
    symptoms: z
      .union([
        z.array(z.string().max(500)).max(30),
        z.string().max(2000),
      ])
      .optional(),
    signs: z
      .union([
        z.array(z.string().max(500)).max(30),
        z.string().max(2000),
      ])
      .optional(),
    symptom: z
      .union([
        z.array(z.string().max(500)).max(30),
        z.string().max(2000),
      ])
      .optional(),
  })
  .passthrough();

export type FixKeyOutput = z.infer<typeof fixKeyOutputSchema>;

export type FixKeyResult = {
  productType: string;
  faultKey: string;
  symptoms: string[];
};

export type FixAdaptPromptInput = {
  locale: LocaleCode;
  fix: FixView;
  product: unknown;
  project: {
    title?: string | null;
    goal?: string | null;
    kind?: string | null;
    categorySlug?: string | null;
  };
  measurements: readonly unknown[];
  facts: readonly unknown[];
  risk: unknown;
  country?: string | null;
  units?: string | null;
  experience?: string | null;
  doubt?: boolean;
};

export type FixLibraryContent = GuideContent;
