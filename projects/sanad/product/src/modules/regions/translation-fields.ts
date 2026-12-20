// Guide translation fields: which text fields of a guide are translated, in which
// groups, and reading or writing a field by its path. Pure; usable in both browser
// and server.
import { normalizeDigits } from '@/modules/claims/numbers';
import type { GuideContent } from '@/modules/guides/types';

export type TranslatableGroup =
  | 'partA'
  | 'tools'
  | 'materials'
  | `step:${number}`
  | 'troubleshooting'
  | 'finalCheck';

export type TranslatableField = {
  path: string;
  value: string;
  group: TranslatableGroup;
  isWarning: boolean;
};

type PathSegment = string | number;

function parsePath(path: string): PathSegment[] {
  const segments: PathSegment[] = [];
  const normalized = path.trim().replace(/\[(\d+)\]/g, '.$1');
  for (const raw of normalized.split('.')) {
    const part = raw.trim();
    if (!part) continue;
    segments.push(/^\d+$/.test(part) ? Number(part) : part);
  }
  return segments;
}

const UNSAFE_SEGMENTS = new Set(['__proto__', 'prototype', 'constructor']);

function hasUnsafeSegment(segments: readonly PathSegment[]): boolean {
  return segments.some(
    (segment) => typeof segment === 'string' && UNSAFE_SEGMENTS.has(segment),
  );
}

export function canonicalTranslationPath(path: string): string {
  return parsePath(path).join('.');
}

export function getValueAtPath(root: unknown, path: string): unknown {
  const segments = parsePath(path);
  if (hasUnsafeSegment(segments)) return undefined;
  let current: unknown = root;
  for (const segment of segments) {
    if (typeof segment === 'number') {
      if (!Array.isArray(current)) return undefined;
      current = current[segment];
    } else {
      if (typeof current !== 'object' || current === null || Array.isArray(current)) {
        return undefined;
      }
      current = (current as Record<string, unknown>)[segment];
    }
  }
  return current;
}

export function setValueAtPath(
  root: unknown,
  path: string,
  value: unknown,
): boolean {
  const segments = parsePath(path);
  if (segments.length === 0 || hasUnsafeSegment(segments)) return false;
  let current: unknown = root;
  for (let index = 0; index < segments.length - 1; index += 1) {
    const segment = segments[index]!;
    if (typeof segment === 'number') {
      if (!Array.isArray(current)) return false;
      current = current[segment];
    } else {
      if (typeof current !== 'object' || current === null || Array.isArray(current)) {
        return false;
      }
      current = (current as Record<string, unknown>)[segment];
    }
  }
  const last = segments[segments.length - 1]!;
  if (typeof last === 'number') {
    if (!Array.isArray(current) || last < 0 || last >= current.length) return false;
    current[last] = value;
    return true;
  }
  if (typeof current !== 'object' || current === null || Array.isArray(current)) {
    return false;
  }
  (current as Record<string, unknown>)[last] = value;
  return true;
}

function isPlainNumberQuantity(value: unknown): boolean {
  if (typeof value === 'number') {
    return true;
  }
  if (typeof value !== 'string') {
    return false;
  }
  const normalized = normalizeDigits(value.normalize('NFKC')).trim();
  return /^[+-]?\d+(?:[.,]\d+)?$/.test(normalized);
}

export function collectTranslatableFields(
  content: GuideContent,
): TranslatableField[] {
  const fields: TranslatableField[] = [];
  const add = (
    path: string,
    value: unknown,
    group: TranslatableGroup,
    isWarning = false,
  ) => {
    if (typeof value === 'string' && value.length > 0) {
      fields.push({ path, value, group, isWarning });
    }
  };

  add('overview.goal', content.overview.goal, 'partA');
  add('overview.finalResult', content.overview.finalResult, 'partA');
  add('overview.howItWorks', content.overview.howItWorks, 'partA');
  add('overview.experience', content.overview.experience, 'partA');
  content.overview.limitations.forEach((item, index) => {
    add(`overview.limitations[${index}]`, item, 'partA', true);
  });

  content.tools.forEach((tool, index) => {
    const prefix = `tools[${index}]`;
    add(`${prefix}.name`, tool.name, 'tools');
    add(`${prefix}.purpose`, tool.purpose, 'tools');
    add(`${prefix}.why`, tool.why, 'tools');
    tool.alternatives.forEach((item, altIndex) => {
      add(`${prefix}.alternatives[${altIndex}]`, item, 'tools');
    });
    add(`${prefix}.buyingTips`, tool.buyingTips, 'tools');
  });

  content.materials.forEach((material, index) => {
    const prefix = `materials[${index}]`;
    add(`${prefix}.name`, material.name, 'materials');
    if (!isPlainNumberQuantity(material.quantity)) {
      add(`${prefix}.quantity`, material.quantity, 'materials');
    }
    add(`${prefix}.spec`, material.spec, 'materials');
    add(`${prefix}.compatibility`, material.compatibility, 'materials');
    add(`${prefix}.note`, material.note, 'materials');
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
    const warning =
      key === 'isolate' || key === 'precautions' || key === 'unsuitableIf';
    content.preparation[key].forEach((item, index) => {
      add(`preparation.${key}[${index}]`, item, 'partA', warning);
    });
  }

  content.steps.forEach((step, stepIndex) => {
    const group: TranslatableGroup = `step:${stepIndex}`;
    const prefix = `steps[${stepIndex}]`;
    add(`${prefix}.title`, step.title, group);
    add(`${prefix}.goal`, step.goal, group);
    step.instructions.forEach((item, index) => {
      add(`${prefix}.instructions[${index}]`, item, group);
    });
    add(`${prefix}.observe`, step.observe, group);
    add(`${prefix}.doneWhen`, step.doneWhen, group);
    step.mistakes.forEach((item, index) => {
      add(`${prefix}.mistakes[${index}]`, item, group);
    });
    step.problems.forEach((problem, problemIndex) => {
      const problemPrefix = `${prefix}.problems[${problemIndex}]`;
      add(`${problemPrefix}.sign`, problem.sign, group, problem.stop === true);
      add(`${problemPrefix}.cause`, problem.cause, group, problem.stop === true);
      add(`${problemPrefix}.action`, problem.action, group, problem.stop === true);
    });
    step.warnings.forEach((item, index) => {
      add(`${prefix}.warnings[${index}]`, item, group, true);
    });
    add(`${prefix}.photoCheck`, step.photoCheck, group);
    add(`${prefix}.visualHint`, step.visualHint, group);
  });

  content.troubleshooting.forEach((item, index) => {
    const prefix = `troubleshooting[${index}]`;
    add(`${prefix}.problem`, item.problem, 'troubleshooting');
    add(`${prefix}.signs`, item.signs, 'troubleshooting');
    item.causes.forEach((entry, entryIndex) => {
      add(`${prefix}.causes[${entryIndex}]`, entry, 'troubleshooting');
    });
    item.diagnose.forEach((entry, entryIndex) => {
      add(`${prefix}.diagnose[${entryIndex}]`, entry, 'troubleshooting');
    });
    item.fix.forEach((entry, entryIndex) => {
      add(`${prefix}.fix[${entryIndex}]`, entry, 'troubleshooting');
    });
    add(`${prefix}.replaceWhen`, item.replaceWhen, 'troubleshooting');
    add(
      `${prefix}.professionalWhen`,
      item.professionalWhen,
      'troubleshooting',
      true,
    );
  });

  content.finalCheck.checklist.forEach((item, index) => {
    add(`finalCheck.checklist[${index}].text`, item.text, 'finalCheck');
  });
  const finalCheckArrays: Array<'tests' | 'expected' | 'wrongSigns' | 'maintenance'> = [
    'tests',
    'expected',
    'wrongSigns',
    'maintenance',
  ];
  for (const key of finalCheckArrays) {
    content.finalCheck[key].forEach((item, index) => {
      add(`finalCheck.${key}[${index}]`, item, 'finalCheck');
    });
  }
  add(
    'finalCheck.professionalInspection',
    content.finalCheck.professionalInspection,
    'finalCheck',
    true,
  );

  content.emergency.stopSigns.forEach((item, index) => {
    add(`emergency.stopSigns[${index}]`, item, 'partA', true);
  });
  content.emergency.actions.forEach((item, index) => {
    add(`emergency.actions[${index}]`, item, 'partA', true);
  });

  return fields;
}

export function groupTranslatableFields(
  fields: readonly TranslatableField[],
): Array<{ group: TranslatableGroup; fields: TranslatableField[] }> {
  const order: TranslatableGroup[] = [];
  const map = new Map<TranslatableGroup, TranslatableField[]>();
  for (const field of fields) {
    if (!map.has(field.group)) {
      map.set(field.group, []);
      order.push(field.group);
    }
    map.get(field.group)!.push(field);
  }
  return order.map((group) => ({ group, fields: map.get(group) ?? [] }));
}

export function isWarningPath(path: string, content?: GuideContent): boolean {
  const canonical = canonicalTranslationPath(path);
  if (content) {
    const field = collectTranslatableFields(content).find(
      (entry) => canonicalTranslationPath(entry.path) === canonical,
    );
    if (field) return field.isWarning;
  }
  const segments = parsePath(path);
  const [root, first, second] = segments;
  if (root === 'overview' && first === 'limitations') return true;
  if (
    root === 'preparation' &&
    (first === 'isolate' || first === 'precautions' || first === 'unsuitableIf')
  ) {
    return true;
  }
  if (root === 'emergency') return true;
  if (root === 'troubleshooting' && second === 'professionalWhen') return true;
  if (root === 'finalCheck' && first === 'professionalInspection') return true;
  if (root === 'steps') {
    const fieldName = segments[2];
    if (fieldName === 'warnings') return true;
    if (fieldName === 'problems') {
      const stepIndex = first;
      const problemIndex = segments[3];
      if (
        content &&
        typeof stepIndex === 'number' &&
        typeof problemIndex === 'number'
      ) {
        return content.steps[stepIndex]?.problems[problemIndex]?.stop === true;
      }
    }
  }
  return false;
}
