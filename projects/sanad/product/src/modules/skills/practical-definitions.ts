import 'server-only';
import practicalsJson from '../../../content/academy/practicals.json' with { type: 'json' };
import {
  practicalsFileSchema,
  type PracticalTask,
} from '@/modules/academy/types-practicals';

let cachedDefinitions: PracticalTask[] | null = null;

export function listPracticalDefinitions(): PracticalTask[] {
  if (!cachedDefinitions) {
    cachedDefinitions = practicalsFileSchema.parse(practicalsJson).practicals;
  }
  return cachedDefinitions;
}

export function getPracticalDefinition(
  taskId: string,
): PracticalTask | null {
  const key = typeof taskId === 'string' ? taskId.trim() : '';
  if (!key) return null;
  return (
    listPracticalDefinitions().find((entry) => entry.id === key) ?? null
  );
}

export function markingCountForDefinition(
  definition: PracticalTask,
): number {
  return Math.max(
    definition.markingList.en.length,
    definition.markingList.ar.length,
  );
}
