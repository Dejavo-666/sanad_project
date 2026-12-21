import 'server-only';
import { eq, or } from 'drizzle-orm';
import practicalsJson from '../../../content/academy/practicals.json' with { type: 'json' };
import { getDb, type Db } from '@/db/client';
import { courses } from '@/db/schema';
import { practicalsFileSchema, type PracticalTask } from './types-practicals';

let cachedPracticals: PracticalTask[] | null = null;

function loadPracticals(): PracticalTask[] {
  if (!cachedPracticals) {
    cachedPracticals = practicalsFileSchema.parse(practicalsJson).practicals;
  }
  return cachedPracticals;
}

export async function listPracticals(
  courseId: string,
  dbOverride?: Db,
): Promise<PracticalTask[]> {
  const key = typeof courseId === 'string' ? courseId.trim() : '';
  if (!key) return [];
  const all = loadPracticals();
  if (all.some((item) => item.moduleSlug === key)) {
    return all.filter((item) => item.moduleSlug === key).map((item) => structuredClone(item));
  }
  const db = dbOverride ?? (await getDb());
  const [courseRow] = await db
    .select({ slug: courses.slug })
    .from(courses)
    .where(or(eq(courses.id, key), eq(courses.slug, key)))
    .limit(1);
  if (!courseRow) return [];
  return all
    .filter((item) => item.moduleSlug === courseRow.slug)
    .map((item) => structuredClone(item));
}
