// Pure visual types, schemas and validation helpers shared by browser and server.
// Intentionally omits 'server-only'.
import { z } from '@/lib/zod';
import type {
  LocaleCode,
  VisualKind,
  VisualStatus,
} from '@/db/schema';
import {
  diagramSpecSchema,
  type DiagramSpec,
} from '@/lib/diagram-spec';
import { scanClaims, type AllowedNumber } from '@/modules/claims/scan';
import { normalizeDigits, normalizeUnit, sameValue } from '@/modules/claims/units';

export { diagramSpecSchema };
export type { DiagramSpec };
export type { LocaleCode, VisualKind, VisualStatus };

export const VISUAL_KINDS = [
  'annotated_photo',
  'manual_page',
  'diagram',
  'illustration',
] as const satisfies readonly VisualKind[];

export const VISUAL_STATUSES = ['pending', 'ready', 'failed'] as const satisfies readonly VisualStatus[];

export const VISUAL_PLAN_JOB_TYPE = 'visuals.plan';
export const VISUAL_ILLUSTRATE_JOB_TYPE = 'visuals.illustrate';
export const VISUAL_ILLUSTRATION_RATE_LIMIT = 30;
export const VISUAL_ILLUSTRATION_RATE_WINDOW_SECONDS = 60 * 60;
export const VISUAL_PLAN_PURPOSE = 'visuals.plan';
export const VISUAL_ILLUSTRATE_PURPOSE = 'visuals.illustrate';
export const VISUAL_CHECK_PURPOSE = 'visuals.check';

export const MAX_VISUALS_PER_STEP = 2;
export const MAX_ANNOTATED_MARKS = 6;
export const MAX_ILLUSTRATIONS_PER_GUIDE = 8;
export const INITIAL_VISUAL_STEP_COUNT = 3;

export const MIN_PHOTO_BOX_AREA_FRACTION = 0.015;
export const MAX_PHOTO_BOX_AREA_FRACTION = 0.9;
export const PHOTO_BOX_SCALE = 1000;

export const PHOTO_MARK_KINDS = [
  'part',
  'look_here',
  'danger',
  'direction',
] as const;
export type PhotoMarkKind = (typeof PHOTO_MARK_KINDS)[number];

/** Box in normalized 0-1000 coordinates, ordered [y0, x0, y1, x1]. */
export type PhotoBox = [number, number, number, number];

export type PhotoMark = {
  label: string;
  box: PhotoBox;
  kind: PhotoMarkKind;
};

export type AnnotatedPhotoSpec = {
  marks: PhotoMark[];
  hiddenMarks?: number[];
};

export type ManualPageSpec = {
  documentId: string;
  page: number;
  title?: string;
  mime?: string;
};

export type IllustrationCheck = {
  ok: boolean;
  matches: boolean;
  safe: boolean;
  hasText: boolean;
  reason: string;
};

export type IllustrationSpec = {
  brief: string;
  alt?: string;
  toolKey?: string;
  toolName?: string;
  locale?: LocaleCode;
  attempts?: number;
  check?: IllustrationCheck | null;
  errorCode?: string | null;
};

export type VisualSpec =
  | DiagramSpec
  | AnnotatedPhotoSpec
  | ManualPageSpec
  | IllustrationSpec
  | Record<string, unknown>;

export type VisualView = {
  id: string;
  projectId: string | null;
  guideId: string | null;
  stepKey: string | null;
  kind: VisualKind;
  uploadId: string | null;
  spec: VisualSpec;
  label: string | null;
  nameKey: string | null;
  status: VisualStatus;
  hiddenMarks: number[];
  imageUrl: string | null;
  thumbUrl: string | null;
  errorCode: string | null;
  createdAt: string;
  updatedAt: string;
};

export function isValidPhotoBox(value: unknown): value is PhotoBox {
  if (!Array.isArray(value) || value.length !== 4) {
    return false;
  }
  const [y0, x0, y1, x1] = value;
  if (
    typeof y0 !== 'number' ||
    typeof x0 !== 'number' ||
    typeof y1 !== 'number' ||
    typeof x1 !== 'number'
  ) {
    return false;
  }
  if (
    !Number.isFinite(y0) ||
    !Number.isFinite(x0) ||
    !Number.isFinite(y1) ||
    !Number.isFinite(x1)
  ) {
    return false;
  }
  if (
    y0 < 0 ||
    x0 < 0 ||
    y1 > PHOTO_BOX_SCALE ||
    x1 > PHOTO_BOX_SCALE
  ) {
    return false;
  }
  if (y1 <= y0 || x1 <= x0) {
    return false;
  }
  const areaFraction =
    ((y1 - y0) * (x1 - x0)) /
    (PHOTO_BOX_SCALE * PHOTO_BOX_SCALE);
  return (
    areaFraction >= MIN_PHOTO_BOX_AREA_FRACTION &&
    areaFraction <= MAX_PHOTO_BOX_AREA_FRACTION
  );
}

export const validatePhotoBox = isValidPhotoBox;
export const isPhotoBoxValid = isValidPhotoBox;
export const isValidMarkBox = isValidPhotoBox;

function normalizePhotoMarkKind(value: unknown): PhotoMarkKind | null {
  if (typeof value !== 'string') {
    return null;
  }
  const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (normalized === 'lookhere') {
    return 'look_here';
  }
  if ((PHOTO_MARK_KINDS as readonly string[]).includes(normalized)) {
    return normalized as PhotoMarkKind;
  }
  return null;
}

export const photoMarkSchema = z
  .object({
    label: z.string().trim().min(1).max(200),
    box: z
      .tuple([z.number().finite(), z.number().finite(), z.number().finite(), z.number().finite()])
      .refine((value) => isValidPhotoBox(value), {
        message: 'Photo mark box is outside the allowed range, upside down, too small or too large.',
      }),
    kind: z.enum(PHOTO_MARK_KINDS),
  })
  .strict();

export const photoMarksSchema = z
  .array(photoMarkSchema)
  .max(MAX_ANNOTATED_MARKS);

export function sanitizePhotoMarks(
  raw: unknown,
  maxMarks: number = MAX_ANNOTATED_MARKS,
): PhotoMark[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const limit = Math.max(
    0,
    Math.min(MAX_ANNOTATED_MARKS, Math.floor(maxMarks)),
  );
  const marks: PhotoMark[] = [];
  for (const entry of raw) {
    if (marks.length >= limit) {
      break;
    }
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      continue;
    }
    const record = entry as Record<string, unknown>;
    const label =
      typeof record.label === 'string' ? record.label.trim() : '';
    const kind = normalizePhotoMarkKind(record.kind);
    const rawBox = record.box;
    if (!label || !kind || !Array.isArray(rawBox) || rawBox.length !== 4) {
      continue;
    }
    const boxValues = rawBox.map((item) => {
      if (typeof item === 'number') {
        return item;
      }
      if (typeof item === 'string' && item.trim().length > 0) {
        const normalized = normalizeDigits(item.trim())
          .normalize('NFKC')
          .replace(/\u066b/g, '.')
          .replace(',', '.');
        return Number(normalized);
      }
      return Number.NaN;
    });
    if (!isValidPhotoBox(boxValues)) {
      continue;
    }
    marks.push({
      label: label.slice(0, 200),
      box: [...boxValues] as PhotoBox,
      kind,
    });
  }
  return marks;
}

export const sanitizeMarks = sanitizePhotoMarks;
export const normalizePhotoMarks = sanitizePhotoMarks;
export const filterPhotoMarks = sanitizePhotoMarks;

export function validatePhotoMarks(raw: unknown): PhotoMark[] {
  return sanitizePhotoMarks(raw);
}

export type DiagramNumberSourceKind = 'fact' | 'measurement' | 'calculation';

export type DiagramNumberSource = {
  id: string;
  kind: DiagramNumberSourceKind;
  value: number;
  unit: string;
};

export type DiagramSourceInput =
  | readonly (DiagramNumberSource | AllowedNumber)[]
  | {
      sources?: readonly DiagramNumberSource[];
      facts?: readonly unknown[];
      measurements?: readonly unknown[];
      calculations?: readonly unknown[];
      allowed?: readonly AllowedNumber[];
    }
  | null
  | undefined;

export type DiagramValidationIssue = {
  code:
    | 'invalid_spec'
    | 'unknown_source'
    | 'source_value_mismatch'
    | 'unsourced_number';
  path: string;
  message: string;
  text?: string;
};

export type DiagramValidationResult = {
  ok: boolean;
  valid: boolean;
  issues: DiagramValidationIssue[];
  errors: DiagramValidationIssue[];
};

function parseNumericValue(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value !== 'string') {
    return null;
  }
  const normalized = normalizeDigits(value)
    .normalize('NFKC')
    .replace(/\s+/g, '')
    .replace(/[٠-٩]/g, (digit) =>
      String(digit.charCodeAt(0) - '٠'.charCodeAt(0)),
    )
    .replace(/[۰-۹]/g, (digit) =>
      String(digit.charCodeAt(0) - '۰'.charCodeAt(0)),
    )
    .replace(/\u066b/g, '.');
  const cleaned = /^-?[0-9]{1,3}(?:,[0-9]{3})+(?:\.[0-9]+)?$/.test(normalized)
    ? normalized.replace(/,/g, '')
    : normalized.replace(',', '.');
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : null;
}

function normalizeSourceUnit(unit: unknown): string {
  const raw = typeof unit === 'string' ? unit.trim() : '';
  if (!raw) {
    return '';
  }
  return normalizeUnit(raw) ?? raw;
}

export function normalizeDiagramSources(
  input: DiagramSourceInput,
): DiagramNumberSource[] {
  if (!input) {
    return [];
  }
  const result: DiagramNumberSource[] = [];
  const seen = new Set<string>();
  const add = (
    id: unknown,
    kind: DiagramNumberSourceKind,
    value: unknown,
    unit: unknown,
  ) => {
    if (typeof id !== 'string' || id.trim().length === 0) {
      return;
    }
    const numeric = parseNumericValue(value);
    if (numeric === null) {
      return;
    }
    const normalizedUnit = normalizeSourceUnit(unit) || 'unitless';
    const key = `${kind}:${id}:${normalizedUnit}:${numeric}`;
    if (seen.has(key)) {
      return;
    }
    seen.add(key);
    result.push({
      id: id.trim(),
      kind,
      value: numeric,
      unit: normalizedUnit,
    });
  };

  if (Array.isArray(input)) {
    for (const entry of input) {
      if (typeof entry !== 'object' || entry === null) {
        continue;
      }
      const record = entry as unknown as Record<string, unknown>;
      const kind =
        record.kind === 'fact' ||
        record.kind === 'measurement' ||
        record.kind === 'calculation'
          ? record.kind
          : null;
      if (kind) {
        add(record.id, kind, record.value, record.unit);
      } else if (typeof record.source === 'string') {
        const sourceKind: DiagramNumberSourceKind =
          record.source === 'fact'
            ? 'fact'
            : record.source === 'calculated' || record.source === 'calculation'
              ? 'calculation'
              : 'measurement';
        const explicitId =
          typeof record.id === 'string'
            ? record.id
            : typeof record.name === 'string'
              ? record.name
              : `allowed-${result.length}`;
        add(explicitId, sourceKind, record.value, record.unit);
      }
    }
    return result;
  }

  if (typeof input !== 'object') {
    return [];
  }
  const record = input as {
    sources?: readonly DiagramNumberSource[];
    facts?: readonly unknown[];
    measurements?: readonly unknown[];
    calculations?: readonly unknown[];
    allowed?: readonly AllowedNumber[];
  };
  if (Array.isArray(record.sources)) {
    for (const source of record.sources) {
      if (typeof source !== 'object' || source === null) {
        continue;
      }
      const sourceRecord = source as unknown as Record<string, unknown>;
      const kind =
        sourceRecord.kind === 'fact' ||
        sourceRecord.kind === 'measurement' ||
        sourceRecord.kind === 'calculation'
          ? sourceRecord.kind
          : null;
      if (kind) {
        add(sourceRecord.id, kind, sourceRecord.value, sourceRecord.unit);
      }
    }
  }
  if (Array.isArray(record.facts)) {
    for (const fact of record.facts) {
      if (typeof fact !== 'object' || fact === null) {
        continue;
      }
      const factRecord = fact as Record<string, unknown>;
      if (factRecord.verified === false) {
        continue;
      }
      add(factRecord.id, 'fact', factRecord.value, factRecord.unit);
    }
  }
  if (Array.isArray(record.measurements)) {
    for (const measurement of record.measurements) {
      if (typeof measurement !== 'object' || measurement === null) {
        continue;
      }
      const measurementRecord = measurement as Record<string, unknown>;
      add(
        measurementRecord.id,
        'measurement',
        measurementRecord.value,
        measurementRecord.unit,
      );
    }
  }
  if (Array.isArray(record.calculations)) {
    for (const calculation of record.calculations) {
      if (typeof calculation !== 'object' || calculation === null) {
        continue;
      }
      const calculationRecord = calculation as Record<string, unknown>;
      add(
        calculationRecord.id,
        'calculation',
        calculationRecord.value,
        calculationRecord.unit,
      );
    }
  }
  if (Array.isArray(record.allowed)) {
    for (const allowed of record.allowed) {
      if (typeof allowed !== 'object' || allowed === null) {
        continue;
      }
      const allowedRecord = allowed as unknown as Record<string, unknown>;
      const kind: DiagramNumberSourceKind =
        allowedRecord.source === 'fact'
          ? 'fact'
          : allowedRecord.source === 'calculated'
            ? 'calculation'
            : 'measurement';
      const explicitId =
        typeof allowedRecord.id === 'string'
          ? allowedRecord.id
          : typeof allowedRecord.name === 'string'
            ? allowedRecord.name
            : `allowed-${result.length}`;
      add(explicitId, kind, allowedRecord.value, allowedRecord.unit);
    }
  }
  return result;
}

function allowedNumbersFromSources(
  sources: readonly DiagramNumberSource[],
): AllowedNumber[] {
  const allowed: AllowedNumber[] = [];
  const seen = new Set<string>();
  for (const source of sources) {
    const unit = normalizeUnit(source.unit) ?? source.unit;
    if (!unit || !Number.isFinite(source.value)) {
      continue;
    }
    const key = `${unit}:${source.value}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    allowed.push({
      value: source.value,
      unit,
      source:
        source.kind === 'fact'
          ? 'fact'
          : source.kind === 'calculation'
            ? 'calculated'
            : 'user',
    });
  }
  return allowed;
}

function normalizeFallbackUnit(unit: string): string {
  // Keep letter case here: SI prefixes are case-sensitive (mF vs MF), and
  // unknown units are compared by exact spelling after micro-sign folding.
  return unit
    .normalize('NFKC')
    .replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g, '')
    .replace(/[µμ]/g, 'u')
    .replace(/\s+/g, '');
}

function sameNumberAndUnit(
  value: number,
  unit: string,
  source: DiagramNumberSource,
): boolean {
  const normalizedUnit = normalizeUnit(unit);
  const sourceUnit = normalizeUnit(source.unit);
  if (normalizedUnit && sourceUnit) {
    return sameValue(
      { value, unit: normalizedUnit },
      { value: source.value, unit: sourceUnit },
    );
  }
  if (normalizedUnit || sourceUnit) {
    return false;
  }
  const fallbackUnit = normalizeFallbackUnit(unit);
  const fallbackSourceUnit = normalizeFallbackUnit(source.unit);
  if (
    !fallbackUnit ||
    !fallbackSourceUnit ||
    fallbackUnit !== fallbackSourceUnit
  ) {
    return false;
  }
  const diff = Math.abs(value - source.value);
  if (diff <= 1e-9) {
    return true;
  }
  const scale = Math.max(Math.abs(value), Math.abs(source.value));
  return scale > 0 && diff / scale <= 0.01;
}

function scanDiagramClaimsText(
  text: string,
  allowed: readonly AllowedNumber[],
) {
  // Diagram labels are rendered literally, so braces cannot protect a number.
  return scanClaims(text.replace(/[{}]/g, ' '), [...allowed]);
}

function collectDiagramTexts(
  spec: Exclude<DiagramSpec, { type: 'compare' }>,
  basePath: string,
): Array<{ path: string; text: string }> {
  const fields: Array<{ path: string; text: string }> = [];
  const push = (path: string, text: unknown) => {
    if (typeof text === 'string' && text.trim().length > 0) {
      fields.push({ path, text });
    }
  };
  switch (spec.type) {
    case 'flow':
      spec.nodes.forEach((node, index) => push(`${basePath}nodes[${index}].label`, node.label));
      spec.edges.forEach((edge, index) => push(`${basePath}edges[${index}].label`, edge.label));
      break;
    case 'assembly':
      spec.parts.forEach((part, index) => {
        push(`${basePath}parts[${index}].label`, part.label);
        push(`${basePath}parts[${index}].note`, part.note);
      });
      break;
    case 'section':
      spec.layers.forEach((layer, index) => push(`${basePath}layers[${index}].label`, layer.label));
      break;
    case 'dimension':
      spec.sides.forEach((side, index) => push(`${basePath}sides[${index}].label`, side.label));
      break;
    case 'sequence':
      spec.boxes.forEach((box, index) => push(`${basePath}boxes[${index}].label`, box.label));
      break;
  }
  for (const [id, note] of Object.entries(spec.notes ?? {})) {
    push(`${basePath}notes.${id}`, note);
  }
  return fields;
}

function validateSingleDiagram(
  spec: Exclude<DiagramSpec, { type: 'compare' }>,
  basePath: string,
  sources: readonly DiagramNumberSource[],
  allowed: readonly AllowedNumber[],
  issues: DiagramValidationIssue[],
): void {
  if (spec.type === 'dimension') {
    spec.sides.forEach((side, index) => {
      const path = `${basePath}sides[${index}]`;
      if (!side.source || !side.source.id || !side.source.kind) {
        issues.push({
          code: 'unknown_source',
          path,
          message: 'Diagram dimension has no source.',
        });
        return;
      }
      const candidates = sources.filter(
        (source) =>
          source.kind === side.source.kind && source.id === side.source.id,
      );
      if (candidates.length === 0) {
        issues.push({
          code: 'unknown_source',
          path,
          message: `Diagram dimension source ${side.source.kind}:${side.source.id} was not found.`,
        });
        return;
      }
      if (
        !candidates.some((source) =>
          sameNumberAndUnit(side.value, side.unit, source),
        )
      ) {
        issues.push({
          code: 'source_value_mismatch',
          path,
          message: `Diagram dimension value ${side.value} ${side.unit} does not match its source.`,
        });
      }
    });
  }

  for (const field of collectDiagramTexts(spec, basePath)) {
    const hits = scanDiagramClaimsText(field.text, allowed);
    for (const hit of hits) {
      issues.push({
        code: 'unsourced_number',
        path: field.path,
        message: `Diagram text contains an unsourced number "${hit.text}".`,
        text: hit.text,
      });
    }
  }
}

export function validateDiagramSpec(
  specInput: unknown,
  sourceInput: DiagramSourceInput = undefined,
): DiagramValidationResult {
  const parsed = diagramSpecSchema.safeParse(specInput);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => ({
      code: 'invalid_spec' as const,
      path: issue.path.join('.') || '(root)',
      message: issue.message,
    }));
    return { ok: false, valid: false, issues, errors: issues };
  }
  const sources = normalizeDiagramSources(sourceInput);
  const allowed = allowedNumbersFromSources(sources);
  const issues: DiagramValidationIssue[] = [];
  if (parsed.data.type === 'compare') {
    validateSingleDiagram(parsed.data.right, 'right.', sources, allowed, issues);
    validateSingleDiagram(parsed.data.wrong, 'wrong.', sources, allowed, issues);
    const hits = scanDiagramClaimsText(parsed.data.reason, allowed);
    for (const hit of hits) {
      issues.push({
        code: 'unsourced_number',
        path: 'reason',
        message: `Diagram reason contains an unsourced number "${hit.text}".`,
        text: hit.text,
      });
    }
    for (const [id, note] of Object.entries(parsed.data.notes ?? {})) {
      const noteHits = scanDiagramClaimsText(note, allowed);
      for (const hit of noteHits) {
        issues.push({
          code: 'unsourced_number',
          path: `notes.${id}`,
          message: `Diagram note contains an unsourced number "${hit.text}".`,
          text: hit.text,
        });
      }
    }
  } else {
    validateSingleDiagram(parsed.data, '', sources, allowed, issues);
  }
  const ok = issues.length === 0;
  return { ok, valid: ok, issues, errors: issues };
}

export const validateDiagramClaims = validateDiagramSpec;
export const checkDiagramSpec = validateDiagramSpec;
export const checkDiagramNumbers = validateDiagramSpec;
export const validateDiagramForSources = validateDiagramSpec;

export function buildToolPictureNameKey(toolKey: string, toolName: string): string {
  const cleanKey = toolKey.trim().toLowerCase().replace(/\s+/g, '_');
  const cleanName = toolName.trim().toLowerCase().replace(/\s+/g, ' ');
  return `tool:${cleanKey}|${cleanName}`;
}

export const toolPictureNameKey = buildToolPictureNameKey;

const markBoxInputSchema = z
  .array(z.union([z.number(), z.string()]))
  .optional();

const aiPhotoMarkSchema = z
  .object({
    label: z.string(),
    box: markBoxInputSchema,
    kind: z.string(),
  })
  .passthrough();

const aiDiagramValueSchema = z
  .object({ type: z.string() })
  .passthrough();

const aiVisualItemSchema = z
  .object({
    stepKey: z.string().optional(),
    step_key: z.string().optional(),
    step: z.string().optional(),
    kind: z.string(),
    uploadId: z.string().nullable().optional(),
    upload_id: z.string().nullable().optional(),
    photoId: z.string().nullable().optional(),
    photo_id: z.string().nullable().optional(),
    marks: z.array(aiPhotoMarkSchema).nullable().optional(),
    documentId: z.string().nullable().optional(),
    document_id: z.string().nullable().optional(),
    page: z.union([z.number(), z.string()]).nullable().optional(),
    pageNumber: z.union([z.number(), z.string()]).nullable().optional(),
    diagram: aiDiagramValueSchema.nullable().optional(),
    spec: aiDiagramValueSchema.nullable().optional(),
    brief: z.string().nullable().optional(),
    prompt: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    alt: z.string().nullable().optional(),
    label: z.string().nullable().optional(),
  })
  .passthrough();

const aiPlanStepSchema = z
  .object({
    stepKey: z.string().optional(),
    step_key: z.string().optional(),
    visuals: z.array(aiVisualItemSchema).nullable().optional(),
    items: z.array(aiVisualItemSchema).nullable().optional(),
    pictures: z.array(aiVisualItemSchema).nullable().optional(),
  })
  .passthrough();

export const visualsPlanResponseSchema = z.union([
  z
    .object({
      steps: z.array(aiPlanStepSchema).optional(),
    })
    .passthrough(),
  z
    .object({
      items: z.array(aiVisualItemSchema).optional(),
    })
    .passthrough(),
  z.array(aiVisualItemSchema),
]);

export type VisualsPlanResponse = z.infer<typeof visualsPlanResponseSchema>;

export const visualCheckResponseSchema = z
  .object({
    ok: z.boolean().optional(),
    good: z.boolean().optional(),
    pass: z.boolean().optional(),
    passed: z.boolean().optional(),
    accepted: z.boolean().optional(),
    valid: z.boolean().optional(),
    matches: z.boolean().optional(),
    match: z.boolean().optional(),
    safe: z.boolean().optional(),
    isSafe: z.boolean().optional(),
    unsafe: z.boolean().optional(),
    wrong: z.boolean().optional(),
    hasText: z.boolean().optional(),
    containsText: z.boolean().optional(),
    has_text: z.boolean().optional(),
    contains_text: z.boolean().optional(),
    text: z.boolean().optional(),
    reason: z.string().optional(),
  })
  .passthrough();

export type VisualCheckResponse = z.infer<typeof visualCheckResponseSchema>;

export function normalizeIllustrationCheck(
  raw: unknown,
): IllustrationCheck {
  const record =
    typeof raw === 'object' && raw !== null && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  const bool = (key: string): boolean | undefined => {
    const value = record[key];
    return typeof value === 'boolean' ? value : undefined;
  };
  const readBooleanAliases = (
    keys: readonly string[],
  ): { present: boolean; value: boolean | undefined; invalid: boolean } => {
    let present = false;
    let value: boolean | undefined;
    let invalid = false;
    for (const key of keys) {
      if (!(key in record) || record[key] === undefined) {
        continue;
      }
      present = true;
      const rawValue = record[key];
      if (typeof rawValue !== 'boolean') {
        invalid = true;
        continue;
      }
      if (value === undefined) {
        value = rawValue;
      } else if (value !== rawValue) {
        invalid = true;
      }
    }
    return { present, value, invalid };
  };

  const matchesField = readBooleanAliases([
    'matches',
    'match',
    'matchesBrief',
    'matches_brief',
  ]);
  const safeField = readBooleanAliases(['safe', 'isSafe']);
  const hasTextField = readBooleanAliases([
    'hasText',
    'containsText',
    'has_text',
    'contains_text',
    'text',
    'has_text_or_numbers',
  ]);

  const ok = bool('ok');
  const good = bool('good');
  const pass = bool('pass');
  const passed = bool('passed');
  const accepted = bool('accepted');
  const valid = bool('valid');
  const unsafe = bool('unsafe');
  const wrong = bool('wrong');
  const reason =
    typeof record.reason === 'string'
      ? record.reason.trim()
      : typeof record.message === 'string'
        ? record.message.trim()
        : '';

  const matchesConfirmed =
    matchesField.present &&
    !matchesField.invalid &&
    matchesField.value === true;
  const safeConfirmed =
    safeField.present &&
    !safeField.invalid &&
    safeField.value === true &&
    unsafe !== true &&
    wrong !== true;
  const hasTextConfirmedFalse =
    hasTextField.present &&
    !hasTextField.invalid &&
    hasTextField.value === false;

  const explicitFailure =
    ok === false ||
    good === false ||
    pass === false ||
    passed === false ||
    accepted === false ||
    valid === false ||
    matchesField.value === false ||
    safeField.value === false ||
    hasTextField.value === true ||
    matchesField.invalid ||
    safeField.invalid ||
    hasTextField.invalid ||
    unsafe === true ||
    wrong === true;

  const effectivePass =
    !explicitFailure &&
    matchesConfirmed &&
    safeConfirmed &&
    hasTextConfirmedFalse;
  const hasText = hasTextField.invalid || hasTextField.value === true;

  return {
    ok: effectivePass,
    matches: matchesConfirmed,
    safe: safeConfirmed,
    hasText,
    reason:
      reason ||
      (effectivePass ? '' : 'Illustration did not pass the safety and match check.'),
  };
}

export const visualsPlanJobPayloadSchema = z
  .object({
    projectId: z.string().trim().min(1).max(200),
    guideId: z.string().trim().min(1).max(200),
    stepKey: z.string().trim().min(1).max(200).optional(),
    stepKeys: z.array(z.string().trim().min(1).max(200)).max(25).optional(),
    mode: z.enum(['initial', 'step', 'all']).optional(),
    autoIllustrate: z.boolean().optional(),
  })
  .strict();

export type VisualsPlanJobPayload = z.infer<typeof visualsPlanJobPayloadSchema>;

export const visualsIllustrateJobPayloadSchema = z
  .object({
    projectId: z.string().trim().min(1).max(200).optional(),
    guideId: z.string().trim().min(1).max(200).optional(),
    stepKey: z.string().trim().min(1).max(200).optional(),
    visualId: z.string().trim().min(1).max(200).optional(),
    toolKey: z.string().trim().min(1).max(200).optional(),
    toolName: z.string().trim().min(1).max(300).optional(),
    locale: z.enum(['en', 'ar']).optional(),
  })
  .strict()
  .refine(
    (value) =>
      Boolean(value.visualId) ||
      Boolean(value.toolKey && value.toolName) ||
      Boolean(value.projectId && value.guideId && value.stepKey),
    { message: 'Provide a visualId, a step, or a tool picture request.' },
  );

export type VisualsIllustrateJobPayload = z.infer<
  typeof visualsIllustrateJobPayloadSchema
>;

export const visualHideMarkBodySchema = z
  .object({
    visualId: z.string().trim().min(1).max(200),
    markIndex: z.number().int().min(0).max(100).optional(),
    index: z.number().int().min(0).max(100).optional(),
  })
  .passthrough();

export const visualsPostBodySchema = z
  .object({
    action: z.string().trim().min(1).max(80).optional(),
    guideId: z.string().trim().min(1).max(200).optional(),
    stepKey: z.string().trim().min(1).max(200).optional(),
    stepKeys: z.array(z.string().trim().min(1).max(200)).max(25).optional(),
    mode: z.enum(['initial', 'step', 'all']).optional(),
    visualId: z.string().trim().min(1).max(200).optional(),
    markIndex: z.number().int().min(0).max(100).optional(),
    index: z.number().int().min(0).max(100).optional(),
    brief: z.string().trim().max(2000).optional(),
    alt: z.string().trim().max(500).optional(),
    toolKey: z.string().trim().min(1).max(200).optional(),
    toolName: z.string().trim().min(1).max(300).optional(),
  })
  .passthrough();

export type VisualsPostBody = z.infer<typeof visualsPostBodySchema>;
