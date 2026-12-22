// Builds the public share snapshot from explicit allow-listed fields only.
import type {
  ShareChoices,
  ShareFact,
  ShareOutcome,
  ShareProblem,
  ShareSnapshot,
  ShareStep,
  ShareTool,
} from './types';
import { SHARE_OUTCOMES } from './types';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  return typeof value === 'string' ? value.trim() : '';
}

function nullableText(value: unknown): string | null {
  const cleaned = text(value);
  return cleaned.length > 0 ? cleaned : null;
}

function nullableInt(value: unknown): number | null {
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0) {
    return value;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    return Number.parseInt(value.trim(), 10);
  }
  return null;
}

function asList(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export type ShareSourceFact = {
  value?: string | number;
  unit?: string | null;
  page?: number | null;
  pages?: number | null;
  document?: string | null;
  documentTitle?: string | null;
  documentId?: string | null;
  trust?: string | null;
  quote?: string | null;
  name?: string | null;
};

export type ShareSourceInput = {
  project?: UnknownRecord | null;
  title?: string | null;
  goal?: string | null;
  record?: UnknownRecord | null;
  summary?: UnknownRecord | null;
  photoRoles?: Record<string, string> | null;
  photos?: { before?: unknown[]; after?: unknown[]; during?: unknown[] } | null;
  beforePhotos?: unknown[] | null;
  afterPhotos?: unknown[] | null;
  product?: UnknownRecord | null;
  identification?: UnknownRecord | null;
  confirmedProduct?: UnknownRecord | null;
  manufacturer?: string | null;
  model?: string | null;
  facts?: readonly ShareSourceFact[] | null;
  documents?: Record<string, { title?: string | null; pages?: number | null }> | null;
};

function getSummary(input: ShareSourceInput): UnknownRecord | null {
  if (isRecord(input.summary)) return input.summary;
  if (isRecord(input.record)) {
    if (isRecord(input.record.summary)) return input.record.summary;
    if ('outcome' in input.record || 'title' in input.record) {
      return input.record;
    }
  }
  return null;
}

function getProject(input: ShareSourceInput): UnknownRecord {
  return isRecord(input.project) ? input.project : {};
}

function resolveOutcome(input: ShareSourceInput, summary: UnknownRecord | null): ShareOutcome {
  const project = getProject(input);
  const candidates = [summary?.outcome, project.outcome];
  for (const candidate of candidates) {
    if (
      typeof candidate === 'string' &&
      (SHARE_OUTCOMES as readonly string[]).includes(candidate)
    ) {
      return candidate as ShareOutcome;
    }
  }
  return 'running';
}

function photoCount(source: ShareSourceInput, role: 'before' | 'after'): number {
  const fromPhotos = source.photos?.[role];
  if (Array.isArray(fromPhotos)) return fromPhotos.length;
  const direct = role === 'before' ? source.beforePhotos : source.afterPhotos;
  if (Array.isArray(direct)) return direct.length;
  if (isRecord(source.photoRoles)) {
    return Object.values(source.photoRoles).filter((value) => value === role).length;
  }
  return 0;
}

function buildSteps(summary: UnknownRecord | null): ShareStep[] {
  if (!summary) return [];
  const steps = asList(summary.stepsDone);
  const out: ShareStep[] = [];
  for (const item of steps) {
    if (!isRecord(item)) continue;
    const title = text(item.title);
    if (!title) continue;
    out.push({ title, note: nullableText(item.note) });
  }
  return out;
}

function buildTools(summary: UnknownRecord | null): ShareTool[] {
  if (!summary) return [];
  const out: ShareTool[] = [];
  for (const item of asList(summary.tools)) {
    if (!isRecord(item)) continue;
    const name = text(item.name);
    if (!name) continue;
    out.push({
      name,
      spec: nullableText(item.size ?? item.spec),
      quantity: nullableText(item.quantity),
    });
  }
  for (const item of asList(summary.parts)) {
    if (!isRecord(item)) continue;
    const name = text(item.name);
    if (!name) continue;
    const quantity = [text(item.quantity), text(item.unit)]
      .filter((part) => part.length > 0)
      .join(' ');
    out.push({
      name,
      spec: nullableText(item.spec ?? item.size),
      quantity: quantity.length > 0 ? quantity : null,
    });
  }
  return out;
}

function buildProblems(summary: UnknownRecord | null): ShareProblem[] {
  if (!summary) return [];
  const cause = nullableText(summary.cause);
  const solution = nullableText(summary.solution);
  const out: ShareProblem[] = [];
  for (const item of asList(summary.problems)) {
    if (isRecord(item)) {
      const problem = nullableText(item.problem ?? item.text ?? item.name);
      const itemCause = nullableText(item.cause) ?? cause;
      const itemSolution = nullableText(item.solution ?? item.fix) ?? solution;
      if (problem || itemCause || itemSolution) {
        out.push({ problem, cause: itemCause, solution: itemSolution });
      }
    } else {
      const problem = nullableText(item);
      if (problem) {
        out.push({ problem, cause, solution });
      }
    }
  }
  if (out.length === 0 && (cause || solution)) {
    out.push({ problem: null, cause, solution });
  }
  return out;
}

function buildProduct(input: ShareSourceInput, summary: UnknownRecord | null): string | null {
  const candidates = [
    input.product,
    input.confirmedProduct,
    input.identification,
  ].filter(isRecord);
  for (const source of candidates) {
    const maker = text(source.manufacturer ?? source.make);
    const model = text(source.model);
    const combined = `${maker} ${model}`.trim();
    if (combined) return combined;
  }
  const top = `${text(input.manufacturer)} ${text(input.model)}`.trim();
  if (top) return top;
  if (summary) {
    const combined = `${text(summary.manufacturer)} ${text(summary.model)}`.trim();
    if (combined) return combined;
  }
  return null;
}

function buildFacts(input: ShareSourceInput): ShareFact[] {
  const out: ShareFact[] = [];
  for (const fact of input.facts ?? []) {
    if (!isRecord(fact)) continue;
    const rawValue = fact.value;
    const valueText =
      typeof rawValue === 'number' && Number.isFinite(rawValue)
        ? String(rawValue)
        : text(rawValue);
    const unit = text(fact.unit);
    const value = `${valueText}${unit ? ` ${unit}` : ''}`.trim();
    if (!value) continue;
    const docId = text(fact.documentId);
    const docInfo = docId && input.documents ? input.documents[docId] : undefined;
    const factDocument =
      isRecord(fact.document)
        ? fact.document
        : null;
    const document =
      text(fact.documentTitle) ||
      (typeof fact.document === 'string' ? text(fact.document) : '') ||
      text(factDocument?.title) ||
      text(docInfo?.title) ||
      '';
    const factPages =
      fact.pages ??
      factDocument?.pages ??
      (fact as UnknownRecord).pageCount ??
      docInfo?.pages;
    const trust =
      fact.trust === 'manufacturer' ||
      fact.trust === 'standard' ||
      fact.trust === 'expert' ||
      fact.trust === 'user_document' ||
      fact.trust === 'calculated' ||
      fact.trust === 'general_ai' ||
      fact.trust === 'community'
        ? fact.trust
        : 'user_document';
    out.push({
      value,
      page: nullableInt(fact.page),
      pages: nullableInt(factPages),
      document,
      trust,
    });
  }
  return out;
}

export function buildShareSnapshot(
  input: ShareSourceInput,
  choices: ShareChoices = {},
): ShareSnapshot {
  const project = getProject(input);
  const summary = getSummary(input);
  const title = text(project.title) || text(input.title) || text(summary?.title);
  const snapshot: ShareSnapshot = {
    title,
    outcome: resolveOutcome(input, summary),
  };

  if (choices.description) {
    snapshot.description =
      nullableText(project.goal) ??
      nullableText(project.description) ??
      nullableText(input.goal) ??
      nullableText(summary?.goal);
  }
  if (choices.beforePhotos) {
    snapshot.beforePhotos = Array.from(
      { length: photoCount(input, 'before') },
      (_, position) => ({ position }),
    );
  }
  if (choices.afterPhotos) {
    snapshot.afterPhotos = Array.from(
      { length: photoCount(input, 'after') },
      (_, position) => ({ position }),
    );
  }
  if (choices.steps) {
    snapshot.steps = buildSteps(summary);
  }
  if (choices.tools) {
    snapshot.tools = buildTools(summary);
  }
  if (choices.problems) {
    snapshot.problems = buildProblems(summary);
  }
  if (choices.notes) {
    snapshot.notes = nullableText(summary?.notes);
  }
  if (choices.product) {
    snapshot.product = buildProduct(input, summary);
  }
  if (choices.facts) {
    snapshot.facts = buildFacts(input);
  }

  return snapshot;
}
