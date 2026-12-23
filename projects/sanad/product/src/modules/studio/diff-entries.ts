import type { LessonContent } from '@/modules/academy/types';
import type { LessonContentDiff } from '@/modules/lesson-editor/diff';
import type { DiffEntry } from './components/VersionDiff';

const NOT_TEXT = new Set([
  'type',
  'id',
  'uploadId',
  'icon',
  'kind',
  'shape',
  'from',
  'to',
  'direction',
  'axis',
]);

/** The sentences inside a block, in reading order. */
export function readableTexts(value: unknown, key = ''): string[] {
  if (NOT_TEXT.has(key)) return [];
  if (typeof value === 'string') return value.trim() ? [value] : [];
  if (Array.isArray(value)) return value.flatMap((item) => readableTexts(item, key));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([name, item]) => readableTexts(item, name));
  }
  return [];
}

/** Parts of a lesson outside its blocks, which a block comparison leaves out. */
const OTHER_PARTS = ['recap', 'intro', 'keyPoints', 'exercise', 'quiz'] as const;

export function lessonDiffEntries(
  diff: LessonContentDiff,
  before: LessonContent | undefined,
  after: LessonContent | undefined,
): DiffEntry[] {
  const entries: DiffEntry[] = [];
  for (const block of diff.blocks) {
    if (block.status === 'unchanged') continue;
    const changes = block.changes.filter((change) => change.before !== change.after);
    entries.push({
      key: `block-${block.index}`,
      status: block.status,
      before:
        block.status === 'changed' && changes.length > 0
          ? changes.map((change) => change.before).filter(Boolean)
          : readableTexts(block.previous),
      after:
        block.status === 'changed' && changes.length > 0
          ? changes.map((change) => change.after).filter(Boolean)
          : readableTexts(block.current),
    });
  }
  for (const part of OTHER_PARTS) {
    const left = before?.[part];
    const right = after?.[part];
    if (JSON.stringify(left) === JSON.stringify(right)) continue;
    const leftTexts = readableTexts(left);
    const rightTexts = readableTexts(right);
    entries.push({
      key: part,
      status: 'changed',
      before: leftTexts.filter((text) => !rightTexts.includes(text)),
      after: rightTexts.filter((text) => !leftTexts.includes(text)),
    });
  }
  return entries;
}
