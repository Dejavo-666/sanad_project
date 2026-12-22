// Pure guide checks usable in both browser and server; intentionally omits 'server-only'.
import arGuides from '../../../messages/ar/guides.json' with { type: 'json' };
import enGuides from '../../../messages/en/guides.json' with { type: 'json' };
import type {
  LocaleCode,
  RiskLevel,
  TrustLevel,
} from '@/db/schema';
import type { RiskAssessment } from '@/modules/safety/types';
import type { AllowedNumber, ClaimHit } from '@/modules/claims/scan';
import { maskClaims, scanClaims } from '@/modules/claims/scan';
import {
  GUIDE_MIN_STEPS,
  isProfessionalOnlyStepKind,
  normalizeGuideStepKind,
  type GuideCheckIssue,
  type GuideContent,
  type GuideMaterial,
  type GuideReferenceCheckResult,
  type GuideRepairResponse,
  type GuideSource,
  type GuideStep,
  type GuideTool,
} from './types';

export type GuideTextField = {
  path: string;
  value: string;
  section: string;
  index?: number;
  field: string;
};

export type GuideClaimFinding = {
  path: string;
  value: string;
  hits: ClaimHit[];
};

export type GuideRepairPatch = {
  path: string;
  value: string | string[];
};

export type GuideSourceFact = {
  id: string;
  name?: string;
  value: string | number;
  unit?: string | null;
  trust?: TrustLevel;
  verified?: boolean;
  documentId: string | null;
  page: number | null;
  documentTitle?: string | null;
};

export type GuideSourcePassage = {
  documentId: string;
  title: string;
  sourceType: 'manufacturer' | 'standard' | 'professional' | 'user';
  pageFrom: number;
  pageTo: number;
  section?: string | null;
  text?: string;
  score?: number;
};

export type GuideSourceDocument = {
  id: string;
  title: string;
  sourceType: 'manufacturer' | 'standard' | 'professional' | 'user';
  models?: string[];
};

export type GuideReferenceOptions = {
  verifiedFactIds?: readonly string[] | Set<string>;
  facts?: readonly {
    id: string;
    verified?: boolean;
    documentId?: string | null;
    documentTitle?: string | null;
    trust?: TrustLevel;
    value?: string | number;
    name?: string;
    unit?: string | null;
    page?: number | null;
  }[];
  riskLevel?: RiskLevel;
  allowProfessionalOnly?: boolean;
};

type PathSegment = string | number;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function deepClone<T>(value: T): T {
  return structuredClone(value);
}

function parseGuidePath(path: string): PathSegment[] {
  const segments: PathSegment[] = [];
  const normalized = path.trim().replace(/\[(\d+)\]/g, '.$1');
  for (const raw of normalized.split('.')) {
    const part = raw.trim();
    if (!part) {
      continue;
    }
    if (/^\d+$/.test(part)) {
      segments.push(Number(part));
    } else {
      segments.push(part);
    }
  }
  return segments;
}

// The same field written as "steps.0.instructions.0" or
// "steps[0].instructions[0]" has one canonical form.
export function canonicalGuidePath(path: string): string {
  return parseGuidePath(path).join('.');
}

const UNSAFE_PATH_SEGMENTS = new Set(['__proto__', 'prototype', 'constructor']);

function hasUnsafePathSegment(segments: readonly PathSegment[]): boolean {
  return segments.some(
    (segment) =>
      typeof segment === 'string' && UNSAFE_PATH_SEGMENTS.has(segment),
  );
}

export function getGuideValueAtPath(root: unknown, path: string): unknown {
  const segments = parseGuidePath(path);
  if (hasUnsafePathSegment(segments)) {
    return undefined;
  }
  let current: unknown = root;
  for (const segment of segments) {
    if (typeof segment === 'number') {
      if (!Array.isArray(current)) {
        return undefined;
      }
      current = current[segment];
    } else {
      if (!isRecord(current)) {
        return undefined;
      }
      current = current[segment];
    }
  }
  return current;
}

export function setGuideValueAtPath(
  root: unknown,
  path: string,
  value: unknown,
): boolean {
  const segments = parseGuidePath(path);
  if (segments.length === 0 || hasUnsafePathSegment(segments)) {
    return false;
  }
  let current: unknown = root;
  for (let index = 0; index < segments.length - 1; index += 1) {
    const segment = segments[index]!;
    if (typeof segment === 'number') {
      if (!Array.isArray(current)) {
        return false;
      }
      current = current[segment];
    } else {
      if (!isRecord(current)) {
        return false;
      }
      current = current[segment];
    }
  }
  const last = segments[segments.length - 1]!;
  if (typeof last === 'number') {
    if (!Array.isArray(current) || last < 0 || last >= current.length) {
      return false;
    }
    current[last] = value;
    return true;
  }
  if (!isRecord(current)) {
    return false;
  }
  current[last] = value;
  return true;
}

function pushTextField(
  fields: GuideTextField[],
  path: string,
  value: unknown,
  section: string,
  field: string,
  index?: number,
): void {
  if (typeof value === 'string') {
    fields.push({ path, value, section, field, ...(index !== undefined ? { index } : {}) });
  }
}

export function collectGuideTextFields(
  content: GuideContent,
): GuideTextField[] {
  const fields: GuideTextField[] = [];

  pushTextField(fields, 'overview.goal', content.overview.goal, 'overview', 'goal');
  pushTextField(
    fields,
    'overview.finalResult',
    content.overview.finalResult,
    'overview',
    'finalResult',
  );
  pushTextField(
    fields,
    'overview.howItWorks',
    content.overview.howItWorks,
    'overview',
    'howItWorks',
  );
  pushTextField(
    fields,
    'overview.experience',
    content.overview.experience,
    'overview',
    'experience',
  );
  content.overview.limitations.forEach((item, index) => {
    pushTextField(
      fields,
      `overview.limitations[${index}]`,
      item,
      'overview',
      'limitations',
      index,
    );
  });

  content.tools.forEach((tool, index) => {
    const prefix = `tools[${index}]`;
    pushTextField(fields, `${prefix}.name`, tool.name, 'tools', 'name', index);
    pushTextField(
      fields,
      `${prefix}.originalName`,
      tool.originalName,
      'tools',
      'originalName',
      index,
    );
    pushTextField(fields, `${prefix}.purpose`, tool.purpose, 'tools', 'purpose', index);
    pushTextField(fields, `${prefix}.why`, tool.why, 'tools', 'why', index);
    pushTextField(fields, `${prefix}.size`, tool.size, 'tools', 'size', index);
    tool.alternatives.forEach((item, altIndex) => {
      pushTextField(
        fields,
        `${prefix}.alternatives[${altIndex}]`,
        item,
        'tools',
        'alternatives',
        index,
      );
    });
    pushTextField(
      fields,
      `${prefix}.buyingTips`,
      tool.buyingTips,
      'tools',
      'buyingTips',
      index,
    );
  });

  content.materials.forEach((material, index) => {
    const prefix = `materials[${index}]`;
    pushTextField(fields, `${prefix}.name`, material.name, 'materials', 'name', index);
    if (typeof material.quantity === 'string') {
      pushTextField(
        fields,
        `${prefix}.quantity`,
        material.quantity,
        'materials',
        'quantity',
        index,
      );
    }
    pushTextField(fields, `${prefix}.unit`, material.unit, 'materials', 'unit', index);
    pushTextField(fields, `${prefix}.spec`, material.spec, 'materials', 'spec', index);
    pushTextField(
      fields,
      `${prefix}.compatibility`,
      material.compatibility,
      'materials',
      'compatibility',
      index,
    );
    pushTextField(fields, `${prefix}.note`, material.note, 'materials', 'note', index);
  });

  const preparationArrays: Array<keyof GuideContent['preparation']> = [
    'workspace',
    'inspect',
    'isolate',
    'precautions',
    'checkBefore',
    'unsuitableIf',
  ];
  for (const key of preparationArrays) {
    content.preparation[key].forEach((item, index) => {
      pushTextField(
        fields,
        `preparation.${key}[${index}]`,
        item,
        'preparation',
        key,
        index,
      );
    });
  }

  content.steps.forEach((step, index) => {
    const prefix = `steps[${index}]`;
    pushTextField(fields, `${prefix}.title`, step.title, 'steps', 'title', index);
    pushTextField(fields, `${prefix}.goal`, step.goal, 'steps', 'goal', index);
    step.instructions.forEach((item, itemIndex) => {
      pushTextField(
        fields,
        `${prefix}.instructions[${itemIndex}]`,
        item,
        'steps',
        'instructions',
        index,
      );
    });
    pushTextField(fields, `${prefix}.observe`, step.observe, 'steps', 'observe', index);
    pushTextField(fields, `${prefix}.doneWhen`, step.doneWhen, 'steps', 'doneWhen', index);
    step.mistakes.forEach((item, itemIndex) => {
      pushTextField(
        fields,
        `${prefix}.mistakes[${itemIndex}]`,
        item,
        'steps',
        'mistakes',
        index,
      );
    });
    step.problems.forEach((problem, problemIndex) => {
      const problemPrefix = `${prefix}.problems[${problemIndex}]`;
      pushTextField(fields, `${problemPrefix}.sign`, problem.sign, 'steps', 'problems', index);
      pushTextField(fields, `${problemPrefix}.cause`, problem.cause, 'steps', 'problems', index);
      pushTextField(
        fields,
        `${problemPrefix}.action`,
        problem.action,
        'steps',
        'problems',
        index,
      );
    });
    step.warnings.forEach((item, itemIndex) => {
      pushTextField(
        fields,
        `${prefix}.warnings[${itemIndex}]`,
        item,
        'steps',
        'warnings',
        index,
      );
    });
    pushTextField(fields, `${prefix}.photoCheck`, step.photoCheck, 'steps', 'photoCheck', index);
    pushTextField(fields, `${prefix}.visualHint`, step.visualHint, 'steps', 'visualHint', index);
  });

  content.troubleshooting.forEach((item, index) => {
    const prefix = `troubleshooting[${index}]`;
    pushTextField(fields, `${prefix}.problem`, item.problem, 'troubleshooting', 'problem', index);
    pushTextField(fields, `${prefix}.signs`, item.signs, 'troubleshooting', 'signs', index);
    item.causes.forEach((entry, entryIndex) => {
      pushTextField(
        fields,
        `${prefix}.causes[${entryIndex}]`,
        entry,
        'troubleshooting',
        'causes',
        index,
      );
    });
    item.diagnose.forEach((entry, entryIndex) => {
      pushTextField(
        fields,
        `${prefix}.diagnose[${entryIndex}]`,
        entry,
        'troubleshooting',
        'diagnose',
        index,
      );
    });
    item.fix.forEach((entry, entryIndex) => {
      pushTextField(
        fields,
        `${prefix}.fix[${entryIndex}]`,
        entry,
        'troubleshooting',
        'fix',
        index,
      );
    });
    pushTextField(
      fields,
      `${prefix}.replaceWhen`,
      item.replaceWhen,
      'troubleshooting',
      'replaceWhen',
      index,
    );
    pushTextField(
      fields,
      `${prefix}.professionalWhen`,
      item.professionalWhen,
      'troubleshooting',
      'professionalWhen',
      index,
    );
  });

  content.finalCheck.checklist.forEach((item, index) => {
    pushTextField(
      fields,
      `finalCheck.checklist[${index}].text`,
      item.text,
      'finalCheck',
      'checklist',
      index,
    );
  });
  const finalCheckArrays: Array<
    'tests' | 'expected' | 'wrongSigns' | 'maintenance'
  > = ['tests', 'expected', 'wrongSigns', 'maintenance'];
  for (const key of finalCheckArrays) {
    content.finalCheck[key].forEach((item, index) => {
      pushTextField(
        fields,
        `finalCheck.${key}[${index}]`,
        item,
        'finalCheck',
        key,
        index,
      );
    });
  }
  pushTextField(
    fields,
    'finalCheck.professionalInspection',
    content.finalCheck.professionalInspection,
    'finalCheck',
    'professionalInspection',
  );

  content.emergency.stopSigns.forEach((item, index) => {
    pushTextField(
      fields,
      `emergency.stopSigns[${index}]`,
      item,
      'emergency',
      'stopSigns',
      index,
    );
  });
  content.emergency.actions.forEach((item, index) => {
    pushTextField(
      fields,
      `emergency.actions[${index}]`,
      item,
      'emergency',
      'actions',
      index,
    );
  });

  return fields;
}

const FACT_TOKEN_RE = /\{\{\s*fact\s*:\s*([^{}]+?)\s*\}\}/gi;

export function extractFactTokenIds(text: string): string[] {
  if (!text) {
    return [];
  }
  const ids: string[] = [];
  FACT_TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null = FACT_TOKEN_RE.exec(text);
  while (match !== null) {
    const id = (match[1] ?? '').trim();
    if (id) {
      ids.push(id);
    }
    match = FACT_TOKEN_RE.exec(text);
  }
  return ids;
}

export function resolveVerifiedFactIdSet(
  options: GuideReferenceOptions | readonly string[] | readonly { id: string; verified?: boolean }[] = {},
): Set<string> {
  if (Array.isArray(options)) {
    const ids = new Set<string>();
    for (const item of options) {
      if (typeof item === 'string') {
        ids.add(item);
      } else if (isRecord(item) && typeof item.id === 'string') {
        if (item.verified !== false) {
          ids.add(item.id);
        }
      }
    }
    return ids;
  }
  const opts = options as GuideReferenceOptions;
  const ids = new Set<string>();
  if (opts.verifiedFactIds) {
    for (const id of opts.verifiedFactIds) {
      ids.add(id);
    }
  }
  if (Array.isArray(opts.facts)) {
    for (const fact of opts.facts) {
      if (fact.verified !== false) {
        ids.add(fact.id);
      }
    }
  }
  return ids;
}

export function checkGuideReferences(
  content: GuideContent,
  options: GuideReferenceOptions | readonly string[] | readonly { id: string; verified?: boolean }[] = {},
): GuideReferenceCheckResult {
  const opts: GuideReferenceOptions = Array.isArray(options)
    ? {}
    : (options as GuideReferenceOptions);
  const verifiedIds = resolveVerifiedFactIdSet(options);
  const professionalOnly =
    opts.riskLevel === 'professional_only' || opts.allowProfessionalOnly === true;

  const issues: GuideCheckIssue[] = [];
  const duplicateStepKeys: string[] = [];
  const unknownToolKeys: string[] = [];
  const unknownMaterialKeys: string[] = [];
  const unknownFactIds: string[] = [];
  const invalidFactTokens: Array<{ path: string; factId: string }> = [];
  const unusedToolKeys: string[] = [];

  const toolKeys = new Set(content.tools.map((tool) => tool.key));
  const materialKeys = new Set(content.materials.map((material) => material.key));

  const seenStepKeys = new Set<string>();
  for (let index = 0; index < content.steps.length; index += 1) {
    const step = content.steps[index]!;
    if (seenStepKeys.has(step.key)) {
      duplicateStepKeys.push(step.key);
      issues.push({
        code: 'duplicate_step_key',
        path: `steps[${index}].key`,
        message: `Duplicate step key "${step.key}".`,
        ref: step.key,
      });
    } else {
      seenStepKeys.add(step.key);
    }

    if (professionalOnly) {
      const normalizedKind = normalizeGuideStepKind(step.kind);
      if (normalizedKind === null || !isProfessionalOnlyStepKind(normalizedKind)) {
        issues.push({
          code: 'disallowed_step_kind',
          path: `steps[${index}].kind`,
          message:
            normalizedKind === null
              ? `Step ${step.key} has no kind, which is not allowed in a professional_only guide.`
              : `Step ${step.key} has kind "${step.kind}" which is not allowed in a professional_only guide.`,
          ...(normalizedKind !== null ? { ref: normalizedKind } : {}),
        });
      }
    }

    for (const key of step.toolKeys) {
      if (!toolKeys.has(key)) {
        unknownToolKeys.push(key);
        issues.push({
          code: 'unknown_tool_key',
          path: `steps[${index}].toolKeys`,
          message: `Step ${step.key} uses unknown tool key "${key}".`,
          ref: key,
        });
      }
    }
    for (const key of step.materialKeys) {
      if (!materialKeys.has(key)) {
        unknownMaterialKeys.push(key);
        issues.push({
          code: 'unknown_material_key',
          path: `steps[${index}].materialKeys`,
          message: `Step ${step.key} uses unknown material key "${key}".`,
          ref: key,
        });
      }
    }
    for (const factId of step.factIds) {
      if (!verifiedIds.has(factId)) {
        unknownFactIds.push(factId);
        issues.push({
          code: 'unknown_fact_id',
          path: `steps[${index}].factIds`,
          message: `Step ${step.key} refers to unknown or unverified fact "${factId}".`,
          ref: factId,
        });
      }
    }
  }

  const usedToolKeys = new Set<string>();
  for (const step of content.steps) {
    for (const key of step.toolKeys) {
      usedToolKeys.add(key);
    }
  }
  for (let index = 0; index < content.tools.length; index += 1) {
    const tool = content.tools[index]!;
    if (tool.group !== 'optional' && !usedToolKeys.has(tool.key)) {
      unusedToolKeys.push(tool.key);
      issues.push({
        code: 'unused_tool',
        path: `tools[${index}]`,
        message: `Tool "${tool.key}" is not used in any step and is not marked optional.`,
        ref: tool.key,
      });
    }
  }

  const textFields = collectGuideTextFields(content);
  for (const field of textFields) {
    for (const factId of extractFactTokenIds(field.value)) {
      if (!verifiedIds.has(factId)) {
        invalidFactTokens.push({ path: field.path, factId });
        issues.push({
          code: 'invalid_fact_token',
          path: field.path,
          message: `The token {{fact:${factId}}} is not a verified fact of this project.`,
          ref: factId,
        });
      }
    }
    if (/\{\{\s*fact\s*:\s*\}\}/i.test(field.value)) {
      invalidFactTokens.push({ path: field.path, factId: '' });
      issues.push({
        code: 'invalid_fact_token',
        path: field.path,
        message: 'The fact token has an empty id.',
        ref: '',
      });
    }
  }

  const failedStepCount = !professionalOnly && content.steps.length < GUIDE_MIN_STEPS;
  if (failedStepCount) {
    issues.push({
      code: 'too_few_steps',
      path: 'steps',
      message: `A guide needs at least ${GUIDE_MIN_STEPS} steps (found ${content.steps.length}).`,
    });
  }

  return {
    ok: issues.length === 0,
    issues,
    failedStepCount,
    duplicateStepKeys,
    unusedToolKeys,
    unknownToolKeys,
    unknownMaterialKeys,
    unknownFactIds,
    invalidFactTokens,
  };
}

export const checkReferences = checkGuideReferences;

function replaceValidFactTokens(
  text: string,
  verifiedIds: Set<string>,
): string {
  const withoutEmptyTokens = text.replace(/\{\{\s*fact\s*:\s*\}\}/gi, '{{check}}');
  return withoutEmptyTokens.replace(FACT_TOKEN_RE, (whole, rawId: string) => {
    const id = rawId.trim();
    return id && verifiedIds.has(id) ? `{{fact:${id}}}` : '{{check}}';
  });
}

export function sanitizeGuideReferences(
  content: GuideContent,
  verifiedIds: ReadonlySet<string>,
): {
  content: GuideContent;
  sanitizedTokens: string[];
  fixedDuplicateStepKeys: string[];
} {
  const next = deepClone(content);
  const sanitizedTokens: string[] = [];
  const fixedDuplicateStepKeys: string[] = [];

  for (const field of collectGuideTextFields(next)) {
    const replacement = replaceValidFactTokens(field.value, verifiedIds as Set<string>);
    if (replacement !== field.value) {
      setGuideValueAtPath(next, field.path, replacement);
      sanitizedTokens.push(field.path);
    }
  }

  const toolKeys = new Set(next.tools.map((tool) => tool.key));
  const materialKeys = new Set(next.materials.map((material) => material.key));
  const seenStepKeys = new Set<string>();
  for (let index = 0; index < next.steps.length; index += 1) {
    const step = next.steps[index]!;
    step.toolKeys = Array.from(
      new Set(step.toolKeys.filter((key) => toolKeys.has(key))),
    );
    step.materialKeys = Array.from(
      new Set(step.materialKeys.filter((key) => materialKeys.has(key))),
    );
    step.factIds = Array.from(
      new Set(step.factIds.filter((id) => verifiedIds.has(id))),
    );
    if (!step.key || seenStepKeys.has(step.key)) {
      const original = step.key || `step-${index + 1}`;
      let candidate = original;
      let suffix = 2;
      while (seenStepKeys.has(candidate)) {
        candidate = `${original}-${suffix}`;
        suffix += 1;
      }
      step.key = candidate;
      fixedDuplicateStepKeys.push(original);
    }
    seenStepKeys.add(step.key);
  }

  return { content: next, sanitizedTokens, fixedDuplicateStepKeys };
}

const EN_VAGUE_PATTERN =
  /^(?:remove|take\s+(?:off|out)|pull\s+(?:out|off)|detach|disconnect|connect|attach|reconnect|loosen|tighten|unscrew|screw|open|close|cut|replace|install|turn|push|pull|lift|clean|wipe|check|test|use|put|place|mix|apply|add|set|adjust|unplug|plug|hold|move|shake|stir)\s+(?:(?:the|a|an|this|that|your|my|it)\s+)?[\p{L}\p{N}-]+(?:\s+[\p{L}\p{N}-]+){0,8}\.?$/iu;

const AR_VAGUE_PATTERN =
  /^(?:(?:ازيلي|ازيلوا)|(?:ازل|انزع|فك|اربط|صل|وصل|افتح|اغلق|اقطع|استبدل|ابدل|ركب|نظف|افحص|اختبر|ضع|اسحب|ادفع|ارفع|استخدم|امزج|اضف|شد|ارخ|ادر|اقلب|اخرج|افصل|اشبك|صب|اسكب|جفف|امسح|حرك|ثبت)(?:ي|وا)?)\s+(?:ال|الـ)?[\p{L}\p{N}]+(?:\s+[\p{L}\p{N}]+){0,4}\.?$/iu;

// Invisible format characters (soft hyphen, Arabic letter mark, Mongolian
// vowel separator, zero-width and bidi controls, word joiner and invisible
// operators, BOM) and Arabic diacritics/tatweel, removed before any matching.
// The Arabic-Indic digits U+0660-U+0669 and the percent sign are kept.
const SAFETY_MATCH_STRIP_RE =
  /[\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u064B-\u065F\u0670\u0640]/g;

// One normalizer for every safety and wording check: NFKC folds full-width and
// compatibility forms, invisible characters are removed, and the Arabic alef
// forms are unified.
export function normalizeSafetyMatchText(text: string): string {
  return text
    .normalize('NFKC')
    .replace(SAFETY_MATCH_STRIP_RE, '')
    .replace(/[أإآٱ]/g, 'ا');
}

function normalizeVagueText(text: string): string {
  return normalizeSafetyMatchText(text);
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?؟۔])\s+|\r?\n+/u)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

export function isVagueInstruction(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) {
    return false;
  }
  const candidate = trimmed.replace(/^[-*•]\s*/, '').trim();
  const length = Array.from(candidate).length;
  if (length === 0 || length >= 40) {
    return false;
  }
  const normalized = normalizeVagueText(candidate);
  if (EN_VAGUE_PATTERN.test(normalized)) {
    return true;
  }
  if (AR_VAGUE_PATTERN.test(normalized)) {
    return true;
  }
  // A very short single verb/part instruction such as "Connect the pipe"
  // with no detail about how or what to check.
  const words = normalized.split(/\s+/).filter(Boolean);
  if (words.length <= 3) {
    const lower = normalized.toLowerCase();
    if (
      /^(?:connect|remove|replace|install|disconnect|open|close|clean|fix|attach|detach|tighten|loosen|adjust|turn|cut|drain|flush)\b/i.test(
        lower,
      )
    ) {
      return true;
    }
    if (
      /^(?:ازيلي|ازيلوا|(?:صل|ازل|انزع|فك|اربط|افتح|اغلق|اقطع|استبدل|ركب|نظف|افحص|افصل)(?:ي|وا)?)/u.test(
        normalized,
      )
    ) {
      return true;
    }
  }
  return false;
}

export type GuideVagueFinding = {
  path: string;
  text: string;
  instructionIndex: number;
  stepIndex: number;
};

export function findVagueInstructions(content: GuideContent): GuideVagueFinding[] {
  const findings: GuideVagueFinding[] = [];
  content.steps.forEach((step, stepIndex) => {
    step.instructions.forEach((instruction, instructionIndex) => {
      const sentences = splitSentences(instruction);
      const vague = sentences.length > 0 ? sentences.some(isVagueInstruction) : isVagueInstruction(instruction);
      if (vague) {
        findings.push({
          path: `steps[${stepIndex}].instructions[${instructionIndex}]`,
          text: instruction,
          instructionIndex,
          stepIndex,
        });
      }
    });
  });
  return findings;
}

export const findVagueWording = findVagueInstructions;

// Some users write decimal values with a comma ("45,5 Nm"). The claim scanner
// treats three-digit comma groups as thousands, so convert only tokens that
// cannot be thousands separators; character offsets stay unchanged for masking.
const SCAN_DIGITS = '0-9\\u0660-\\u0669\\u06F0-\\u06F9';
const DECIMAL_COMMA_TOKEN_RE = new RegExp(
  `[${SCAN_DIGITS}]+(?:,[${SCAN_DIGITS}]+)+`,
  'g',
);
const THOUSANDS_COMMA_TOKEN_RE = new RegExp(
  `^[${SCAN_DIGITS}]{1,3}(?:,[${SCAN_DIGITS}]{3})+$`,
);

export function normalizeGuideClaimScanText(text: string): string {
  return text.replace(DECIMAL_COMMA_TOKEN_RE, (token) => {
    if (THOUSANDS_COMMA_TOKEN_RE.test(token) && !/^[0\u0660\u06F0],/.test(token)) {
      return token;
    }
    return token.replace(/,/g, '.');
  });
}

export function scanGuideClaims(
  content: GuideContent,
  allowed: readonly AllowedNumber[] = [],
): GuideClaimFinding[] {
  const findings: GuideClaimFinding[] = [];
  for (const field of collectGuideTextFields(content)) {
    // A tool's size and a material's specification are dimension fields even
    // when the text is just "21 mm" or "13 mm"; add a harmless context word
    // after the value so scanClaims classifies it, keeping hit offsets intact.
    let scanText = normalizeGuideClaimScanText(field.value);
    if (field.section === 'tools' && field.field === 'size') {
      scanText = `${scanText} socket`;
    } else if (
      field.section === 'materials' &&
      field.field === 'spec'
    ) {
      scanText = `${scanText} pipe fitting`;
    }
    const hits = scanClaims(scanText, [...allowed]).filter(
      (hit) => hit.end <= field.value.length,
    );
    if (hits.length > 0) {
      findings.push({ path: field.path, value: field.value, hits });
    }
  }
  // A material's quantity and unit are stored in separate fields, so
  // "4.2" + "L" must also be checked together with the material's context.
  for (let index = 0; index < content.materials.length; index += 1) {
    const material = content.materials[index]!;
    const quantity =
      typeof material.quantity === 'number'
        ? String(material.quantity)
        : (material.quantity ?? '').trim();
    const unit = (material.unit ?? '').trim();
    if (!quantity || !unit) {
      continue;
    }
    const path = `materials[${index}].quantity`;
    if (findings.some((finding) => finding.path === path)) {
      continue;
    }
    const combined = `${quantity} ${unit}`;
    const context = [
      material.name,
      material.spec,
      material.compatibility,
      material.note,
    ]
      .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
      .join(' ');
    const scanText = normalizeGuideClaimScanText(
      context ? `${combined} ${context}` : combined,
    );
    const hits = scanClaims(scanText, [...allowed]).filter(
      (hit) => hit.end <= combined.length,
    );
    if (hits.length > 0) {
      findings.push({ path, value: combined, hits });
    }
  }
  return findings;
}

export function maskGuideClaimFindings(
  content: GuideContent,
  findings: readonly GuideClaimFinding[],
): {
  content: GuideContent;
  maskedFields: string[];
  masked: Array<{
    path: string;
    hits: Array<{ text: string; value: string; unit: string; kind: string }>;
  }>;
} {
  const next = deepClone(content);
  const maskedFields: string[] = [];
  const masked: Array<{
    path: string;
    hits: Array<{ text: string; value: string; unit: string; kind: string }>;
  }> = [];
  for (const finding of findings) {
    if (finding.hits.length === 0) {
      continue;
    }
    const maskedText = maskClaims(finding.value, finding.hits);
    setGuideValueAtPath(next, finding.path, maskedText);
    if (!maskedFields.includes(finding.path)) {
      maskedFields.push(finding.path);
    }
    masked.push({
      path: finding.path,
      hits: finding.hits.map((hit) => ({
        text: hit.text,
        value: hit.value,
        unit: hit.unit,
        kind: hit.kind,
      })),
    });
  }
  return { content: next, maskedFields, masked };
}

export const maskGuideClaims = maskGuideClaimFindings;

function patchValueFromRecord(record: Record<string, unknown>): string | string[] | null {
  const candidates = [
    record.text,
    record.value,
    record.content,
    record.replacement,
    record.newText,
    record.fixed,
  ];
  for (const candidate of candidates) {
    if (typeof candidate === 'string') {
      return candidate;
    }
    if (
      Array.isArray(candidate) &&
      candidate.every((item): item is string => typeof item === 'string')
    ) {
      return candidate;
    }
  }
  return null;
}

function itemToPatch(item: unknown): GuideRepairPatch | null {
  if (!isRecord(item)) {
    return null;
  }
  const pathCandidates = [
    item.path,
    item.field,
    item.key,
    item.location,
    item.target,
  ];
  const path = pathCandidates.find(
    (candidate): candidate is string =>
      typeof candidate === 'string' && candidate.trim().length > 0,
  );
  if (!path) {
    return null;
  }
  const value = patchValueFromRecord(item);
  if (value === null) {
    return null;
  }
  return { path: path.trim(), value };
}

function recordToPatches(record: Record<string, unknown>): GuideRepairPatch[] {
  const patches: GuideRepairPatch[] = [];
  for (const [path, rawValue] of Object.entries(record)) {
    if (typeof rawValue === 'string') {
      patches.push({ path, value: rawValue });
    } else if (
      Array.isArray(rawValue) &&
      rawValue.every((item): item is string => typeof item === 'string')
    ) {
      patches.push({ path, value: rawValue });
    } else if (isRecord(rawValue)) {
      const nested = itemToPatch({ ...rawValue, path });
      if (nested) {
        patches.push(nested);
      }
    }
  }
  return patches;
}

export function extractRepairPatches(
  response: GuideRepairResponse | unknown,
): GuideRepairPatch[] {
  if (Array.isArray(response)) {
    return response
      .map(itemToPatch)
      .filter((item): item is GuideRepairPatch => item !== null);
  }
  if (!isRecord(response)) {
    return [];
  }
  const listKeys = ['fields', 'repairs', 'patches', 'replacements', 'edits', 'items'];
  const patches: GuideRepairPatch[] = [];
  for (const key of listKeys) {
    const value = response[key];
    if (Array.isArray(value)) {
      for (const item of value) {
        const patch = itemToPatch(item);
        if (patch) {
          patches.push(patch);
        }
      }
    } else if (isRecord(value)) {
      patches.push(...recordToPatches(value));
    }
  }
  if (patches.length > 0) {
    return patches;
  }
  const direct = itemToPatch(response);
  if (direct) {
    return [direct];
  }
  return recordToPatches(response);
}

export function applyRepairPatches(
  content: GuideContent,
  patches: readonly GuideRepairPatch[],
): { content: GuideContent; appliedFields: string[] } {
  const next = deepClone(content);
  const appliedFields: string[] = [];
  for (const patch of patches) {
    // Repair answers are untrusted AI output: only replace a field that
    // already exists with a value of the same shape, never add a new field.
    const existing = getGuideValueAtPath(next, patch.path);
    const compatible = Array.isArray(patch.value)
      ? Array.isArray(existing) &&
        existing.every((item) => typeof item === 'string')
      : typeof existing === 'string';
    if (!compatible) {
      continue;
    }
    if (setGuideValueAtPath(next, patch.path, patch.value)) {
      if (!appliedFields.includes(patch.path)) {
        appliedFields.push(patch.path);
      }
    }
  }
  return { content: next, appliedFields };
}

function localized(
  locale: LocaleCode,
  en: string,
  ar: string,
): string {
  return locale === 'ar' ? ar : en;
}

// People, ignition sources and flammable things are moved away from danger,
// not taken apart: "remove the children", "take everyone out" or "remove
// flammable materials" is safety advice.
// The phrase must end there: "the flame sensor" or "the ignition source
// cover" is a part, not a flame or an ignition source.
const PEOPLE_OBJECT = String.raw`(?:the\s+|any\s+|all\s+)?(?:yourself|everyone|everybody|people|persons?|children|kids|pets|animals|anyone|family|others|occupants|ignition\s+sources?|sources?\s+of\s+ignition|(?:naked|open)\s+flames?|flames|(?:flammable|combustible)(?:\s+(?:materials?|items?|liquids?|things|objects|rags?|waste|products?))?)(?=\s*(?:$|[.,;:!?]|(?:from|away|out|outside|and|to|before|first|now|immediately|nearby)\b))`;

// A word inside the same clause (no punctuation), used for split verbs such as
// "take the old valve off".
const CLAUSE_WORD = String.raw`[\p{L}\p{N}'’-]+\s+`;

const HANDS_ON_VERB_RE = new RegExp(
  String.raw`\b(?:` +
    String.raw`remov(?:e|es|ed|ing)(?!\s+${PEOPLE_OBJECT})` +
    String.raw`|tak(?:e|es|ing|en)\s+(?:off|out|apart|down|away|up)\b` +
    String.raw`|(?:tak(?:e|es|ing|en)|took)\s+(?!${PEOPLE_OBJECT})(?:${CLAUSE_WORD}){1,6}?(?:off|out|apart|down)\b` +
    String.raw`|undo(?:es|ing|ne)?|unfasten(?:s|ed|ing)?|unclip(?:s|ped|ping)?|unhook(?:s|ed|ing)?` +
    String.raw`|pull(?:s|ed|ing)?\s+(?!${PEOPLE_OBJECT})(?:${CLAUSE_WORD}){0,6}?(?:off|out|apart|free|away)\b` +
    String.raw`|screw(?:s|ed|ing)?\s+(?:it\s+|them\s+)?(?:in|on|down|back|together)\b` +
    String.raw`|unscrew(?:s|ed|ing)?|unbolt(?:s|ed|ing)?|disconnect(?:s|ed|ing)?|reconnect(?:s|ed|ing)?|connect(?:s|ed|ing)?|attach(?:es|ed|ing)?|detach(?:es|ed|ing)?|loosen(?:s|ed|ing)?|tighten(?:s|ed|ing)?|adjust(?:s|ed|ing)?|install(?:s|ed|ing)?|replac(?:e|es|ed|ing)|cut(?:s|ting)?|drill(?:s|ed|ing)?|dismantl(?:e|es|ed|ing)|disassembl(?:e|es|ed|ing)|solder(?:s|ed|ing)?|weld(?:s|ed|ing)?|wir(?:e|es|ed|ing)|splic(?:e|es|ed|ing)|strip(?:s|ping|ped)?|pry(?:ing)?|pried|fit(?:s|ting|ted)?|mount(?:s|ed|ing)?|assembl(?:e|es|ed|ing)|drain(?:s|ed|ing)?|flush(?:es|ed|ing)?|discharg(?:e|es|ed|ing)?|open(?:s|ing)?\s+(?:the\s+)?(?:panel|cover|case|casing|housing)` +
    String.raw`)\b`,
  'iu',
);

// Kept for callers that only need Arabic folding; it is the shared normalizer.
function normalizeArabicMatchText(text: string): string {
  return normalizeSafetyMatchText(text);
}

// Arabic hands-on wording, matched as whole words after removing the
// attached prefixes و/ف, then ب/ل, then ال. Imperatives (with feminine ي and
// plural وا forms) and verbal nouns ("قم بإزالة ..."). "صف" is not listed:
// "وصف" (description) would match it once و is removed.
const AR_HANDS_ON_WORDS = new Set<string>([
  // Imperatives.
  'ازل', 'ازيلي', 'ازيلوا',
  'انزع', 'انزعي', 'انزعوا',
  'فك', 'فكي', 'فكوا',
  'فكك', 'فككي', 'فككوا',
  'اربط', 'اربطي', 'اربطوا',
  'صل', 'صلي', 'صلوا',
  'وصل', 'وصلي', 'وصلوا',
  'اوصل', 'اوصلي', 'اوصلوا',
  'اقطع', 'اقطعي', 'اقطعوا',
  'قص', 'قصي', 'قصوا',
  'استبدل', 'استبدلي', 'استبدلوا',
  'ابدل', 'ابدلي', 'ابدلوا',
  'ركب', 'ركبي', 'ركبوا',
  'شد', 'شدي', 'شدوا',
  'ارخ', 'ارخي', 'ارخوا',
  'ادر', 'اديري', 'اديروا',
  'اثقب', 'اثقبي', 'اثقبوا',
  'اسحب', 'اسحبي', 'اسحبوا',
  'اقتلع', 'اقتلعي', 'اقتلعوا',
  'ازح', 'ازيحي', 'ازيحوا',
  'افرغ', 'افرغي', 'افرغوا',
  'اخلع', 'اخلعي', 'اخلعوا',
  // Verbal nouns.
  'ازالة', 'نزع', 'تفكيك', 'ربط', 'توصيل', 'قطع', 'استبدال', 'تبديل',
  'تغيير', 'تركيب', 'ارخاء', 'لحم', 'ثقب', 'اخراج', 'سحب', 'خلع',
]);

// "افصل/فصل" (disconnect) is isolation only for power, water, gas or a whole
// device ("افصل الكهرباء", "افصل الفرن"), a pronoun ("افصله") or no object;
// for anything else (a regulator, valve, pipe or gas line) it is hands-on.
const AR_DISCONNECT_WORDS = new Set([
  'افصل', 'افصلي', 'افصلوا', 'فصل',
  'افصله', 'افصلها', 'افصليه', 'افصليها', 'افصلوه', 'افصلوها',
]);
// A pipe, hose, line, wire or regulator anywhere later in the clause makes
// "افصل" hands-on ("افصل الجهاز عن خط الغاز"), even after a device word.
const AR_DISCONNECT_PART_WORDS =
  '(?:ال)?(?:انبوب|انابيب|خرطوم|خراطيم|خط|وصلة|وصله|وصلات|سلك|اسلاك|كابل|منظم)';
const AR_DISCONNECT_PART_RE = new RegExp(
  String.raw`(?<![\p{L}])[وبل]?${AR_DISCONNECT_PART_WORDS}(?![\p{L}])`,
  'u',
);
const AR_DISCONNECT_OBJECTS =
  '(?:ال)?(?:كهرباء|تيار|طاقة|مقبس|قابس|ماء|مياه|غاز|امداد|مصدر|جهاز|فرن|سخان|مضخة|الة|غسالة|ثلاجة|ميكروويف|مايكروويف|مكيف|مروحة|قاطع|مفتاح)';
// Matched on the words after the verb.
const AR_DISCONNECT_ISOLATION_RE = new RegExp(
  String.raw`^(?:${AR_DISCONNECT_OBJECTS}(?![\p{L}])|(?:قبل|ثم)(?![\p{L}])|$)`,
  'u',
);
// "افتح" (open) is hands-on only for a panel, cover or casing.
const AR_OPEN_WORDS = new Set(['افتح', 'افتحي', 'افتحوا', 'فتح']);
const AR_OPEN_OBJECT_RE = /^(?:ال)?(?:لوحة|لوحه|غطاء|هيكل)/u;
// "اخرج" is both "take out" and "go out"; "اخرج من المنزل" is evacuation.
const AR_TAKE_OUT_WORDS = new Set(['اخرج', 'اخرجي', 'اخرجوا']);
const AR_EXIT_FOLLOWERS = new Set([
  'من', 'الى', 'فورا', 'حالا', 'بسرعة', 'خارج', 'للخارج', 'بعيدا',
]);
// "غير" is "change" at the start of an instruction but "not/other" elsewhere.
const AR_CHANGE_WORDS = new Set(['غير', 'غيري', 'غيروا']);
const AR_CHANGE_OBJECT_RE = /^(?:ال|هذه$|هذا$|ذلك$|تلك$)/u;
// "أزل المواد القابلة للاشتعال" (remove flammable materials) and "أزل
// العوائق" are safety advice, not hands-on work.
const AR_REMOVE_WORDS = new Set(['ازل', 'ازيلي', 'ازيلوا', 'ازالة']);
const AR_SAFE_REMOVAL_OBJECTS = new Set([
  'الاطفال', 'الناس', 'الاشخاص', 'الحيوانات', 'العوائق', 'مصادر',
]);
// "قطع الغيار" are spare parts, not cutting.
const AR_CUT_WORDS = new Set(['قطع']);

function arabicWordCandidates(word: string): string[] {
  const stage1 = [word];
  if (word.length > 2 && /^[وف]/u.test(word)) {
    stage1.push(word.slice(1));
  }
  const stage2 = [...stage1];
  for (const candidate of stage1) {
    if (candidate.length > 2 && /^[بل]/u.test(candidate)) {
      stage2.push(candidate.slice(1));
    }
  }
  const stage3 = [...stage2];
  for (const candidate of stage2) {
    if (candidate.length > 3 && candidate.startsWith('ال')) {
      stage3.push(candidate.slice(2));
    }
  }
  return stage3;
}

function arabicClauseHasHandsOn(clause: string): boolean {
  const words = clause.split(/[^\p{L}]+/u).filter((word) => word.length > 0);
  for (let index = 0; index < words.length; index += 1) {
    const candidates = arabicWordCandidates(words[index]!);
    const next = words[index + 1] ?? '';
    if (candidates.some((candidate) => AR_DISCONNECT_WORDS.has(candidate))) {
      const rest = words.slice(index + 1).join(' ');
      if (next && (!AR_DISCONNECT_ISOLATION_RE.test(rest) || AR_DISCONNECT_PART_RE.test(rest))) {
        return true;
      }
      continue;
    }
    if (candidates.some((candidate) => AR_OPEN_WORDS.has(candidate))) {
      if (AR_OPEN_OBJECT_RE.test(next)) {
        return true;
      }
      continue;
    }
    if (candidates.some((candidate) => AR_TAKE_OUT_WORDS.has(candidate))) {
      if (next && !AR_EXIT_FOLLOWERS.has(next)) {
        return true;
      }
      continue;
    }
    if (candidates.some((candidate) => AR_CHANGE_WORDS.has(candidate))) {
      if (index === 0 && AR_CHANGE_OBJECT_RE.test(next)) {
        return true;
      }
      continue;
    }
    if (candidates.some((candidate) => AR_CUT_WORDS.has(candidate)) && next === 'الغيار') {
      continue;
    }
    if (
      candidates.some((candidate) => AR_REMOVE_WORDS.has(candidate)) &&
      (AR_SAFE_REMOVAL_OBJECTS.has(next) ||
        (/^(?:ال)?مواد$/u.test(next) && (words[index + 2] ?? '').startsWith('القابلة')))
    ) {
      continue;
    }
    if (candidates.some((candidate) => AR_HANDS_ON_WORDS.has(candidate))) {
      return true;
    }
  }
  return false;
}

const NEGATIVE_TOKEN_RE =
  /\b(?:do\s+not|don't|don’t|must\s+not|mustn['’]t|should\s+not|shouldn['’]t|cannot|can['’]t|no\s+need\s+to|never|avoid|without)\b|(?:^|[^\p{L}])(?:لا|ولا|لم|ولم|لن|ولن|تجنب|اياك|إياك|ممنوع|عدم)(?=$|[^\p{L}])/iu;

const ISOLATION_TARGET_WORDS_EN =
  '(?:water|power|electricity|gas|supply|mains|heater|appliance|pump|engine|breaker|circuit|stopcock)';

const ISOLATION_STEP_RE = new RegExp(
  String.raw`(?:\b(?:turn\s+off|switch\s+off|shut\s+off` +
    String.raw`|(?:turn|switch|shut)\s+(?:the\s+|your\s+)?(?:[\p{L}-]+\s+){0,3}?${ISOLATION_TARGET_WORDS_EN}\s+off` +
    String.raw`|unplug|pull\s+(?:out\s+)?(?:the\s+)?(?:power\s+)?plug(?:\s+out)?|disconnect\s+(?:the\s+)?(?:power|electricity|supply|appliance|pump|heater|device|unit)(?![^.!?;:,\n]*\b(?:pipe|hose|line|cable|wire|lead|fitting|connection|union|regulator|tube)s?\b)` +
    String.raw`|cut\s+(?:off\s+)?(?:the\s+)?(?:power|electricity|gas|water|fuel)(?:\s+supply)?(?![^.!?;:,\n]*\b(?:pipe|hose|line|cable|wire|lead|fitting|connection|union|regulator|tube)s?\b)` +
    String.raw`|isolate|close\s+(?:the\s+)?(?:nearest\s+)?(?:isolation\s+)?(?:water\s+)?valve|close\s+(?:the\s+)?(?:cold\s+)?(?:water\s+)?inlet|trip\s+the\s+breaker|switch\s+off\s+the\s+breaker|lock\s*(?:out)?|prove\s+(?:the\s+circuit\s+)?(?:is\s+)?dead|depressuri[sz]e|relieve\s+(?:the\s+)?pressure|release\s+(?:the\s+)?pressure|drain\s+(?:the\s+)?(?:water|tank|system)|park\s+(?:the\s+vehicle\s+)?on\s+level\s+ground|set\s+the\s+parking\s+brake|remove\s+(?:the\s+)?(?:ignition\s+)?key|discharge\s+(?:the\s+)?capacitors?|let\s+(?:the\s+)?(?:engine|tank)\s+cool)\b` +
    String.raw`|(?:[اأ]طفئ|[اأ]غلق\s+(?:[اأ]قرب\s+)?(?:ال)?(?:صمام|محبس|مفتاح|قاطع|مدخل|مصدر|اسطوانة|[اأ]سطوانة|ماء|مياه|[اإ]مداد|الماء|المياه|الامداد|[اإ]لامداد)` +
    String.raw`|افصل(?:(?:ي|و)?(?:ه|ها)(?![\p{L}])|(?:ي|وا)?(?=\s+${AR_DISCONNECT_OBJECTS}(?![\p{L}])|\s+(?:قبل|ثم)\s|\s*(?:[.,،؛!؟\n]|$)))(?![^.!?؟;:,،؛\n]*(?<![\p{L}])[وبل]?${AR_DISCONNECT_PART_WORDS}(?![\p{L}]))` +
    String.raw`|ا?قطع(?:ي|وا)?\s+(?:ال)?(?:كهرباء|تيار|ماء|مياه|غاز|امداد|طاقة)|(?:انزع|ازل|اسحب)(?:ي|وا)?\s+(?:ال)?مفتاح` +
    String.raw`|اعزل|(?<![\p{L}])[وف]?عزل\s+(?:[\p{L}]+\s+){0,3}?(?:ال)?(?:ماء|مياه|كهرباء|طاقة|غاز|مصدر|امداد|صمام|دائرة|قاطع|مضخة|سخان)` +
    String.raw`|اقفل\s+(?:ال)?(?:قاطع|مفتاح|صمام|محبس|مدخل)|[اأ]وقف\s+(?:ال)?(?:الة|[اآ]لة|المحرك|المضخة)|خفف\s+(?:ال)?ضغط|فرغ\s+(?:ال)?(?:ماء|خزان)|ارفع\s+(?:ال)?مركبة|شغل\s+فرامل\s+اليد))`,
  'iu',
);

const ISOLATION_STEP_GLOBAL_RE = new RegExp(ISOLATION_STEP_RE.source, 'giu');

const ISOLATION_REQUIREMENT_RE =
  /(?:\b(?:unplug|disconnect\s+(?:the\s+)?(?:power|electricity|supply|appliance|pump|heater|device)|switch\s+off|turn\s+off|shut\s+off|isolate|close\s+(?:the\s+)?(?:nearest\s+)?(?:isolation\s+)?(?:water\s+)?valve|close\s+(?:the\s+)?(?:cold\s+)?(?:water\s+)?inlet|breaker|lock\s*or\s*tag|lockout|prove\s+(?:the\s+circuit\s+)?(?:is\s+)?dead|relieve\s+(?:the\s+)?(?:fuel\s+)?pressure|depressuri[sz]e|park\s+(?:the\s+vehicle\s+)?on\s+level\s+ground|set\s+the\s+parking\s+brake|remove\s+(?:the\s+)?key|turn\s+the\s+heat\s+off|switch\s+off|let\s+(?:the\s+)?(?:engine|tank)\s+cool|close\s+(?:the\s+)?cold\s+water)\b|(?:[اأ]طفئ|[اأ]غلق|افصل|اعزل|عزل|القاطع|صمام\s*العزل|صمام|المفتاح\s*الرئيسي|[اأ]قرب\s+صمام|خفف\s+(?:ال)?ضغط|[اأ]وقف\s+(?:ال)?(?:الة|[اآ]لة|المحرك|المضخة)|[اأ]غلق\s+(?:مدخل\s+)?(?:ال)?ماء|شغل\s+فرامل\s+اليد))/iu;

const ISOLATION_TARGET_NOUNS_EN =
  '(?:water|supply|electricity|power|gas|energy|fuel|heater|appliance|circuit|pump|steam|system|mains|valve|breaker|pipe)';

// A word between "isolate" and its target; a preposition means the target is
// a place ("isolated from the area near the water heater"), not the object.
const ISOLATION_GAP_WORD = String.raw`(?:(?!(?:from|near|away|around|beside|by|in|at|of)\s)[\p{L}-]+\s+)`;

const ISOLATION_TARGET_EN_RE = new RegExp(
  String.raw`\bisolat(?:e|es|ing)\s+(?:the\s+|your\s+)?${ISOLATION_GAP_WORD}{0,3}?${ISOLATION_TARGET_NOUNS_EN}\b` +
    String.raw`|\b${ISOLATION_TARGET_NOUNS_EN}\s+(?:is|are|has\s+been|have\s+been|was)\s+(?:now\s+)?isolated\b`,
  'iu',
);

const ISOLATION_TARGET_NOUNS_AR =
  '(?:ال)?(?:ماء|مياه|كهرباء|طاقة|غاز|مصدر|امداد|صمام|دائرة|قاطع|مضخة|سخان)';

const ISOLATION_TARGET_AR_RE = new RegExp(
  String.raw`(?<![\p{L}])[وف]?(?:اعزل|عزل)(?:ي|وا)?\s+(?:[\p{L}]+\s+){0,3}?${ISOLATION_TARGET_NOUNS_AR}(?![\p{L}])` +
    String.raw`|(?<![\p{L}])${ISOLATION_TARGET_NOUNS_AR}\s+(?:الان\s+)?(?:معزول|معزولة)(?![\p{L}])`,
  'u',
);

// Each field is its own line, so a clause never runs from one field into the
// next.
function stepText(step: GuideStep): string {
  return [
    step.title,
    step.goal,
    ...step.instructions,
    step.observe,
    step.doneWhen,
    ...step.warnings,
  ].join('\n');
}

function stepIsolationText(step: GuideStep): string {
  return [
    step.title,
    step.goal,
    ...step.instructions,
    step.observe,
    step.doneWhen,
  ].join('\n');
}

const CLAUSE_BREAK_RE = /\r?\n|(?<=[.!?؟۔])\s+|[,;:،؛—–]/u;
const CONJUNCTION_SPLIT_RE = /\s+(and|then|but|so|or|nor|ثم|لكن|أو|او)\s+/u;
const ALTERNATIVE_CONJUNCTION_RE = /^(?:or|nor|أو|او)$/u;
const CONDITION_OPENER_RE =
  /\b(?:if|unless|when|whenever)\b|(?:^|[^\p{L}])(?:اذا|واذا|فاذا|لو|ولو)(?=$|[^\p{L}])/iu;
// Negations that describe a condition ("cannot be turned", "إذا لم"); an order
// such as "never" or "avoid" still cuts the clause after a condition.
const CONDITIONAL_NEGATION_RE =
  /^(?:cannot|can['’]t|do\s+not|don['’]t|without|لم|ولم)$/iu;

// Splits text into clauses and cuts each clause at its first negation, so
// "Do not remove the cover" or "You must not turn off the water" count as
// neither hands-on nor isolation. A negation also covers the alternatives
// joined to it by "or": "Do not force a seized valve or old plastic fitting".
function positiveClauses(
  text: string,
  opts: { conditionalNegationCuts?: boolean } = {},
): string[] {
  const conditionalNegationCuts = opts.conditionalNegationCuts ?? true;
  const positive: string[] = [];
  for (const segment of text.split(CLAUSE_BREAK_RE)) {
    // With the capture group, odd entries are the conjunctions.
    const parts = segment.split(CONJUNCTION_SPLIT_RE);
    let negated = false;
    for (let index = 0; index < parts.length; index += 2) {
      const conjunction = index > 0 ? (parts[index - 1] ?? '') : '';
      if (negated && ALTERNATIVE_CONJUNCTION_RE.test(conjunction)) {
        continue;
      }
      negated = false;
      let clause = (parts[index] ?? '').trim();
      let negation = NEGATIVE_TOKEN_RE.exec(clause);
      if (
        negation &&
        !conditionalNegationCuts &&
        CONDITIONAL_NEGATION_RE.test(negation[0].replace(/^[^\p{L}]+/u, '')) &&
        CONDITION_OPENER_RE.test(clause.slice(0, negation.index))
      ) {
        // "If the nut cannot be turned by hand use a wrench to undo it": the
        // negation belongs to the condition, so the clause is cut only at a
        // later negation.
        const offset = negation.index + negation[0].length;
        const later = NEGATIVE_TOKEN_RE.exec(clause.slice(offset));
        negation = later
          ? Object.assign(later, { index: later.index + offset })
          : null;
      }
      if (negation) {
        clause = clause.slice(0, negation.index).trim();
        negated = true;
      }
      if (clause.length > 0) {
        positive.push(clause);
      }
    }
  }
  return positive;
}

function positiveSentenceText(text: string): string {
  return positiveClauses(text).join(' ');
}

// A negation inside a condition does not hide a hands-on action; isolation
// checks keep cutting there, so "If you cannot turn off the water, ..." is
// never taken as isolation.
function containsHandsOnAction(text: string): boolean {
  return positiveClauses(normalizeSafetyMatchText(text), {
    conditionalNegationCuts: false,
  }).some(
    (clause) => HANDS_ON_VERB_RE.test(clause) || arabicClauseHasHandsOn(clause),
  );
}

function containsIsolationAction(text: string): boolean {
  return positiveClauses(normalizeSafetyMatchText(text)).some((clause) =>
    ISOLATION_STEP_RE.test(clause),
  );
}

// Removes a reason clause such as "before loosening fittings" or "قبل فك
// الوصلات", stopping at the next comma or sentence end. "Before you start,
// unscrew ..." is not a reason clause, so the action after the comma stays.
// "after ..." is not removed: what comes after "after" is work done first.
function withoutRationaleClauses(text: string): string {
  return text
    .replace(/\b(?:before|prior\s+to)\s+\p{L}+ing\b[^.!?؟۔,;،\n]*/giu, ' ')
    .replace(/(?<![\p{L}])[وف]?قبل\s+[^.!?؟۔,;،\n]*/gu, ' ');
}

// True when the text holds a hands-on action other than its isolation
// wording ("Disconnect the power", "افصل الكهرباء") and its reason clauses.
function handsOnOutsideIsolation(text: string): boolean {
  const normalized = normalizeSafetyMatchText(text);
  const rest = withoutRationaleClauses(
    normalized.replace(ISOLATION_STEP_GLOBAL_RE, ' '),
  );
  return containsHandsOnAction(rest);
}

// A free-text entry is hands-on when it holds a hands-on action; an isolation
// instruction ("Turn off the gas at the meter.") is judged without its
// isolation wording.
function entryIsHandsOn(text: string): boolean {
  return containsIsolationAction(text)
    ? handsOnOutsideIsolation(text)
    : containsHandsOnAction(text);
}

// In a professional-only guide, discharging a capacitor is the lethal part of
// the job, not isolation, even though it counts as isolation elsewhere.
const PRO_ONLY_HANDS_ON_RE =
  /\bdischarg(?:e|es|ed|ing)\b|(?<![\p{L}])[وف]?(?:ا?فرغ(?:ي|وا)?|تفريغ)\s+(?:ال)?مكثف/iu;

function hasProfessionalOnlyHandsOnClause(text: string): boolean {
  return positiveClauses(normalizeSafetyMatchText(text), {
    conditionalNegationCuts: false,
  }).some((clause) =>
    PRO_ONLY_HANDS_ON_RE.test(clause),
  );
}

function professionalOnlyHandsOn(text: string): boolean {
  return entryIsHandsOn(text) || hasProfessionalOnlyHandsOnClause(text);
}

// Shared with the example result checker so professional-only free-text
// instructions are judged by the same rule as the guide safety scrubber.
export function textHasProfessionalOnlyHandsOn(text: string): boolean {
  return professionalOnlyHandsOn(text);
}

export function stepHasProfessionalOnlyHandsOn(step: GuideStep): boolean {
  return professionalOnlyHandsOn(stepText(step));
}

export function stepIsHandsOn(step: GuideStep): boolean {
  const normalizedKind = normalizeGuideStepKind(step.kind);
  const text = stepText(step);
  if (containsIsolationAction(text)) {
    return handsOnOutsideIsolation(text);
  }
  if (containsHandsOnAction(text)) {
    return true;
  }
  if (
    normalizedKind === 'make_safe' ||
    normalizedKind === 'understand' ||
    normalizedKind === 'prepare' ||
    normalizedKind === 'ask'
  ) {
    return false;
  }
  // A step without a kind is treated as hands-on unless it is clearly an
  // information or safety step.
  return true;
}

export function stepIsIsolation(step: GuideStep): boolean {
  const text = stepIsolationText(step);
  if (containsIsolationAction(text)) {
    return true;
  }
  const normalizedKind = normalizeGuideStepKind(step.kind);
  const positiveText = positiveSentenceText(normalizeSafetyMatchText(text));
  if (
    normalizedKind === 'make_safe' &&
    (ISOLATION_TARGET_EN_RE.test(positiveText) ||
      ISOLATION_TARGET_AR_RE.test(positiveText))
  ) {
    return true;
  }
  return false;
}

export function riskIsolationRequirements(
  risk: RiskAssessment | null | undefined,
  locale: LocaleCode,
): string[] {
  if (!risk) {
    return [];
  }
  const matches: string[] = [];
  for (const requirement of risk.requirements) {
    const en = requirement.text.en.trim();
    const ar = requirement.text.ar.trim();
    if (
      ISOLATION_REQUIREMENT_RE.test(en) ||
      ISOLATION_REQUIREMENT_RE.test(normalizeArabicMatchText(ar))
    ) {
      const text = localized(locale, en || ar, ar || en);
      if (text) {
        matches.push(text);
      }
    }
  }
  if (matches.length > 0) {
    return Array.from(new Set(matches));
  }
  if (risk.level !== 'low') {
    for (const hazard of risk.hazards) {
      const en = hazard.whatToDo.en.trim();
      const ar = hazard.whatToDo.ar.trim();
      if (
        ISOLATION_REQUIREMENT_RE.test(en) ||
        ISOLATION_REQUIREMENT_RE.test(normalizeArabicMatchText(ar))
      ) {
        const text = localized(locale, en || ar, ar || en);
        if (text) {
          matches.push(text);
        }
      }
    }
  }
  return Array.from(new Set(matches));
}

export function riskRequiresIsolation(
  risk: RiskAssessment | null | undefined,
  locale: LocaleCode = 'en',
): boolean {
  return riskIsolationRequirements(risk, locale).length > 0;
}

function uniqueStepKey(base: string, existing: ReadonlySet<string>): string {
  if (!existing.has(base)) {
    return base;
  }
  let suffix = 2;
  let candidate = `${base}-${suffix}`;
  while (existing.has(candidate)) {
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }
  return candidate;
}

function makeSafeFallbackSteps(
  risk: RiskAssessment | null | undefined,
  locale: LocaleCode,
  existingKeys: Set<string>,
): GuideStep[] {
  const t = locale === 'ar' ? arGuides : enGuides;
  const hazardTexts = (risk?.hazards ?? [])
    .map((hazard) =>
      localized(
        locale,
        hazard.whatToDo.en || hazard.why.en || hazard.title.en,
        hazard.whatToDo.ar || hazard.why.ar || hazard.title.ar,
      ),
    )
    .filter((text) => text.trim().length > 0);
  const requirementTexts = (risk?.requirements ?? [])
    .map((item) => localized(locale, item.text.en, item.text.ar))
    .filter((text) => text.trim().length > 0);
  const safeTexts = Array.from(new Set([...requirementTexts, ...hazardTexts])).slice(0, 5);
  const professional = risk?.professional
    ? localized(locale, risk.professional.en, risk.professional.ar)
    : localized(locale, t.professionalFallback, t.professionalFallback);

  const makeStep = (
    kind: string,
    baseKey: string,
    title: string,
    goal: string,
    instructions: string[],
  ): GuideStep => {
    const key = uniqueStepKey(baseKey, existingKeys);
    existingKeys.add(key);
    return {
      key,
      title,
      goal,
      kind,
      toolKeys: [],
      materialKeys: [],
      instructions: instructions.length > 0 ? instructions : [title],
      observe: localized(
        locale,
        'Check that the area and the people around you are safe.',
        'تأكد من أن المكان ومن حولك آمنون.',
      ),
      doneWhen: localized(
        locale,
        'You understand the risk and the area is safe.',
        'تفهم الخطر والمكان آمن.',
      ),
      mistakes: [],
      problems: [],
      warnings: [],
      photoCheck: '',
      visualHint: '',
      factIds: [],
    };
  };

  return [
    makeStep(
      'understand',
      'professional-understand',
      localized(locale, t.professionalSteps.understandTitle, t.professionalSteps.understandTitleAr),
      localized(locale, t.professionalSteps.understandGoal, t.professionalSteps.understandGoalAr),
      [
        ...(risk?.hazards ?? []).map((hazard) =>
          localized(
            locale,
            `${hazard.title.en}: ${hazard.why.en}`,
            `${hazard.title.ar}: ${hazard.why.ar}`,
          ),
        ),
      ].slice(0, 5),
    ),
    makeStep(
      'make_safe',
      'professional-make-safe',
      localized(locale, t.professionalSteps.makeSafeTitle, t.professionalSteps.makeSafeTitleAr),
      localized(locale, t.professionalSteps.makeSafeGoal, t.professionalSteps.makeSafeGoalAr),
      safeTexts,
    ),
    makeStep(
      'prepare',
      'professional-prepare',
      localized(locale, t.professionalSteps.prepareTitle, t.professionalSteps.prepareTitleAr),
      localized(locale, t.professionalSteps.prepareGoal, t.professionalSteps.prepareGoalAr),
      [t.professionalSteps.prepareInstruction],
    ),
    makeStep(
      'ask',
      'professional-ask',
      localized(locale, t.professionalSteps.askTitle, t.professionalSteps.askTitleAr),
      localized(locale, t.professionalSteps.askGoal, t.professionalSteps.askGoalAr),
      [
        localized(
          locale,
          t.professionalSteps.askInstruction.replace('{professional}', professional),
          t.professionalSteps.askInstructionAr.replace('{professional}', professional),
        ),
      ],
    ),
  ];
}

function keepSafeEntries(entries: readonly string[]): string[] {
  return entries.filter((entry) => !professionalOnlyHandsOn(entry));
}

export function enforceProfessionalOnly(
  content: GuideContent,
  opts: {
    riskLevel?: RiskLevel;
    risk?: RiskAssessment | null;
    locale?: LocaleCode;
  } = {},
): {
  content: GuideContent;
  removedHandsOnSteps: string[];
  fallbackUsed: boolean;
  removedStepKeys: string[];
} {
  if (opts.riskLevel !== 'professional_only' && opts.risk?.level !== 'professional_only') {
    return {
      content,
      removedHandsOnSteps: [],
      fallbackUsed: false,
      removedStepKeys: [],
    };
  }
  const next = deepClone(content);
  const locale: LocaleCode = opts.locale ?? 'en';
  const kept: GuideStep[] = [];
  const removedStepKeys: string[] = [];
  const removedHandsOnSteps: string[] = [];

  for (const step of next.steps) {
    const normalizedKind = normalizeGuideStepKind(step.kind);
    const text = stepText(step);
    // A make-safe step is judged without its isolation wording and reason
    // clause, so "Disconnect the power at the main breaker." stays.
    const isolationStep =
      (normalizedKind === null || normalizedKind === 'make_safe') &&
      containsIsolationAction(text);
    const hasHandsOnText =
      (isolationStep ? handsOnOutsideIsolation(text) : containsHandsOnAction(text)) ||
      hasProfessionalOnlyHandsOnClause(text);
    const kindAllowed = normalizedKind === null
      ? !hasHandsOnText
      : isProfessionalOnlyStepKind(normalizedKind);

    if (kindAllowed && !hasHandsOnText) {
      if (!normalizedKind) {
        step.kind = /ask|call|professional|اسأل|اتصل|فني/iu.test(text)
          ? 'ask'
          : /safe|isolate|unplug|turn off|أمان|اعزل|افصل/iu.test(text)
            ? 'make_safe'
            : /prepare|gather|check|جهز|حضر/iu.test(text)
              ? 'prepare'
              : 'understand';
      } else {
        step.kind = normalizedKind;
      }
      step.mistakes = keepSafeEntries(step.mistakes);
      step.problems = step.problems.filter(
        (problem) =>
          !professionalOnlyHandsOn(problem.sign) &&
          !professionalOnlyHandsOn(problem.cause) &&
          !professionalOnlyHandsOn(problem.action),
      );
      step.warnings = keepSafeEntries(step.warnings);
      kept.push(step);
    } else {
      removedStepKeys.push(step.key);
      removedHandsOnSteps.push(step.key || step.title);
    }
  }
  next.troubleshooting = next.troubleshooting.map((item) => ({
    ...item,
    diagnose: keepSafeEntries(item.diagnose),
    fix: keepSafeEntries(item.fix),
  }));
  // Professional-only guides never show the dangerous part step by step, in
  // any free-text list.
  next.finalCheck = {
    ...next.finalCheck,
    checklist: next.finalCheck.checklist.filter((item) => !professionalOnlyHandsOn(item.text)),
    tests: keepSafeEntries(next.finalCheck.tests),
    expected: keepSafeEntries(next.finalCheck.expected),
    maintenance: keepSafeEntries(next.finalCheck.maintenance),
  };
  next.preparation = {
    workspace: keepSafeEntries(next.preparation.workspace),
    inspect: keepSafeEntries(next.preparation.inspect),
    isolate: keepSafeEntries(next.preparation.isolate),
    precautions: keepSafeEntries(next.preparation.precautions),
    checkBefore: keepSafeEntries(next.preparation.checkBefore),
    unsuitableIf: keepSafeEntries(next.preparation.unsuitableIf),
  };
  next.emergency = {
    ...next.emergency,
    actions: keepSafeEntries(next.emergency.actions),
  };

  let fallbackUsed = false;
  if (kept.length < GUIDE_MIN_STEPS) {
    fallbackUsed = true;
    const existingKeys = new Set(kept.map((step) => step.key));
    const fallback = makeSafeFallbackSteps(opts.risk, locale, existingKeys);
    const existingKinds = new Set(kept.map((step) => normalizeGuideStepKind(step.kind)));
    for (const fallbackStep of fallback) {
      if (kept.length >= GUIDE_MIN_STEPS) {
        break;
      }
      if (!existingKinds.has(normalizeGuideStepKind(fallbackStep.kind))) {
        kept.push(fallbackStep);
        existingKinds.add(normalizeGuideStepKind(fallbackStep.kind));
      }
    }
    if (kept.length < GUIDE_MIN_STEPS) {
      // Keep adding any remaining safe templates with fresh keys.
      const extraKeys = new Set(kept.map((step) => step.key));
      for (const fallbackStep of makeSafeFallbackSteps(opts.risk, locale, extraKeys)) {
        if (kept.length >= GUIDE_MIN_STEPS) {
          break;
        }
        if (!kept.some((step) => step.key === fallbackStep.key)) {
          kept.push(fallbackStep);
        }
      }
    }
  }

  next.steps = kept;

  const usedToolKeys = new Set<string>();
  for (const step of next.steps) {
    for (const key of step.toolKeys) {
      usedToolKeys.add(key);
    }
  }
  for (const tool of next.tools) {
    if (!usedToolKeys.has(tool.key) && tool.group !== 'optional') {
      tool.group = 'optional';
    }
  }

  return {
    content: next,
    removedHandsOnSteps,
    fallbackUsed,
    removedStepKeys,
  };
}

export function insertIsolationStepIfNeeded(
  content: GuideContent,
  opts: {
    risk?: RiskAssessment | null;
    riskLevel?: RiskLevel;
    locale?: LocaleCode;
  } = {},
): {
  content: GuideContent;
  inserted: boolean;
  insertedKey?: string;
} {
  const riskLevel = opts.riskLevel ?? opts.risk?.level ?? 'low';
  const locale: LocaleCode = opts.locale ?? 'en';
  if (riskLevel === 'low') {
    return { content, inserted: false };
  }
  // A professional-only guide never gets hands-on text, not even inside the
  // inserted isolation step (hazard advice can come from the AI).
  const requiredTexts = riskIsolationRequirements(opts.risk, locale).filter(
    (text) => riskLevel !== 'professional_only' || !professionalOnlyHandsOn(text),
  );
  if (requiredTexts.length === 0) {
    return { content, inserted: false };
  }

  const next = deepClone(content);
  const firstHandsOnIndex = next.steps.findIndex((step) => stepIsHandsOn(step));
  const searchEnd =
    firstHandsOnIndex >= 0 ? firstHandsOnIndex : next.steps.length;
  const hasIsolationBefore = next.steps
    .slice(0, searchEnd)
    .some((step) => stepIsIsolation(step));
  if (hasIsolationBefore) {
    return { content: next, inserted: false };
  }
  if (
    firstHandsOnIndex < 0 &&
    next.steps.some((step) => stepIsIsolation(step))
  ) {
    return { content: next, inserted: false };
  }

  const t = locale === 'ar' ? arGuides : enGuides;
  const existingKeys = new Set(next.steps.map((step) => step.key));
  const key = uniqueStepKey('safety-isolation', existingKeys);
  const isolationStep: GuideStep = {
    key,
    title: locale === 'ar' ? t.safety.insertedTitleAr : t.safety.insertedTitle,
    goal: locale === 'ar' ? t.safety.insertedGoalAr : t.safety.insertedGoal,
    kind: 'make_safe',
    toolKeys: [],
    materialKeys: [],
    instructions: requiredTexts,
    observe:
      locale === 'ar' ? t.safety.insertedObserveAr : t.safety.insertedObserve,
    doneWhen:
      locale === 'ar' ? t.safety.insertedDoneWhenAr : t.safety.insertedDoneWhen,
    mistakes: [],
    problems: [],
    warnings: [],
    photoCheck: '',
    visualHint: '',
    factIds: [],
  };
  // The isolation step goes first so no hands-on step can appear before it,
  // even if the AI labelled an earlier hands-on step as "prepare".
  next.steps.splice(0, 0, isolationStep);
  return { content: next, inserted: true, insertedKey: key };
}

export function enforceGuideSafety(
  content: GuideContent,
  opts: {
    risk?: RiskAssessment | null;
    riskLevel?: RiskLevel;
    locale?: LocaleCode;
  } = {},
): {
  content: GuideContent;
  insertedIsolationStep: boolean;
  removedHandsOnSteps: string[];
  professionalOnlyFallback: boolean;
  removedStepKeys: string[];
} {
  const riskLevel = opts.riskLevel ?? opts.risk?.level ?? 'low';
  const professional = enforceProfessionalOnly(content, {
    riskLevel,
    risk: opts.risk,
    locale: opts.locale,
  });
  const isolation = insertIsolationStepIfNeeded(professional.content, {
    riskLevel,
    risk: opts.risk,
    locale: opts.locale,
  });
  return {
    content: isolation.content,
    insertedIsolationStep: isolation.inserted,
    removedHandsOnSteps: professional.removedHandsOnSteps,
    professionalOnlyFallback: professional.fallbackUsed,
    removedStepKeys: professional.removedStepKeys,
  };
}

export function sourceTypeToTrust(
  sourceType: GuideSourcePassage['sourceType'],
): TrustLevel {
  switch (sourceType) {
    case 'manufacturer':
      return 'manufacturer';
    case 'standard':
      return 'standard';
    case 'professional':
      return 'expert';
    default:
      return 'user_document';
  }
}

type PageRange = { from: number; to: number };

function formatPageRanges(ranges: readonly PageRange[]): string {
  const valid = ranges
    .filter(
      (range) =>
        Number.isFinite(range.from) &&
        Number.isFinite(range.to) &&
        range.from > 0 &&
        range.to > 0,
    )
    .map((range) => ({
      from: Math.min(range.from, range.to),
      to: Math.max(range.from, range.to),
    }))
    .sort((a, b) => a.from - b.from || a.to - b.to);
  const merged: PageRange[] = [];
  for (const range of valid) {
    const last = merged[merged.length - 1];
    if (last && range.from <= last.to + 1) {
      last.to = Math.max(last.to, range.to);
    } else {
      merged.push({ ...range });
    }
  }
  return merged
    .map((range) => (range.from === range.to ? String(range.from) : `${range.from}-${range.to}`))
    .join(', ');
}

export function buildGuideSources(
  content: GuideContent,
  input: {
    facts: readonly GuideSourceFact[];
    passages?: readonly GuideSourcePassage[];
    documents?: readonly GuideSourceDocument[];
    locale?: LocaleCode;
  },
): GuideSource[] {
  const factById = new Map(input.facts.map((fact) => [fact.id, fact]));
  const docById = new Map(
    (input.documents ?? []).map((document) => [document.id, document]),
  );
  const referencedIds = new Set<string>();
  for (const step of content.steps) {
    for (const id of step.factIds) {
      referencedIds.add(id);
    }
  }
  for (const field of collectGuideTextFields(content)) {
    for (const id of extractFactTokenIds(field.value)) {
      referencedIds.add(id);
    }
  }

  type Group = {
    documentId: string;
    title: string;
    trust: TrustLevel;
    ranges: PageRange[];
  };
  const groups = new Map<string, Group>();
  const addGroup = (
    documentId: string,
    title: string,
    trust: TrustLevel,
    range: PageRange | null,
  ) => {
    if (!documentId) {
      return;
    }
    const key = `${documentId}|${trust}`;
    let group = groups.get(key);
    if (!group) {
      group = {
        documentId,
        title: title || docById.get(documentId)?.title || documentId,
        trust,
        ranges: [],
      };
      groups.set(key, group);
    } else if (!group.title && title) {
      group.title = title;
    }
    if (range) {
      group.ranges.push(range);
    }
  };

  for (const factId of referencedIds) {
    const fact = factById.get(factId);
    if (!fact || !fact.documentId) {
      continue;
    }
    if (fact.verified === false) {
      continue;
    }
    const doc = docById.get(fact.documentId);
    const title =
      fact.documentTitle ?? doc?.title ?? fact.name ?? fact.documentId;
    const trust = fact.trust ?? (doc ? sourceTypeToTrust(doc.sourceType) : 'general_ai');
    const range =
      fact.page && fact.page > 0 ? { from: fact.page, to: fact.page } : null;
    addGroup(fact.documentId, title, trust, range);
  }

  for (const passage of input.passages ?? []) {
    const range =
      passage.pageFrom > 0 && passage.pageTo > 0
        ? { from: passage.pageFrom, to: passage.pageTo }
        : null;
    const doc = docById.get(passage.documentId);
    const trust = sourceTypeToTrust(doc?.sourceType ?? passage.sourceType);
    addGroup(
      passage.documentId,
      passage.title || doc?.title || passage.documentId,
      trust,
      range,
    );
  }

  return Array.from(groups.values())
    .map((group) => ({
      documentId: group.documentId,
      title: group.title,
      pages: formatPageRanges(group.ranges),
      trust: group.trust,
    }))
    .sort(
      (a, b) =>
        a.documentId.localeCompare(b.documentId) ||
        a.trust.localeCompare(b.trust),
    );
}

export function findMissingTopics(
  topics: readonly string[],
  facts: readonly {
    name?: string;
    value?: string | number;
    unit?: string | null;
  }[],
  measurements: readonly {
    name?: string;
    value?: string | number;
    unit?: string | null;
  }[] = [],
): string[] {
  const missing: string[] = [];
  const haystack = [
    ...facts.map((fact) => `${fact.name ?? ''} ${fact.value ?? ''} ${fact.unit ?? ''}`),
    ...measurements.map(
      (measurement) =>
        `${measurement.name ?? ''} ${measurement.value ?? ''} ${measurement.unit ?? ''}`,
    ),
  ]
    .join('\n')
    .toLowerCase();
  for (const rawTopic of topics) {
    const topic = rawTopic.trim();
    if (!topic) {
      continue;
    }
    const words = topic
      .toLowerCase()
      .match(/[\p{L}\p{N}]{3,}/gu)
      ?.filter(
        (word) =>
          !['the', 'and', 'for', 'with', 'of', 'في', 'من', 'على', 'إلى'].includes(word),
      );
    const matched =
      (words && words.length > 0
        ? words.some((word) => haystack.includes(word))
        : haystack.includes(topic.toLowerCase())) ||
      haystack.includes(topic.toLowerCase());
    if (!matched) {
      missing.push(topic);
    }
  }
  return Array.from(new Set(missing));
}

export function ensureUniqueGuideKeys(content: GuideContent): GuideContent {
  const next = deepClone(content);
  const toolKeys = new Set<string>();
  next.tools.forEach((tool: GuideTool, index) => {
    if (!tool.key || toolKeys.has(tool.key)) {
      const base = tool.key || `tool-${index + 1}`;
      let candidate = base;
      let suffix = 2;
      while (toolKeys.has(candidate)) {
        candidate = `${base}-${suffix}`;
        suffix += 1;
      }
      tool.key = candidate;
    }
    toolKeys.add(tool.key);
  });
  const materialKeys = new Set<string>();
  next.materials.forEach((material: GuideMaterial, index) => {
    if (!material.key || materialKeys.has(material.key)) {
      const base = material.key || `material-${index + 1}`;
      let candidate = base;
      let suffix = 2;
      while (materialKeys.has(candidate)) {
        candidate = `${base}-${suffix}`;
        suffix += 1;
      }
      material.key = candidate;
    }
    materialKeys.add(material.key);
  });
  const stepKeys = new Set<string>();
  next.steps.forEach((step, index) => {
    if (!step.key || stepKeys.has(step.key)) {
      const base = step.key || `step-${index + 1}`;
      let candidate = base;
      let suffix = 2;
      while (stepKeys.has(candidate)) {
        candidate = `${base}-${suffix}`;
        suffix += 1;
      }
      step.key = candidate;
    }
    stepKeys.add(step.key);
  });
  return next;
}
