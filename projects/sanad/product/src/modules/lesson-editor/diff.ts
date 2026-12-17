// Pure lesson content diffing used by the history page and unit tests.
import type { Block, LessonContent } from '@/modules/academy/types';

export type BlockDiffStatus = 'unchanged' | 'added' | 'removed' | 'changed';

export type BlockTextChange = {
  path: string;
  before: string;
  after: string;
};

export type BlockDiff = {
  index: number;
  type: string | null;
  beforeType: string | null;
  afterType: string | null;
  status: BlockDiffStatus;
  kind: BlockDiffStatus;
  added: boolean;
  removed: boolean;
  changed: boolean;
  typeChanged: boolean;
  previous: Block | null;
  current: Block | null;
  before: Block | null;
  after: Block | null;
  left: Block | null;
  right: Block | null;
  changes: BlockTextChange[];
  changedPaths: string[];
};

export type LessonContentDiff = {
  blocks: BlockDiff[];
  added: BlockDiff[];
  removed: BlockDiff[];
  changed: BlockDiff[];
  unchanged: BlockDiff[];
  same: boolean;
  summary: {
    added: number;
    removed: number;
    changed: number;
    unchanged: number;
  };
  textChanges: BlockTextChange[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function flattenStrings(value: unknown, path: string, output: BlockTextChange[]): void {
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    output.push({ path, before: String(value), after: String(value) });
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => flattenStrings(item, `${path}[${index}]`, output));
    return;
  }
  if (isRecord(value)) {
    for (const [key, item] of Object.entries(value)) {
      flattenStrings(item, path ? `${path}.${key}` : key, output);
    }
  }
}

function collectBlockText(block: Block): Record<string, string> {
  const entries: Record<string, string> = {};
  const output: BlockTextChange[] = [];
  flattenStrings(block, '', output);
  for (const entry of output) {
    entries[entry.path] = entry.before;
  }
  return entries;
}

function compareBlockPair(
  index: number,
  previous: Block | null,
  current: Block | null,
): BlockDiff {
  if (!previous && current) {
    return {
      index,
      type: current.type,
      beforeType: null,
      afterType: current.type,
      status: 'added',
      kind: 'added',
      added: true,
      removed: false,
      changed: false,
      typeChanged: false,
      previous: null,
      current,
      before: null,
      after: current,
      left: null,
      right: current,
      changes: [],
      changedPaths: [],
    };
  }
  if (previous && !current) {
    return {
      index,
      type: previous.type,
      beforeType: previous.type,
      afterType: null,
      status: 'removed',
      kind: 'removed',
      added: false,
      removed: true,
      changed: false,
      typeChanged: false,
      previous,
      current: null,
      before: previous,
      after: null,
      left: previous,
      right: null,
      changes: [],
      changedPaths: [],
    };
  }
  if (!previous || !current) {
    return {
      index,
      type: null,
      beforeType: null,
      afterType: null,
      status: 'unchanged',
      kind: 'unchanged',
      added: false,
      removed: false,
      changed: false,
      typeChanged: false,
      previous: null,
      current: null,
      before: null,
      after: null,
      left: null,
      right: null,
      changes: [],
      changedPaths: [],
    };
  }

  const previousEntries = collectBlockText(previous);
  const currentEntries = collectBlockText(current);
  const allPaths = Array.from(
    new Set([...Object.keys(previousEntries), ...Object.keys(currentEntries)]),
  ).sort();
  const changes: BlockTextChange[] = [];
  for (const path of allPaths) {
    const before = previousEntries[path] ?? '';
    const after = currentEntries[path] ?? '';
    if (before !== after) {
      changes.push({ path, before, after });
    }
  }
  const typeChanged = previous.type !== current.type;
  const changed = typeChanged || changes.length > 0;
  const status: BlockDiffStatus = changed ? 'changed' : 'unchanged';

  return {
    index,
    type: typeChanged ? `${previous.type} → ${current.type}` : current.type,
    beforeType: previous.type,
    afterType: current.type,
    status,
    kind: status,
    added: false,
    removed: false,
    changed,
    typeChanged,
    previous,
    current,
    before: previous,
    after: current,
    left: previous,
    right: current,
    changes,
    changedPaths: typeChanged ? ['type', ...changes.map((change) => change.path)] : changes.map((change) => change.path),
  };
}

export function diffBlocks(
  previous: readonly Block[],
  current: readonly Block[],
): BlockDiff[] {
  const length = Math.max(previous.length, current.length);
  const output: BlockDiff[] = [];
  for (let index = 0; index < length; index += 1) {
    const left = previous[index] ?? null;
    const right = current[index] ?? null;
    if (left && right && left.type !== right.type) {
      // A different block type at the same index is a removal plus an addition,
      // not a text edit of the same block.
      output.push({
        ...compareBlockPair(index, left, null),
        typeChanged: true,
      });
      output.push({
        ...compareBlockPair(index, null, right),
        typeChanged: true,
      });
    } else {
      output.push(compareBlockPair(index, left, right));
    }
  }
  return output;
}

export function compareBlocks(
  previous: readonly Block[],
  current: readonly Block[],
): BlockDiff[] {
  return diffBlocks(previous, current);
}

export function diffLessonContents(
  previous: LessonContent | null | undefined,
  current: LessonContent | null | undefined,
): LessonContentDiff {
  const previousBlocks = previous?.blocks ?? [];
  const currentBlocks = current?.blocks ?? [];
  const blocks = diffBlocks(previousBlocks, currentBlocks);
  const added = blocks.filter((item) => item.status === 'added');
  const removed = blocks.filter((item) => item.status === 'removed');
  const changed = blocks.filter((item) => item.status === 'changed');
  const unchanged = blocks.filter((item) => item.status === 'unchanged');
  const textChanges = changed.flatMap((item) => item.changes);

  const same =
    blocks.length === 0 ||
    (added.length === 0 && removed.length === 0 && changed.length === 0);

  return {
    blocks,
    added,
    removed,
    changed,
    unchanged,
    same,
    summary: {
      added: added.length,
      removed: removed.length,
      changed: changed.length,
      unchanged: unchanged.length,
    },
    textChanges,
  };
}

export function compareLessonContents(
  previous: LessonContent | null | undefined,
  current: LessonContent | null | undefined,
): LessonContentDiff {
  return diffLessonContents(previous, current);
}

export function compareLessonContent(
  previous: LessonContent | null | undefined,
  current: LessonContent | null | undefined,
): LessonContentDiff {
  return diffLessonContents(previous, current);
}
