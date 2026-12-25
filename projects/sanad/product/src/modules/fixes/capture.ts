import 'server-only';
import crypto from 'node:crypto';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { getDb, type Db } from '@/db/client';
import {
  documents,
  facts,
  fixLibrary,
  fixLibraryUses,
  guides,
  identifications,
  manufacturerDomains,
  projectDocuments,
  projectEvents,
  projectRecords,
  projects,
  projectUploads,
  uploads,
  userProfiles,
  visuals,
} from '@/db/schema';
import { toSearchVector } from '@/db/text';
import {
  collectGuideTextFields,
  setGuideValueAtPath,
} from '@/modules/guides/checks';
import { parseStoredGuideContent } from '@/modules/guides/compose';
import type { GuideContent } from '@/modules/guides/types';
import {
  getConfirmedProduct,
  listMeasurements,
} from '@/modules/identification/service';
import { scanClaims, maskClaims } from '@/modules/claims/scan';
import { getRiskLevelNow } from '@/modules/safety/service';
import { maxRiskLevel } from '@/modules/safety/types';
import type { MeasurementView } from '@/modules/identification/types';
import {
  aiStatus,
  createAi,
  type Ai,
} from '@/server/ai';
import { enqueueJob, registerJob, type JobHandle } from '@/server/jobs';
import { logEvent } from '@/server/log';
import { fixMeaningSimilarity, hasUnresolvedGuideChecks } from './find';
import {
  buildFixKeySystemPrompt,
  buildFixKeyUserPrompt,
  buildFixPrivacySystemPrompt,
  buildFixPrivacyUserPrompt,
} from './prompts';
import {
  FIX_CAPTURE_JOB_TYPE,
  FIX_DUPLICATE_SIMILARITY,
  FIX_EMBED_PURPOSE,
  FIX_KEY_PURPOSE,
  FIX_PRIVACY_PURPOSE,
  fixKeyOutputSchema,
  fixPrivacyOutputSchema,
  normalizeFixProductType,
  normalizeModelKey,
  type FixCaptureOptions,
  type FixKeyResult,
  type FixView,
} from './types';
import type { GuideReadyListener } from '@/modules/guides/reuse';

const fixCapturePayloadSchema = z
  .object({
    guideId: z.string().trim().min(1).max(200),
    projectId: z.string().trim().max(200).optional(),
  })
  .passthrough();

export type FixCaptureJobPayload = z.infer<typeof fixCapturePayloadSchema>;

type GlobalWithFixDeps = typeof globalThis & {
  __sanadFixJobDeps__?: FixCaptureOptions | null;
  __sanadActiveTestDb__?: Db | null;
};

export function setFixJobDepsForTests(deps: FixCaptureOptions | null): void {
  const store = globalThis as GlobalWithFixDeps;
  store.__sanadFixJobDeps__ = deps;
}

export const setFixesJobDepsForTests = setFixJobDepsForTests;
export const setFixLibraryJobDepsForTests = setFixJobDepsForTests;

function getFixJobDeps(): FixCaptureOptions {
  const store = globalThis as GlobalWithFixDeps;
  return {
    ...(store.__sanadFixJobDeps__ ?? {}),
    ...(store.__sanadActiveTestDb__ ? { db: store.__sanadActiveTestDb__ } : {}),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const captureLocks = new Map<string, Promise<void>>();

async function withCaptureLock<T>(
  key: string,
  task: () => Promise<T>,
): Promise<T> {
  const previous = captureLocks.get(key) ?? Promise.resolve();
  const run = previous.catch(() => undefined).then(task);
  const settled = run.then(
    () => undefined,
    () => undefined,
  );
  captureLocks.set(key, settled);
  try {
    return await run;
  } finally {
    if (captureLocks.get(key) === settled) {
      captureLocks.delete(key);
    }
  }
}

function resolveAiWithDb(db: Db, ai?: Ai): Ai | null {
  if (ai) {
    return ai;
  }
  const status = aiStatus();
  if (!status.available) {
    return null;
  }
  return createAi({ db });
}

function resolveCaptureAi(db: Db, opts: FixCaptureOptions): Ai | null {
  if (opts.ai) {
    return opts.ai;
  }
  return resolveAiWithDb(db);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeQuotedSpans(raw: unknown): string[] | null {
  const output = fixPrivacyOutputSchema.safeParse(raw);
  if (!output.success) {
    return null;
  }
  const lists: unknown[] = Array.isArray(output.data)
    ? [output.data]
    : [
        output.data.quotes,
        output.data.personal,
        output.data.spans,
        output.data.items,
      ];
  const seen = new Set<string>();
  const spans: string[] = [];
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (typeof item !== 'string') continue;
      const trimmed = item.trim();
      if (trimmed.length < 2 || seen.has(trimmed)) continue;
      seen.add(trimmed);
      spans.push(trimmed);
    }
  }
  return spans;
}

function normalizeKeyOutput(raw: unknown): FixKeyResult {
  const parsed = fixKeyOutputSchema.safeParse(raw);
  const record = isRecord(raw) ? raw : {};
  const data = parsed.success ? parsed.data : {};
  const pick = (...values: unknown[]): string => {
    for (const value of values) {
      if (typeof value === 'string' && value.trim().length > 0) {
        return value.trim();
      }
    }
    return '';
  };
  const productType = pick(
    data.productType,
    data.product_type,
    record.productType,
    record.product_type,
    record.product,
    record.type,
  );
  const faultKey = pick(
    data.faultKey,
    data.fault_key,
    record.faultKey,
    record.fault_key,
    record.fault,
    record.key,
  );
  const rawSymptoms =
    data.symptoms ??
    record.symptoms ??
    record.signs ??
    record.symptom;
  let symptoms: string[] = [];
  if (Array.isArray(rawSymptoms)) {
    symptoms = rawSymptoms
      .map((item) =>
        typeof item === 'string'
          ? item.trim()
          : isRecord(item) && typeof item.text === 'string'
            ? item.text.trim()
            : '',
      )
      .filter((item) => item.length > 0);
  } else if (typeof rawSymptoms === 'string') {
    symptoms = rawSymptoms
      .split(/[\n,;،;]+/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }
  const uniqueSymptoms = Array.from(new Set(symptoms)).slice(0, 20);
  return {
    productType: productType.slice(0, 250),
    faultKey: faultKey.slice(0, 500),
    symptoms: uniqueSymptoms.map((item) => item.slice(0, 400)),
  };
}

function collectSerialValues(results: readonly unknown[]): string[] {
  const serials = new Set<string>();
  const addSerial = (raw: unknown): void => {
    if (typeof raw !== 'string' && typeof raw !== 'number') {
      return;
    }
    const serial = String(raw).trim();
    if (serial.length < 2) {
      return;
    }
    serials.add(serial);
    const compact = serial.replace(/[\s\-_.]+/g, '');
    if (compact.length >= 4 && compact !== serial) {
      serials.add(compact);
    }
  };
  const isSerialKey = (value: string): boolean =>
    /^(?:serial|serialnumber|serial_number|serial_no|s\/n|sn|vin|chassis|chassis_number|chassisnumber)$/i.test(
      value.trim(),
    ) || /\b(?:serial|vin|chassis)\b/i.test(value);
  const isSerialLabel = (value: string): boolean =>
    /serial|chassis|\bvin\b|s\/n/i.test(value) ||
    /تسلسل|سيريال|هيكل|شاسيه/.test(value);
  const visit = (value: unknown, depth = 0): void => {
    if (depth > 12 || value === null || value === undefined) {
      return;
    }
    if (Array.isArray(value)) {
      for (const item of value) {
        visit(item, depth + 1);
      }
      return;
    }
    if (!isRecord(value)) {
      return;
    }
    const key = typeof value.key === 'string' ? value.key : '';
    const label = typeof value.label === 'string' ? value.label : '';
    if (
      (isSerialKey(key) ||
        isSerialKey(label) ||
        isSerialLabel(label)) &&
      (typeof value.value === 'string' || typeof value.value === 'number')
    ) {
      addSerial(value.value);
    }
    for (const [childKey, child] of Object.entries(value)) {
      if (
        isSerialKey(childKey) &&
        (typeof child === 'string' || typeof child === 'number')
      ) {
        addSerial(child);
      }
      visit(child, depth + 1);
    }
  };
  for (const result of results) {
    visit(result);
  }
  return Array.from(serials);
}

function collectNoteStrings(value: unknown): string[] {
  const notes = new Set<string>();
  const noteKeys = new Set([
    'note',
    'notes',
    'reason',
    'outcomeNotes',
    'outcome_notes',
    'text',
    'problem',
    'solution',
    'cause',
    'doneBy',
    'details',
    'body',
    'comment',
    'description',
    'message',
    'title',
    'goal',
    'summary',
  ]);
  const collectStrings = (item: unknown, depth: number): void => {
    if (depth > 10 || item === null || item === undefined) {
      return;
    }
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (trimmed.length >= 2) {
        notes.add(trimmed);
      }
      return;
    }
    if (Array.isArray(item)) {
      for (const entry of item) {
        collectStrings(entry, depth + 1);
      }
      return;
    }
    if (isRecord(item)) {
      for (const child of Object.values(item)) {
        collectStrings(child, depth + 1);
      }
    }
  };
  const visit = (item: unknown, depth = 0): void => {
    if (depth > 8 || item === null || item === undefined) {
      return;
    }
    if (Array.isArray(item)) {
      for (const entry of item) {
        visit(entry, depth + 1);
      }
      return;
    }
    if (!isRecord(item)) {
      return;
    }
    for (const [key, child] of Object.entries(item)) {
      if (
        noteKeys.has(key) ||
        /note|comment|reason|description|message|details|body|problem|solution|cause|doneby/i.test(
          key,
        )
      ) {
        collectStrings(child, depth + 1);
      } else {
        visit(child, depth + 1);
      }
    }
  };
  visit(value);
  return Array.from(notes);
}

async function loadSensitiveData(
  db: Db,
  projectId: string,
  userId: string,
): Promise<{
  serials: string[];
  notes: string[];
  uploadRefs: string[];
  documentIds: string[];
}> {
  const [
    identificationRows,
    projectRows,
    eventRows,
    recordRows,
    uploadRows,
    userUploadRows,
    linkedDocs,
    ownerDocs,
    visualRows,
  ] = await Promise.all([
    db
      .select({ result: identifications.result })
      .from(identifications)
      .where(eq(identifications.projectId, projectId)),
    db
      .select({ title: projects.title, goal: projects.goal, outcomeNotes: projects.outcomeNotes })
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1),
    db
      .select({ data: projectEvents.data })
      .from(projectEvents)
      .where(eq(projectEvents.projectId, projectId)),
    db
      .select({ summary: projectRecords.summary })
      .from(projectRecords)
      .where(eq(projectRecords.projectId, projectId)),
    db
      .select({
        id: uploads.id,
        storageKey: uploads.storageKey,
        thumbKey: uploads.thumbKey,
        originalName: uploads.originalName,
      })
      .from(projectUploads)
      .innerJoin(uploads, eq(projectUploads.uploadId, uploads.id))
      .where(eq(projectUploads.projectId, projectId)),
    db
      .select({
        id: uploads.id,
        storageKey: uploads.storageKey,
        thumbKey: uploads.thumbKey,
        originalName: uploads.originalName,
      })
      .from(uploads)
      .where(eq(uploads.userId, userId)),
    db
      .select({ documentId: projectDocuments.documentId })
      .from(projectDocuments)
      .where(eq(projectDocuments.projectId, projectId)),
    db
      .select({
        id: documents.id,
        title: documents.title,
        sourceType: documents.sourceType,
        storageKey: documents.storageKey,
        uploadId: documents.uploadId,
      })
      .from(documents)
      .where(eq(documents.ownerId, userId)),
    db
      .select({ uploadId: visuals.uploadId, label: visuals.label })
      .from(visuals)
      .where(eq(visuals.projectId, projectId)),
  ]);

  const serials = collectSerialValues(identificationRows.map((row) => row.result));
  const notes = new Set<string>();
  const projectRow = projectRows[0];
  if (projectRow) {
    if (typeof projectRow.outcomeNotes === 'string' && projectRow.outcomeNotes.trim().length >= 2) {
      notes.add(projectRow.outcomeNotes.trim());
    }
    if (typeof projectRow.title === 'string' && projectRow.title.trim().length >= 4) {
      notes.add(projectRow.title.trim());
    }
    if (typeof projectRow.goal === 'string' && projectRow.goal.trim().length >= 8) {
      notes.add(projectRow.goal.trim());
    }
  }
  for (const row of eventRows) {
    for (const note of collectNoteStrings(row.data)) {
      notes.add(note);
    }
  }
  for (const row of recordRows) {
    for (const note of collectNoteStrings(row.summary)) {
      notes.add(note);
    }
  }
  const uploadRefs = new Set<string>();
  for (const row of [...uploadRows, ...userUploadRows]) {
    for (const value of [row.id, row.storageKey, row.thumbKey, row.originalName]) {
      if (typeof value === 'string' && value.trim().length >= 3) {
        uploadRefs.add(value.trim());
      }
    }
  }
  for (const row of visualRows) {
    if (typeof row.uploadId === 'string' && row.uploadId.trim().length >= 3) {
      uploadRefs.add(row.uploadId.trim());
    }
    if (typeof row.label === 'string' && row.label.trim().length >= 4) {
      notes.add(row.label.trim());
    }
  }
  const documentIds = new Set<string>();
  for (const row of linkedDocs) {
    if (row.documentId) {
      documentIds.add(row.documentId);
    }
  }
  for (const row of ownerDocs) {
    if (row.id) {
      documentIds.add(row.id);
    }
    if (
      (row.sourceType === 'user' || row.sourceType === 'professional') &&
      typeof row.title === 'string' &&
      row.title.trim().length >= 4
    ) {
      notes.add(row.title.trim());
    }
    for (const value of [row.storageKey, row.uploadId]) {
      if (typeof value === 'string' && value.trim().length >= 3) {
        uploadRefs.add(value.trim());
      }
    }
  }
  return {
    serials,
    notes: Array.from(notes).filter((value) => value.length >= 2),
    uploadRefs: Array.from(uploadRefs),
    documentIds: Array.from(documentIds),
  };
}

function stripUrls(text: string, allowedDomains: readonly string[]): string {
  const allowed = allowedDomains.map((domain) => domain.trim().toLowerCase()).filter(Boolean);
  const isAllowed = (host: string): boolean => {
    const lower = host.toLowerCase().replace(/^www\./, '');
    return allowed.some(
      (domain) =>
        lower === domain ||
        lower.endsWith(`.${domain}`) ||
        lower === domain.replace(/^www\./, ''),
    );
  };
  const cleanUrl = (raw: string): string => {
    const trimmed = raw.replace(/[.,;:!?]+$/g, '');
    const candidate = /^www\./i.test(trimmed)
      ? `https://${trimmed}`
      : trimmed.startsWith('//')
        ? `https:${trimmed}`
        : /^[a-z][a-z0-9+.-]*:/i.test(trimmed)
          ? trimmed
          : `https://${trimmed}`;
    try {
      const parsed = new URL(candidate);
      if (isAllowed(parsed.hostname)) {
        return raw;
      }
    } catch {
      // Invalid links are not kept.
    }
    return '';
  };
  const urlRe = /\b(?:https?:\/\/|ftp:\/\/|www\.)[^\s<>"')\]]+/gi;
  let result = text.replace(urlRe, cleanUrl);
  const protocolRelativeRe =
    /(?<!:)\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+(?::\d+)?(?:\/[^\s<>"')\]]*)?/gi;
  result = result.replace(protocolRelativeRe, cleanUrl);
  const bareDomainRe =
    /(?<![\p{L}\p{N}@._\/-])(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+[\p{L}]{2,24}(?::\d{1,5})?(?:\/[^\s<>"')\]]*)?/giu;
  result = result.replace(bareDomainRe, cleanUrl);
  return result;
}

function stripEmailsAndPhones(text: string): string {
  let result = text.replace(/mailto:[^\s<>"')\]]+/gi, '');
  result = result.replace(
    /[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}/gi,
    '',
  );
  const digit = '[0-9\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19]';
  const zero = '[0\u0660\u06F0\uFF10]';
  const digitAndSeparators =
    '[0-9\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19\\s().\\-\\uFF0D\\u060C\\u066B\\u066C\\u2010-\\u2015]';
  const separators = '[\\s.\\-\\uFF0D\\u2010-\\u2015]';
  const phonePatterns = [
    new RegExp(
      `(?<!${digit})(?:\\+|${zero}{2})${digit}${digitAndSeparators}{6,}${digit}(?!${digit})`,
      'g',
    ),
    new RegExp(
      `(?<!${digit})${zero}${digit}${digitAndSeparators}{6,}${digit}(?!${digit})`,
      'g',
    ),
    new RegExp(
      `(?<!${digit})\\(\\s*${digit}{2,5}\\s*\\)${separators}*${digit}{3,4}${separators}*${digit}{3,4}(?!${digit})`,
      'g',
    ),
    new RegExp(
      `(?<!${digit})${digit}{3}${separators}${digit}{3}${separators}${digit}{4}(?!${digit})`,
      'g',
    ),
    new RegExp(
      `(?<!${digit})${digit}{2,4}(?:${separators}${digit}{3,4}){2}(?!${digit})`,
      'g',
    ),
  ];
  const digitRe = new RegExp(digit, 'g');
  for (const pattern of phonePatterns) {
    result = result.replace(pattern, (match) => {
      const digits = match.match(digitRe)?.length ?? 0;
      return digits >= 7 ? '' : match;
    });
  }
  return result;
}

function foldDigitsToAscii(value: string): string {
  return value
    .replace(/[\u0660-\u0669]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x0660),
    )
    .replace(/[\u06F0-\u06F9]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x06F0),
    )
    .replace(/[\uFF10-\uFF19]/g, (digit) =>
      String(digit.charCodeAt(0) - 0xFF10),
    )
    .replace(/[\u066B\u060C\u066C\uFF0E]/g, '.');
}

const DIGIT_CLASSES: Readonly<Record<string, string>> = {
  '0': '[0\u0660\u06F0\uFF10]',
  '1': '[1\u0661\u06F1\uFF11]',
  '2': '[2\u0662\u06F2\uFF12]',
  '3': '[3\u0663\u06F3\uFF13]',
  '4': '[4\u0664\u06F4\uFF14]',
  '5': '[5\u0665\u06F5\uFF15]',
  '6': '[6\u0666\u06F6\uFF16]',
  '7': '[7\u0667\u06F7\uFF17]',
  '8': '[8\u0668\u06F8\uFF18]',
  '9': '[9\u0669\u06F9\uFF19]',
};

const DECIMAL_SEPARATOR_CLASS = '[.,\u066B\u060C\uFF0E\uFF0C]';
const NUMBER_LEFT_BOUNDARY = `(?<![\\p{L}\\p{N}.,\u066B\u060C\uFF0E\uFF0C])`;
const NUMBER_CONTINUATION_RIGHT_BOUNDARY = `(?![\\p{N}]|[.,\u066B\u060C\uFF0E\uFF0C][\\p{N}])`;
const NUMBER_BARE_RIGHT_BOUNDARY = `(?![\\p{L}\\p{N}]|[.,\u066B\u060C\uFF0E\uFF0C][\\p{N}])`;
const ZERO_FRACTION_SUFFIX = `(?:${DECIMAL_SEPARATOR_CLASS}[0\u0660\u06F0\uFF10]+)?`;

function localizedNumberPattern(valueText: string): string {
  return Array.from(valueText)
    .map((char) => {
      if (char in DIGIT_CLASSES) {
        return DIGIT_CLASSES[char];
      }
      if (char === '.') {
        return DECIMAL_SEPARATOR_CLASS;
      }
      return escapeRegExp(char);
    })
    .join('');
}

function measurementUnitPatterns(unitText: string): string[] {
  const normalized = unitText
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  const aliases: Record<string, string[]> = {
    mm: ['mm', 'millimet(?:er|re)s?', 'مم', 'ملم', 'مليمتر', 'ملليمتر'],
    cm: ['cm', 'centimet(?:er|re)s?', 'سم', 'سنتيمتر'],
    m: ['m', 'met(?:er|re)s?', 'متر', 'مترا', 'متراً'],
    in: ['in(?:ch(?:es)?)?', '"', '″', 'بوصة', 'إنش', 'انش'],
    inch: ['in(?:ch(?:es)?)?', '"', '″', 'بوصة', 'إنش', 'انش'],
    ft: ['ft', 'feet', 'foot', 'قدم'],
    nm: ['n\\s*[·.-]?\\s*m', 'newton[-\\s]?met(?:er|re)s?', 'نيوتن\\s*متر'],
    'n m': ['n\\s*[·.-]?\\s*m', 'newton[-\\s]?met(?:er|re)s?', 'نيوتن\\s*متر'],
    bar: ['bar', 'bars', 'بار'],
    psi: ['psi', 'psig?', 'رطل\\s*لكل\\s*بوصة\\s*مربعة'],
    v: ['v', 'volt', 'volts', 'فولت'],
    a: ['a', 'amp', 'amps', 'ampere', 'amperes', 'أمبير', 'امبير'],
    w: ['w', 'watt', 'watts', 'واط', 'وات'],
    l: ['l', 'litre', 'liter', 'litres', 'liters', 'لتر', 'ليتر'],
    ml: ['ml', 'millilit(?:er|re)s?', 'مل', 'مليلتر'],
    c: ['°?\\s*c', 'celsius', 'درجة\\s*مئوية', 'مئوية'],
    c2: ['°?\\s*c', 'celsius', 'درجة\\s*مئوية', 'مئوية'],
    '°c': ['°?\\s*c', 'celsius', 'درجة\\s*مئوية', 'مئوية'],
  };
  const base = unitText.trim();
  if (!base) {
    return [];
  }
  const fromAliases = aliases[normalized] ?? aliases[normalized.replace('°', '')] ?? [];
  return Array.from(
    new Set([escapeRegExp(base), escapeRegExp(base.toLowerCase()), ...fromAliases]),
  );
}

function maskMeasurementText(
  text: string,
  measurements: readonly MeasurementView[],
): string {
  let result = text;
  for (const measurement of measurements) {
    const numeric = Number(measurement.value);
    if (!Number.isFinite(numeric)) {
      continue;
    }
    const valueText = String(numeric);
    const unitText = (measurement.unit ?? '').trim();
    const unitPatterns = measurementUnitPatterns(unitText);
    const numberPattern =
      localizedNumberPattern(valueText) + ZERO_FRACTION_SUFFIX;
    if (unitPatterns.length > 0) {
      const pattern = new RegExp(
        `${NUMBER_LEFT_BOUNDARY}${numberPattern}${NUMBER_CONTINUATION_RIGHT_BOUNDARY}\\s*(?:${unitPatterns.join('|')})(?![\\p{L}\\p{N}])`,
        'giu',
      );
      result = result.replace(pattern, '{{check}}');
    }
    const barePattern = new RegExp(
      `${NUMBER_LEFT_BOUNDARY}${numberPattern}${NUMBER_BARE_RIGHT_BOUNDARY}`,
      'giu',
    );
    result = result.replace(barePattern, '{{check}}');
  }
  return result;
}

const WORD_CHAR_RE = /[\p{L}\p{N}]/u;
const ARABIC_LETTER_RE = /[\u0600-\u06FF]/u;
const ARABIC_JOINED_PREFIX = '(?:وال|بال|فال|كال|لل|ال|[وفبلك])';

/**
 * Removes every case-insensitive copy of a quoted span (a note, a fact quote, a
 * privacy quote). Whitespace in the span matches any run of whitespace. An edge of
 * the span that is a letter or digit must sit on a word boundary, so "ali" never
 * cuts "quality" and "seal" never cuts "sealant".
 */
function removeLiteralCaseInsensitive(text: string, literal: string): string {
  const trimmed = literal.replace(/\s+/g, ' ').trim();
  if (trimmed.length === 0) {
    return text;
  }
  const body = trimmed.split(' ').map(escapeRegExp).join('\\s+');
  const first = trimmed.charAt(0);
  const last = trimmed.charAt(trimmed.length - 1);
  // Arabic joins و ف ب ل ك and ال to the next word ("وعلي"), so a span that starts
  // with an Arabic letter may follow one of them and is still removed.
  const leftBoundary = ARABIC_LETTER_RE.test(first)
    ? `(?<=^|[^\\p{L}\\p{N}]|(?:^|[^\\p{L}\\p{N}])${ARABIC_JOINED_PREFIX})`
    : WORD_CHAR_RE.test(first)
      ? '(?<![\\p{L}\\p{N}])'
      : '';
  const rightBoundary = WORD_CHAR_RE.test(last) ? '(?![\\p{L}\\p{N}])' : '';
  return text.replace(
    new RegExp(`${leftBoundary}${body}${rightBoundary}`, 'giu'),
    '',
  );
}

function maskOutsideTokens(
  text: string,
  mapper: (part: string) => string,
): string {
  return text
    .split(/(\{\{[^{}]*\}\})/g)
    .map((part, index) => (index % 2 === 1 ? part : mapper(part)))
    .join('');
}

function cleanTextWithSensitive(
  text: string,
  sensitive: {
    serials: string[];
    notes: string[];
    factQuotes?: string[];
    factValues?: string[];
    uploadRefs: string[];
    documentIds: string[];
    measurements: readonly MeasurementView[];
    allowedDomains: readonly string[];
  },
): string {
  let result = text;
  for (const serial of sensitive.serials) {
    if (!serial) continue;
    result = maskOutsideTokens(result, (part) =>
      part.replace(new RegExp(escapeRegExp(serial), 'gi'), ''),
    );
  }
  for (const note of sensitive.notes) {
    if (!note) continue;
    result = maskOutsideTokens(result, (part) =>
      removeLiteralCaseInsensitive(part, note),
    );
  }
  for (const quote of sensitive.factQuotes ?? []) {
    if (!quote) continue;
    result = maskOutsideTokens(result, (part) =>
      removeLiteralCaseInsensitive(part, quote),
    );
  }
  for (const factValue of sensitive.factValues ?? []) {
    const trimmed = factValue.trim();
    if (trimmed.length === 0) continue;
    const folded = foldDigitsToAscii(trimmed);
    const numericFact = /^-?\d+(?:\.\d+)?$/.test(folded);
    const valueSource = localizedNumberPattern(folded);
    const valuePattern = numericFact
      ? new RegExp(
          `(?<![\\p{N}.,\u066B\u060C\uFF0E\uFF0C])${valueSource}${NUMBER_CONTINUATION_RIGHT_BOUNDARY}`,
          'giu',
        )
      : new RegExp(
          `(?<![\\p{L}\\p{N}])${valueSource}(?![\\p{L}\\p{N}])`,
          'giu',
        );
    result = maskOutsideTokens(result, (part) =>
      part.replace(valuePattern, '{{check}}'),
    );
  }
  for (const ref of sensitive.uploadRefs) {
    if (ref.length < 3) continue;
    result = maskOutsideTokens(result, (part) => part.split(ref).join(''));
  }
  for (const docId of sensitive.documentIds) {
    if (docId.length < 3) continue;
    result = maskOutsideTokens(result, (part) => part.split(docId).join(''));
  }
  result = maskOutsideTokens(result, (part) => {
    let next = part.replace(
      /\/(?:api\/)?(?:uploads|documents)\/[^\s<>"')\]]+/gi,
      '',
    );
    next = next.replace(/data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=]+/gi, '');
    next = stripEmailsAndPhones(next);
    next = stripUrls(next, sensitive.allowedDomains);
    next = maskMeasurementText(next, sensitive.measurements);
    return next;
  });
  return result;
}

function removeQuotesFromText(text: string, quotes: readonly string[]): string {
  let result = text;
  for (const quote of quotes) {
    if (!quote) continue;
    result = removeLiteralCaseInsensitive(result, quote);
  }
  return result;
}

function mapGuideText(
  content: GuideContent,
  mapper: (value: string) => string,
): GuideContent {
  const fields = collectGuideTextFields(content);
  for (const field of fields) {
    const next = mapper(field.value);
    if (next !== field.value) {
      setGuideValueAtPath(content, field.path, next);
    }
  }
  return content;
}

function replaceFactTokens(
  content: GuideContent,
  factNames: ReadonlyMap<string, string>,
): { content: GuideContent; topics: string[] } {
  const topics: string[] = [];
  const seen = new Set<string>();
  const next = mapGuideText(content, (text) => {
    return text.replace(/\{\{\s*fact\s*:\s*([^{}]+?)\s*\}\}/gi, (_match, rawId) => {
      const id = String(rawId ?? '').trim();
      const name = (factNames.get(id) ?? 'value').replace(/[{}]/g, '').trim() || 'value';
      if (!seen.has(name)) {
        seen.add(name);
        topics.push(name);
      }
      return `{{need:${name}}}`;
    });
  });
  for (const step of next.steps) {
    step.factIds = [];
  }
  next.sources = [];
  return { content: next, topics };
}

function projectDescription(project: {
  title: string;
  goal: string | null;
} | undefined | null): string {
  if (!project) return '';
  return [project.title, project.goal ?? '']
    .filter((part) => typeof part === 'string' && part.trim().length > 0)
    .join('\n')
    .trim();
}

function extractEmbeddingText(input: {
  productType: string;
  manufacturer: string | null;
  model: string | null;
  faultKey: string;
  symptoms: readonly string[];
}): string {
  const productModel = [input.manufacturer ?? '', input.model ?? '']
    .filter((part) => part.trim().length > 0)
    .join(' ');
  return [
    input.productType,
    productModel,
    input.faultKey,
    input.symptoms.join(', '),
  ].join(' | ');
}

function toFixView(row: typeof fixLibrary.$inferSelect): FixView {
  return {
    id: row.id,
    categorySlug: row.categorySlug,
    productType: row.productType,
    manufacturer: row.manufacturer,
    modelKey: row.modelKey,
    faultKey: row.faultKey,
    symptoms: Array.isArray(row.symptoms) ? row.symptoms : [],
    topics: Array.isArray(row.topics) ? row.topics : [],
    locale: row.locale,
    content: parseStoredGuideContent(row.content),
    riskLevel: row.riskLevel,
    trust: row.trust,
    uses: row.uses,
    solved: row.solved,
    notSolved: row.notSolved,
    status: row.status,
    version: row.version,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function recordFixReuse(input: {
  db: Db;
  fixId: string;
  projectId: string;
  guideId: string;
  now?: Date;
}): Promise<boolean> {
  const now = input.now ?? new Date();
  const [fixRow] = await input.db
    .select({ id: fixLibrary.id })
    .from(fixLibrary)
    .where(eq(fixLibrary.id, input.fixId))
    .limit(1);
  if (!fixRow) {
    return false;
  }
  return input.db.transaction(async (tx) => {
    const inserted = await tx
      .insert(fixLibraryUses)
      .values({
        id: crypto.randomUUID(),
        fixId: fixRow.id,
        projectId: input.projectId,
        guideId: input.guideId,
        outcome: null,
        createdAt: now,
      })
      .onConflictDoNothing()
      .returning({ id: fixLibraryUses.id });
    if (inserted.length === 0) {
      return false;
    }
    await tx
      .update(fixLibrary)
      .set({
        uses: sql`${fixLibrary.uses} + 1`,
        updatedAt: now,
      })
      .where(eq(fixLibrary.id, fixRow.id));
    return true;
  });
}

export async function captureFixFromGuide(
  guideId: string,
  options: FixCaptureOptions = {},
): Promise<FixView | null> {
  if (typeof guideId !== 'string' || guideId.trim().length === 0) {
    return null;
  }
  const store = globalThis as GlobalWithFixDeps;
  const db =
    options.db ??
    store.__sanadActiveTestDb__ ??
    (await getDb());
  const [guideRow] = await db
    .select()
    .from(guides)
    .where(eq(guides.id, guideId))
    .limit(1);
  if (!guideRow || guideRow.status !== 'ready') {
    return null;
  }
  const checks = isRecord(guideRow.checks) ? guideRow.checks : {};
  const reusedFrom = isRecord(checks.reusedFrom) ? checks.reusedFrom : null;
  if (reusedFrom && typeof reusedFrom.fixId === 'string' && reusedFrom.fixId.trim()) {
    await recordFixReuse({
      db,
      fixId: reusedFrom.fixId.trim(),
      projectId: guideRow.projectId,
      guideId: guideRow.id,
      now: options.now,
    }).catch(() => undefined);
    return null;
  }
  if (hasUnresolvedGuideChecks(checks)) {
    return null;
  }

  const [projectRow] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, guideRow.projectId))
    .limit(1);
  if (!projectRow) {
    return null;
  }

  const [profileRow] = await db
    .select({ shareFixes: userProfiles.shareFixes })
    .from(userProfiles)
    .where(eq(userProfiles.userId, projectRow.userId))
    .limit(1);
  if (profileRow && profileRow.shareFixes === false) {
    return null;
  }

  const product = await getConfirmedProduct(projectRow.userId, projectRow.id, { db });
  const kindCanSkipIdentification =
    projectRow.kind === 'build' ||
    projectRow.kind === 'grow' ||
    projectRow.kind === 'create';
  if (!product && !kindCanSkipIdentification) {
    return null;
  }

  const ai = resolveCaptureAi(db, options);
  if (!ai) {
    return null;
  }

  const [factRows, domainRows, measurements] = await Promise.all([
    db
      .select({
        id: facts.id,
        name: facts.name,
        value: facts.value,
        quote: facts.quote,
        documentId: facts.documentId,
      })
      .from(facts)
      .where(eq(facts.projectId, projectRow.id)),
    db.select({ domain: manufacturerDomains.domain }).from(manufacturerDomains),
    listMeasurements(projectRow.id, { db }).catch(() => []),
  ]);
  const factNames = new Map(factRows.map((row) => [row.id, row.name]));
  const allowedDomains = domainRows.map((row) => row.domain);
  const sensitiveBase = await loadSensitiveData(
    db,
    projectRow.id,
    projectRow.userId,
  );
  const sensitive = {
    ...sensitiveBase,
    documentIds: Array.from(
      new Set([
        ...sensitiveBase.documentIds,
        ...factRows
          .map((row) => row.documentId)
          .filter((value): value is string => typeof value === 'string' && value.trim().length > 0),
      ]),
    ),
    factQuotes: factRows
      .map((row) => (typeof row.quote === 'string' ? row.quote.trim() : ''))
      .filter((value) => value.length > 0),
    factValues: factRows
      .map((row) => (typeof row.value === 'string' ? row.value.trim() : ''))
      .filter((value) => value.length >= 1),
    measurements,
    allowedDomains,
  };

  let content = parseStoredGuideContent(guideRow.content);
  const replaced = replaceFactTokens(content, factNames);
  content = replaced.content;
  const topics = replaced.topics;

  content = mapGuideText(content, (value) => {
    const hits = scanClaims(value, []);
    return hits.length > 0 ? maskClaims(value, hits) : value;
  });
  content = mapGuideText(content, (value) =>
    cleanTextWithSensitive(value, sensitive),
  );

  let privacyQuotes: string[] = [];
  try {
    const privacyRaw = await ai.generate(
      {
        userId: projectRow.userId,
        purpose: FIX_PRIVACY_PURPOSE,
        projectId: projectRow.id,
      },
      {
        schema: fixPrivacyOutputSchema,
        system: buildFixPrivacySystemPrompt(),
        parts: [
          {
            kind: 'text',
            text: buildFixPrivacyUserPrompt(content),
          },
        ],
        tier: 'lite',
        maxOutputTokens: 800,
      },
    );
    const normalizedQuotes = normalizeQuotedSpans(privacyRaw);
    if (normalizedQuotes === null) {
      logEvent('warn', 'fixes.capture_privacy_invalid', {
        projectId: projectRow.id,
        guideId: guideRow.id,
      });
      return null;
    }
    privacyQuotes = normalizedQuotes;
  } catch (error) {
    logEvent('warn', 'fixes.capture_privacy_failed', {
      projectId: projectRow.id,
      guideId: guideRow.id,
      reason: error instanceof Error ? error.name : 'unknown',
    });
    return null;
  }
  if (privacyQuotes.length > 0) {
    content = mapGuideText(content, (value) =>
      removeQuotesFromText(value, privacyQuotes),
    );
  }
  // Mask any number exposed by removing spans, then strip again for safety.
  content = mapGuideText(content, (value) => {
    const hits = scanClaims(value, []);
    return hits.length > 0 ? maskClaims(value, hits) : value;
  });
  content = mapGuideText(content, (value) =>
    cleanTextWithSensitive(value, sensitive),
  );

  const keyRaw = await ai.generate(
    {
      userId: projectRow.userId,
      purpose: FIX_KEY_PURPOSE,
      projectId: projectRow.id,
    },
    {
      schema: fixKeyOutputSchema,
      system: buildFixKeySystemPrompt(),
      parts: [
        {
          kind: 'text',
          text: buildFixKeyUserPrompt({
            product,
            categorySlug: projectRow.categorySlug,
            description: cleanTextWithSensitive(
              projectDescription(projectRow),
              sensitive,
            ),
            content,
          }),
        },
      ],
      tier: 'lite',
      maxOutputTokens: 700,
    },
  ).catch(() => null);
  if (!keyRaw) {
    return null;
  }
  const key = normalizeKeyOutput(keyRaw);
  const cleanKeyText = (value: string): string => {
    const cleaned = cleanTextWithSensitive(
      removeQuotesFromText(value, privacyQuotes),
      sensitive,
    ).trim();
    const hits = scanClaims(cleaned, []);
    return hits.length > 0 ? maskClaims(cleaned, hits).trim() : cleaned;
  };
  const productTypeRaw =
    cleanKeyText(key.productType) ||
    cleanKeyText(product?.itemType ?? '') ||
    cleanKeyText(projectRow.categorySlug ?? '') ||
    'product';
  const productType = productTypeRaw.slice(0, 250);
  const faultKey =
    cleanKeyText(key.faultKey).slice(0, 500) ||
    cleanKeyText(content.overview.goal).slice(0, 200) ||
    'repair';
  const symptoms = key.symptoms
    .map((item) => cleanKeyText(item).slice(0, 400))
    .filter((item) => item.length > 0)
    .slice(0, 20);
  const manufacturer = product?.manufacturer?.trim() || null;
  const model = product?.model?.trim() || null;
  const modelKey = normalizeModelKey(manufacturer, model);
  const embeddingText = extractEmbeddingText({
    productType,
    manufacturer,
    model,
    faultKey,
    symptoms,
  });
  const searchText = [
    productType,
    manufacturer ?? '',
    model ?? '',
    faultKey,
    ...symptoms,
    ...topics,
  ]
    .filter((part) => part.trim().length > 0)
    .join(' ');

  let embedding: number[] | null = null;
  try {
    const vectors = await ai.embed(
      {
        userId: projectRow.userId,
        purpose: FIX_EMBED_PURPOSE,
        projectId: projectRow.id,
      },
      [embeddingText],
      'document',
    );
    const vector = vectors[0];
    if (
      Array.isArray(vector) &&
      vector.length === 768 &&
      vector.every((value) => typeof value === 'number' && Number.isFinite(value))
    ) {
      embedding = vector;
    }
  } catch (error) {
    logEvent('warn', 'fixes.capture_embed_failed', {
      projectId: projectRow.id,
      guideId: guideRow.id,
      reason: error instanceof Error ? error.name : 'unknown',
    });
  }

  const categorySlug = projectRow.categorySlug ?? null;
  // Never offered to others below the level its job has by now.
  const riskLevel = maxRiskLevel(
    guideRow.riskLevel,
    (await getRiskLevelNow(projectRow.id, db)) ?? 'low',
  );
  const lockKey = `fix_library:${categorySlug ?? 'none'}:${modelKey ?? normalizeFixProductType(productType)}`;
  const now = options.now ?? new Date();
  const newId = crypto.randomUUID();
  const inserted = await withCaptureLock(lockKey, () =>
    db.transaction(async (tx) => {
      const categoryCondition =
        categorySlug === null
          ? isNull(fixLibrary.categorySlug)
          : eq(fixLibrary.categorySlug, categorySlug);
      const existingRows = await tx
        .select()
        .from(fixLibrary)
        .where(and(categoryCondition, eq(fixLibrary.status, 'active')));
      const newText = [productType, faultKey, ...symptoms].join(' ');
      for (const existing of existingRows) {
        const sameModel =
          modelKey !== null &&
          existing.modelKey !== null &&
          existing.modelKey === modelKey;
        const bothNoModel =
          modelKey === null &&
          existing.modelKey === null &&
          normalizeFixProductType(existing.productType) ===
            normalizeFixProductType(productType);
        if (!sameModel && !bothNoModel) {
          continue;
        }
        const existingText = [
          existing.productType,
          existing.faultKey,
          ...(Array.isArray(existing.symptoms) ? existing.symptoms : []),
        ].join(' ');
        const meaning = fixMeaningSimilarity(
          newText,
          existingText,
          embedding,
          existing.embedding,
        );
        if (meaning >= FIX_DUPLICATE_SIMILARITY - 1e-9) {
          return null;
        }
      }
      const [row] = await tx
        .insert(fixLibrary)
        .values({
          id: newId,
          categorySlug,
          productType,
          manufacturer,
          modelKey,
          faultKey,
          symptoms,
          topics,
          locale: guideRow.locale,
          content: content as unknown as Record<string, unknown>,
          riskLevel,
          trust: 'general_ai',
          sourceUserId: projectRow.userId,
          sourceGuideId: guideRow.id,
          uses: 0,
          solved: 0,
          notSolved: 0,
          status: 'active',
          embedding,
          search: toSearchVector(searchText),
          version: 1,
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      return row ?? null;
    }),
  );
  if (!inserted) {
    return null;
  }
  return toFixView(inserted);
}

export const captureFix = captureFixFromGuide;
export const captureGuideFix = captureFixFromGuide;
export const runFixCapture = captureFixFromGuide;

export async function runFixCaptureJob(
  payload: FixCaptureJobPayload | { guideId: string },
  _handle?: JobHandle,
  options?: FixCaptureOptions,
): Promise<FixView | null> {
  const parsed = fixCapturePayloadSchema.parse(payload);
  const deps = options ?? getFixJobDeps();
  return captureFixFromGuide(parsed.guideId, deps);
}

export function registerFixCaptureJobs(): void {
  registerJob(
    FIX_CAPTURE_JOB_TYPE,
    fixCapturePayloadSchema,
    async (payload, handle) =>
      runFixCaptureJob(payload, handle, getFixJobDeps()),
  );
}

export const registerFixJobs = registerFixCaptureJobs;

export const onFixGuideReady: GuideReadyListener = async (guideId, context) => {
  try {
    const deps = getFixJobDeps();
    const db = context?.db ?? deps.db;
    const ai = context?.ai ?? deps.ai;
    if (!db) {
      // Without a database we cannot tell which project this guide belongs to.
      return;
    }
    await captureFixFromGuide(guideId, {
      db,
      ai,
      userId: context?.userId ?? deps.userId,
    });
  } catch (error) {
    logEvent('warn', 'fixes.guide_ready_failed', {
      guideId,
      reason: error instanceof Error ? error.name : 'unknown',
    });
  }
};

export async function enqueueFixCapture(
  guideId: string,
  userId: string,
  projectId: string,
  options: { db?: Db } = {},
): Promise<string> {
  const db = options.db ?? (await getDb());
  registerFixCaptureJobs();
  return enqueueJob(
    FIX_CAPTURE_JOB_TYPE,
    userId,
    { guideId, projectId },
    {
      dedupeKey: `fixes.capture:${guideId}`,
      projectId,
      db,
    },
  );
}

export function resolveFixAi(db: Db, ai?: Ai): Ai | null {
  if (ai) return ai;
  if (!aiStatus().available) return null;
  return createAi({ db });
}
