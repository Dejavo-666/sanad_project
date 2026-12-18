// Pure practice helpers usable in the browser and in server tests.
// Intentionally omits 'server-only'.
import { getOptionOrder } from './quiz';

export type OrderDisplay = {
  /** Display position -> original item index. */
  order: number[];
  /** Original item index -> display position. */
  positions: number[];
};

function identityOrder(count: number): number[] {
  return Array.from({ length: count }, (_, index) => index);
}

function rotateByOne(order: readonly number[]): number[] {
  if (order.length <= 1) return [...order];
  return [...order.slice(1), order[0]!];
}

/**
 * Deterministic shuffled display order for an `order` block. Uses the shared
 * seeded shuffle, so server and browser render the same order. If the shuffle
 * happens to equal the right order, it is rotated once so there is work to do.
 */
export function shuffleOrder(
  count: number,
  seed: string,
  key = 'order',
): number[] {
  if (!Number.isInteger(count) || count <= 1) {
    return identityOrder(Math.max(0, Math.trunc(count)));
  }
  const order = getOptionOrder(count, seed, key);
  if (order.every((value, index) => value === index)) {
    return rotateByOne(order);
  }
  return order;
}

export function orderDisplay(count: number, seed: string, key = 'order'): OrderDisplay {
  const order = shuffleOrder(count, seed, key);
  const positions = new Array<number>(order.length).fill(0);
  order.forEach((originalIndex, displayIndex) => {
    positions[originalIndex] = displayIndex;
  });
  return { order, positions };
}

export function moveOrderItem(
  order: readonly number[],
  fromIndex: number,
  toIndex: number,
): number[] {
  if (
    fromIndex < 0 ||
    fromIndex >= order.length ||
    toIndex < 0 ||
    toIndex >= order.length ||
    fromIndex === toIndex
  ) {
    return [...order];
  }
  const next = [...order];
  const [item] = next.splice(fromIndex, 1);
  if (item === undefined) return [...order];
  next.splice(toIndex, 0, item);
  return next;
}

export function isOrderCorrect(order: readonly number[]): boolean {
  return order.every((value, index) => value === index);
}

/**
 * Deterministic shuffle for label choices. Keeps the labels in a stable order
 * for a given seed and avoids returning the unchanged identity order.
 */
export function shuffleLabels<T>(
  items: readonly T[],
  seed: string,
  key = 'labels',
): T[] {
  if (items.length <= 1) return [...items];
  let order = getOptionOrder(items.length, seed, key);
  if (order.every((value, index) => value === index)) {
    order = rotateByOne(order);
  }
  return order.map((index) => items[index]!).filter((item) => item !== undefined);
}

export type LabelPartItem = {
  id: string;
  label: string;
  note?: string;
};

export type LabelPartAssignment = Record<string, string | null>;

export function createLabelAssignment(
  parts: readonly LabelPartItem[],
): LabelPartAssignment {
  const assignment: LabelPartAssignment = {};
  for (const part of parts) assignment[part.id] = null;
  return assignment;
}

/** Assigns a label id to the selected part, replacing any previous use. */
export function assignLabel(
  parts: readonly LabelPartItem[],
  assignment: LabelPartAssignment,
  partId: string,
  labelId: string,
): LabelPartAssignment {
  if (!parts.some((part) => part.id === partId)) return { ...assignment };
  if (!parts.some((part) => part.id === labelId)) return { ...assignment };
  const next: LabelPartAssignment = {};
  for (const part of parts) {
    next[part.id] = assignment[part.id] === labelId ? null : (assignment[part.id] ?? null);
  }
  next[partId] = labelId;
  return next;
}

export function firstUnassignedPart(
  parts: readonly LabelPartItem[],
  assignment: LabelPartAssignment,
): string | null {
  for (const part of parts) {
    if (!assignment[part.id]) return part.id;
  }
  return null;
}

export function isLabelingCorrect(
  parts: readonly LabelPartItem[],
  assignment: LabelPartAssignment,
): boolean {
  return (
    parts.length > 0 &&
    parts.every((part) => assignment[part.id] === part.id)
  );
}
