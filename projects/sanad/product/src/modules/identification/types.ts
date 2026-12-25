// Pure types and schemas usable in both browser and server; intentionally omits 'server-only'.
import { z } from '@/lib/zod';
import type { IdentificationStatus, LocaleCode } from '@/db/schema';

export const IDENTIFICATION_JOB_TYPE = 'identification.run';
export const IDENTIFY_READ_PURPOSE = 'identify.read';
export const IDENTIFY_MATCH_PURPOSE = 'identify.match';
export const IDENTIFICATION_RATE_LIMIT = 30;
export const IDENTIFICATION_RATE_WINDOW_SECONDS = 60 * 60;

export const ATTRIBUTE_KEYS = [
  'category',
  'manufacturer',
  'brand',
  'model',
  'generation',
  'serial',
  'engineCode',
  'engineType',
  'material',
  'dimension',
  'thread',
  'connection',
  'fastener',
  'component',
  'tool',
  'region',
  'other',
] as const;
export type AttributeKey = (typeof ATTRIBUTE_KEYS)[number];

export const ATTRIBUTE_BASES = [
  'read_from_label',
  'seen_in_photo',
  'user_said',
  'measured',
  'inferred',
] as const;
export type AttributeBasis = (typeof ATTRIBUTE_BASES)[number];

export const LABEL_CODE_KINDS = [
  'model',
  'serial',
  'part',
  'engine',
  'rating',
  'standard',
  'unknown',
] as const;
export type LabelCodeKind = (typeof LABEL_CODE_KINDS)[number];

export const LABEL_LEGIBILITY = ['clear', 'partly'] as const;
export type LabelLegibility = (typeof LABEL_LEGIBILITY)[number];

export const NEEDED_METHODS = ['photo', 'measurement', 'text'] as const;
export type NeededMethod = (typeof NEEDED_METHODS)[number];

export const FAULT_LIKELIHOODS = ['high', 'medium', 'low'] as const;
export type FaultLikelihood = (typeof FAULT_LIKELIHOODS)[number];

export const identificationReadLabelCodeSchema = z.object({
  text: z.string().max(1000),
  kind: z.enum(LABEL_CODE_KINDS),
  legible: z.enum(LABEL_LEGIBILITY),
});

export const identificationReadLabelSchema = z.object({
  uploadIndex: z.number().int().min(0).max(1000),
  lines: z.array(z.string().max(2000)).max(200),
  codes: z.array(identificationReadLabelCodeSchema).max(200),
});

export const identificationReadVisibleSchema = z.object({
  uploadIndex: z.number().int().min(0).max(1000),
  observations: z.array(z.string().max(2000)).max(100),
});

export const identificationReadSchema = z.object({
  labels: z.array(identificationReadLabelSchema).max(50),
  visible: z.array(identificationReadVisibleSchema).max(50),
});

export type IdentificationReadLabelCode = z.infer<
  typeof identificationReadLabelCodeSchema
>;
export type IdentificationReadLabel = z.infer<
  typeof identificationReadLabelSchema
>;
export type IdentificationReadVisible = z.infer<
  typeof identificationReadVisibleSchema
>;
export type IdentificationRead = z.infer<typeof identificationReadSchema>;

export const identificationAttributeSchema = z.object({
  key: z.enum(ATTRIBUTE_KEYS),
  label: z.string().max(500),
  value: z.string().max(2000),
  confidence: z.number().min(0).max(100),
  basis: z.enum(ATTRIBUTE_BASES),
  evidence: z.string().max(4000),
  uploadIndex: z.number().int().min(0).nullable().optional(),
  estimate: z.boolean().optional(),
});

export const identificationCandidateSchema = z.object({
  name: z.string().max(500),
  confidence: z.number().min(0).max(100),
  reasons: z.array(z.string().max(2000)).max(50),
  against: z.array(z.string().max(2000)).max(50),
});

export const identificationFaultSchema = z.object({
  fault: z.string().max(1000),
  likelihood: z.enum(FAULT_LIKELIHOODS),
  signs: z.array(z.string().max(1000)).max(50),
});

export const identificationNeededSchema = z.object({
  what: z.string().max(1000),
  why: z.string().max(2000),
  how: z.enum(NEEDED_METHODS),
  example: z.string().max(2000),
  separates: z.array(z.string().max(1000)).max(50),
});

export const identificationResultSchema = z.object({
  itemType: z.string().max(500),
  attributes: z.array(identificationAttributeSchema).max(100),
  candidates: z.array(identificationCandidateSchema).max(20),
  possibleFaults: z.array(identificationFaultSchema).max(30),
  needed: z.array(identificationNeededSchema).max(20),
  enoughToProceed: z.boolean(),
  reasonIfNot: z.string().max(2000).nullable(),
  safetyNow: z.string().max(2000).nullable(),
  confirmedWithDoubt: z.boolean().optional(),
  selectedCandidate: z.string().max(500).nullable().optional(),
});

export type IdentificationAttribute = z.infer<
  typeof identificationAttributeSchema
>;
export type IdentificationCandidate = z.infer<
  typeof identificationCandidateSchema
>;
export type IdentificationFault = z.infer<typeof identificationFaultSchema>;
export type IdentificationNeeded = z.infer<typeof identificationNeededSchema>;
export type IdentificationResult = z.infer<typeof identificationResultSchema>;

export const identificationJobPayloadSchema = z.object({
  projectId: z.string().trim().min(1).max(200),
  locale: z.enum(['en', 'ar']).optional(),
  text: z.string().max(5000).optional(),
  uploadIds: z.array(z.string().trim().min(1)).max(20).optional(),
});

export type IdentificationJobPayload = z.infer<
  typeof identificationJobPayloadSchema
>;

export type IdentificationInput = {
  text?: string;
  uploadIds?: readonly string[];
  locale?: LocaleCode;
};

export type IdentificationJobResult = {
  identificationId: string;
  projectId: string;
  version: number;
  status: IdentificationStatus;
  result: IdentificationResult;
};

export type ConfirmedProduct = {
  itemType: string;
  manufacturer: string | null;
  model: string | null;
  engineCode: string | null;
  attributes: IdentificationAttribute[];
  doubt: boolean;
  searchTerms: string[];
};

export type IdentificationRecordView = {
  id: string;
  projectId: string;
  version: number;
  status: IdentificationStatus;
  result: IdentificationResult;
  confirmedByUserAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MeasurementSourceValue = 'user' | 'photo';

export type MeasurementInput = {
  id?: string;
  name: string;
  value: number | string;
  unit?: string;
  source?: MeasurementSourceValue;
};

export type MeasurementView = {
  id: string;
  projectId: string;
  name: string;
  value: number;
  unit: string;
  source: MeasurementSourceValue;
  howTo: string;
  howToMeasure: string;
  createdAt: string;
  updatedAt: string;
};

export type MeasurementAttributeInput = MeasurementInput & {
  createdAt?: string | Date;
  updatedAt?: string | Date;
};

export const identifyBodySchema = z
  .object({
    text: z.string().max(5000).optional(),
    uploadIds: z.array(z.string().trim().min(1)).max(20).optional(),
  })
  .strict()
  .optional();

export const attributeCorrectionSchema = z
  .object({
    key: z.enum(ATTRIBUTE_KEYS).optional(),
    label: z.string().max(500).optional(),
    value: z.string().max(2000),
  })
  .passthrough();

export const confirmIdentificationBodySchema = z
  .object({
    candidateName: z.string().max(500).optional(),
    candidateIndex: z.number().int().min(0).max(20).optional(),
    selectedCandidate: z.string().max(500).optional(),
    attributes: z.array(attributeCorrectionSchema).max(100).optional(),
    editedAttributes: z.array(attributeCorrectionSchema).max(100).optional(),
    corrections: z.array(attributeCorrectionSchema).max(100).optional(),
    confirmedWithDoubt: z.boolean().optional(),
    confirmAnyway: z.boolean().optional(),
    doubt: z.boolean().optional(),
  })
  .passthrough()
  .optional();

export const measurementCreateSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    value: z.union([z.number(), z.string().trim().min(1).max(80)]),
    unit: z.string().trim().max(40).optional(),
    source: z.enum(['user', 'photo']).optional(),
  })
  .strict();

export const measurementDeleteBodySchema = z
  .object({
    id: z.string().trim().min(1).max(200).optional(),
    measurementId: z.string().trim().min(1).max(200).optional(),
  })
  .passthrough()
  .optional();

export type IdentifyBody = z.infer<typeof identifyBodySchema>;
export type ConfirmIdentificationBody = z.infer<
  typeof confirmIdentificationBodySchema
>;
export type MeasurementCreateBody = z.infer<typeof measurementCreateSchema>;
