// Pure regional types, schemas and helpers; usable in browser and server.
import { z } from '@/lib/zod';
import type {
  LocalizedText,
  LocaleCode,
  UnitsSystem,
} from '@/db/schema';
import type { PriceNoteStatus, SupplierStatus } from '@/db/schema';
import type { EmergencyInfo } from '@/modules/safety/types';

export type RegionCertainty = 'official' | 'reported' | 'general';

export type RegionSource = {
  title: string;
  url: string;
};

export type RegionStatementMeta = {
  source: RegionSource | null;
  checkedOn: string;
  certainty: RegionCertainty;
};

export type RegionNote = RegionStatementMeta & {
  text: string;
  textAr?: string;
};

export type RegionElectricity = RegionStatementMeta & {
  voltage: number | null;
  frequency: number | null;
  plugTypes: string[];
  notes: string;
  notesAr?: string;
};

export type RegionAuthority = RegionStatementMeta & {
  name: string;
  role: string;
  roleAr?: string;
  url: string | null;
};

export type RegionLicensedWork = RegionStatementMeta & {
  work: string;
  workAr?: string;
  rule: string;
  ruleAr?: string;
  ruleIds: string[];
};

export type RegionLocalTerm = RegionStatementMeta & {
  key: string;
  en: string;
  ar: string;
  local: string[];
};

export type RegionCurrencyInfo = {
  code: string;
  symbol: string;
  minorUnits: number;
  name: LocalizedText;
};

export type RegionPack = {
  country: string;
  code: string | null;
  name: LocalizedText;
  known: boolean;
  currency: string;
  currencyInfo: RegionCurrencyInfo;
  languages: string[];
  units: UnitsSystem;
  electricity: RegionElectricity;
  emergency: EmergencyInfo;
  climateNotes: RegionNote[];
  waterNotes: RegionNote[];
  buildingPractices: RegionNote[];
  agricultureNotes: RegionNote[];
  authorities: RegionAuthority[];
  licensedWork: RegionLicensedWork[];
  localTerms: RegionLocalTerm[];
  notice: LocalizedText | null;
};

export type SupplierView = {
  id: string;
  country: string;
  city: string | null;
  name: string;
  categories: string[];
  url: string | null;
  phone: string | null;
  status: SupplierStatus;
  isOwn: boolean;
  waitingForApproval: boolean;
  addedBy: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PriceNoteView = {
  id: string;
  country: string;
  item: string;
  amount: number;
  amountMinor: number;
  currency: string;
  shop: string | null;
  source: string | null;
  status: PriceNoteStatus;
  notedOn: string;
  createdAt: string;
  updatedAt: string;
  isOwn: boolean;
  waitingForApproval: boolean;
};

export type RegionReportView = {
  id: string;
  country: string;
  statementKey: string;
  message: string;
  createdAt: string;
};

export type SupplierSearchView = {
  id: string;
  country: string;
  city: string | null;
  item: string;
  query: string;
  answer: import('@/modules/manual-search/types').ManualSearchAnswer;
  links: import('@/modules/manual-search/types').ManualSearchLinkView[];
  expiresAt: string;
  createdAt: string;
};

export type RegionTranslationChecks = {
  sourceGuideId: string;
  untranslatedPaths: string[];
};

const localizedTextSchema = z.object({
  en: z.string(),
  ar: z.string(),
});

const regionStatementMetaSchema = z.object({
  source: z
    .object({
      title: z.string().trim().min(1),
      url: z.string().url(),
    })
    .nullable(),
  checkedOn: z.string(),
  certainty: z.enum(['official', 'reported', 'general']),
});

export const regionNoteSchema = regionStatementMetaSchema.extend({
  text: z.string(),
  textAr: z.string().optional(),
});

export const regionElectricitySchema = regionStatementMetaSchema.extend({
  voltage: z.number().nullable(),
  frequency: z.number().nullable(),
  plugTypes: z.array(z.string()),
  notes: z.string(),
  notesAr: z.string().optional(),
});

export const regionAuthoritySchema = regionStatementMetaSchema.extend({
  name: z.string(),
  role: z.string(),
  roleAr: z.string().optional(),
  url: z.string().url().nullable(),
});

export const regionLicensedWorkSchema = regionStatementMetaSchema.extend({
  work: z.string(),
  workAr: z.string().optional(),
  rule: z.string(),
  ruleAr: z.string().optional(),
  ruleIds: z.array(z.string()),
});

export const regionLocalTermSchema = regionStatementMetaSchema.extend({
  key: z.string(),
  en: z.string(),
  ar: z.string(),
  local: z.array(z.string()),
});

export const regionPackFileSchema = z.object({
  country: z.string(),
  name: localizedTextSchema,
  currency: z.string(),
  languages: z.array(z.string()),
  units: z.enum(['metric', 'imperial']),
  electricity: regionElectricitySchema,
  emergency: z.unknown().nullable().optional(),
  climateNotes: z.array(regionNoteSchema).default([]),
  waterNotes: z.array(regionNoteSchema).default([]),
  buildingPractices: z.array(regionNoteSchema).default([]),
  agricultureNotes: z.array(regionNoteSchema).default([]),
  authorities: z.array(regionAuthoritySchema).default([]),
  licensedWork: z.array(regionLicensedWorkSchema).default([]),
  localTerms: z.array(regionLocalTermSchema).default([]),
});

const categoriesInputSchema = z.union([
  z.array(z.string().trim().min(1).max(80)).max(30),
  z.string().max(500),
]);

export const supplierInputSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    city: z
      .string()
      .trim()
      .max(100)
      .transform((value) => (value.length === 0 ? null : value))
      .nullable()
      .optional(),
    country: z.string().trim().max(2).optional(),
    categories: categoriesInputSchema.optional(),
    sells: categoriesInputSchema.optional(),
    whatTheySell: categoriesInputSchema.optional(),
    url: z
      .string()
      .trim()
      .max(2048)
      .transform((value) => (value.length === 0 ? null : value))
      .nullable()
      .optional(),
    phone: z
      .string()
      .trim()
      .max(40)
      .transform((value) => (value.length === 0 ? null : value))
      .nullable()
      .optional(),
  })
  .strict();

export type SupplierInput = z.infer<typeof supplierInputSchema>;

export const priceNoteInputSchema = z
  .object({
    item: z.string().trim().min(1).max(200),
    amount: z.union([z.string().trim().min(1).max(40), z.number().finite()]),
    currency: z.string().trim().min(3).max(3),
    shop: z.string().trim().max(200).optional(),
    source: z.string().trim().max(200).optional(),
    notedOn: z.string().trim().max(40).optional(),
    country: z.string().trim().max(2).optional(),
  })
  .strict();

export type PriceNoteInput = z.infer<typeof priceNoteInputSchema>;

export const regionReportInputSchema = z
  .object({
    country: z.string().trim().max(2).optional(),
    statementKey: z.string().trim().min(1).max(200),
    message: z.string().trim().min(1).max(2000),
  })
  .strict();

export type RegionReportInput = z.infer<typeof regionReportInputSchema>;

export const supplierSearchInputSchema = z
  .object({
    item: z.string().trim().min(1).max(200),
    city: z
      .string()
      .trim()
      .max(100)
      .transform((value) => (value.length === 0 ? null : value))
      .nullable()
      .optional(),
    country: z.string().trim().max(2).optional(),
  })
  .strict();

export type SupplierSearchInput = z.infer<typeof supplierSearchInputSchema>;

export const translateGuideBodySchema = z
  .object({
    projectId: z.string().trim().min(1).max(200),
    targetLocale: z.enum(['en', 'ar']),
  })
  .strict();

export type TranslateGuideBody = z.infer<typeof translateGuideBodySchema>;

export const translateGuideJobPayloadSchema = z
  .object({
    projectId: z.string().trim().min(1).max(200),
    targetLocale: z.enum(['en', 'ar']),
    sourceGuideId: z.string().trim().min(1).max(200).optional(),
  })
  .strict();

export type TranslateGuideJobPayload = z.infer<
  typeof translateGuideJobPayloadSchema
>;

export const translationResultSchema = z.record(z.string(), z.string());

export const translationFieldInputSchema = z.object({
  paths: z.record(z.string(), z.string()),
});

export const supplierSearchJobPayloadSchema = supplierSearchInputSchema.extend({
  country: z.string().trim().min(2).max(2),
});

export type SupplierSearchJobPayload = z.infer<
  typeof supplierSearchJobPayloadSchema
>;

export const regionsCleanupJobPayloadSchema = z.object({}).strict();
export type RegionsCleanupJobPayload = z.infer<
  typeof regionsCleanupJobPayloadSchema
>;

export const adminRegionalPatchSchema = z
  .object({
    kind: z.enum(['supplier', 'price']),
    id: z.string().trim().min(1).max(200),
    status: z.enum(['approved', 'rejected']),
  })
  .strict();

export type AdminRegionalPatch = z.infer<typeof adminRegionalPatchSchema>;

export const supplierListQuerySchema = z
  .object({
    country: z.string().trim().max(2).optional(),
    city: z.string().trim().max(100).optional(),
    category: z.string().trim().max(100).optional(),
  })
  .strict();

export const priceListQuerySchema = z
  .object({
    item: z.string().trim().max(200).optional(),
    country: z.string().trim().max(2).optional(),
  })
  .strict();

export const translateRateLimit = {
  limit: 10,
  windowSeconds: 24 * 60 * 60,
} as const;

export const SUPPLIER_SEARCH_RATE_LIMIT = 5;
export const SUPPLIER_SEARCH_RATE_WINDOW_SECONDS = 24 * 60 * 60;
export const REGIONS_CLEANUP_JOB_TYPE = 'regions.cleanup';
export const REGIONS_TRANSLATE_JOB_TYPE = 'regions.translate-guide';
export const REGIONS_SUPPLIER_SEARCH_JOB_TYPE = 'regions.supplier-search';
export const REGIONS_TRANSLATE_PURPOSE = 'regions.translate';
export const REGIONS_SUPPLIER_SEARCH_PURPOSE = 'regions.suppliers';

export type { LocaleCode, PriceNoteStatus, SupplierStatus, UnitsSystem };
