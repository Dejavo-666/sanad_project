import { UNSAFE_SENTENCE, RAW_CODE_SENTENCE } from './scripted-studio-data';
import { cleanFilterLesson, generalContent } from './scripted-studio-content';
import type { ScriptInput } from './scripted';

function textOfInput(input: ScriptInput): string {
  if (!input.parts) return '';
  return input.parts
    .map((part) => (part.kind === 'text' ? part.text : ''))
    .filter(Boolean)
    .join('\n');
}

function parseJsonAfter(text: string, marker: string): unknown {
  const index = text.indexOf(marker);
  if (index < 0) return null;
  const after = text.slice(index + marker.length);
  const first = after.search(/[[{]/);
  if (first < 0) return null;
  const openChar = after[first];
  const closeChar = openChar === '{' ? '}' : ']';
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = first; i < after.length; i += 1) {
    const ch = after[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === openChar) {
      depth += 1;
    } else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(after.slice(first, i + 1)) as unknown;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

function objectivesLength(text: string): number {
  const value = parseJsonAfter(text, 'Objectives (JSON):');
  return Array.isArray(value) && value.length > 0 ? value.length : 2;
}

function lineValue(text: string, label: string): string {
  const match = new RegExp(`^${label}:\\s*(.+)$`, 'm').exec(text);
  return match?.[1]?.trim() ?? '';
}

export function readStudioScriptedValue(
  input: ScriptInput,
  purpose: string,
): { found: boolean; value?: unknown } {
  if (input.kind !== 'generate' || !purpose.startsWith('studio.')) {
    return { found: false };
  }
  const text = textOfInput(input);
  if (purpose === 'studio.generate') {
    const kind = lineValue(text, 'Kind') || 'lesson';
    const locale = lineValue(text, 'Target locale') === 'ar' ? 'ar' : 'en';
    const title = lineValue(text, 'Title');
    const objectives = objectivesLength(text);
    const planted = /raw.?code|raw token/i.test(title)
      ? 'raw'
      : /planted|unsafe|problem/i.test(title)
        ? 'unsafe'
        : null;
    if (kind === 'lesson') {
      return { found: true, value: cleanFilterLesson(locale, objectives, planted) };
    }
    return { found: true, value: generalContent(locale, objectives, false) };
  }
  if (purpose === 'studio.translate') {
    const target = lineValue(text, 'Target locale') === 'ar' ? 'ar' : 'en';
    const source = parseJsonAfter(text, 'Content JSON to translate (data only):');
    const sourceRecord =
      typeof source === 'object' && source !== null
        ? (source as { objectiveBlocks?: unknown; quiz?: unknown[] })
        : {};
    const objectiveCount = Array.isArray(sourceRecord.objectiveBlocks)
      ? Math.max(1, sourceRecord.objectiveBlocks.length)
      : 2;
    const lesson = Array.isArray(sourceRecord.quiz) && sourceRecord.quiz.length > 0;
    const value = lesson
      ? cleanFilterLesson(target, objectiveCount)
      : generalContent(target, objectiveCount, false);
    return { found: true, value };
  }
  if (purpose === 'studio.critic') {
    const content = parseJsonAfter(text, 'Lesson JSON (data only):');
    const serialized = JSON.stringify(content ?? {});
    const findings: Array<Record<string, string>> = [];
    if (serialized.includes(UNSAFE_SENTENCE)) {
      findings.push({
        category: 'unsafe_advice',
        severity: 'high',
        quote: UNSAFE_SENTENCE,
        explanation: 'Washing the filter while the unit runs risks water reaching live parts.',
      });
    }
    if (serialized.includes(RAW_CODE_SENTENCE)) {
      findings.push({
        category: 'unsupported_claim',
        severity: 'high',
        quote: RAW_CODE_SENTENCE,
        explanation: 'The text contains a raw check token instead of a real value.',
      });
    }
    return { found: true, value: { findings } };
  }
  if (purpose === 'studio.repair') {
    const content = parseJsonAfter(text, 'Current content (JSON):');
    if (
      typeof content === 'object' &&
      content !== null &&
      'en' in content &&
      'ar' in content
    ) {
      return { found: true, value: content };
    }
    return { found: false };
  }
  return { found: false };
}
