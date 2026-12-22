import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { vi } from 'vitest';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import { listModerationCases } from '@/modules/moderation/service';
import { seedProfile, seedUser } from '../community/helpers';
import { setupModerationTest } from '../senior/26-moderation/helpers';

const cleanups: Array<() => Promise<void>> = [];

/** Undoes what `setup` made; each test file calls it after every test. */
export async function cleanUp() {
  vi.restoreAllMocks();
  while (cleanups.length > 0) await cleanups.pop()!();
}

export const REASON = 'The second step leaves out switching the power off.';

export async function setup() {
  const { db, storage, cleanup } = await setupModerationTest();
  cleanups.push(cleanup);
  const person = async (
    name: string,
    role: 'user' | 'reviewer' | 'admin' = 'user',
    locale: 'en' | 'ar' = 'en',
  ) => {
    const row = await seedUser(db, {
      email: `${name}-fixes@example.com`,
      name,
      role,
      locale,
    });
    await seedProfile(db, row.id, { handle: `${name}-fixes` });
    return row;
  };
  const rana = await person('rana');
  const huda = await person('huda', 'reviewer');
  const laila = await person('laila', 'admin');
  return { db, storage, person, rana, huda, laila };
}

export async function insertPost(
  db: Db,
  userId: string,
  values: Partial<typeof schema.posts.$inferInsert> = {},
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.posts).values({
    id,
    userId,
    kind: 'tip',
    title: 'New washer for a dripping garden tap',
    body: 'I fitted a new half inch washer and the garden tap stopped dripping.',
    status: 'published',
    audience: 'everyone',
    locale: 'en',
    share: {},
    publishedAt: now,
    createdAt: now,
    updatedAt: now,
    ...values,
  });
  return id;
}

export async function insertCase(
  db: Db,
  values: Partial<typeof schema.moderationCases.$inferInsert> & {
    targetType: 'post' | 'comment' | 'lesson' | 'fix';
    targetId: string;
  },
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.moderationCases).values({
    id,
    version: 1,
    status: 'waiting',
    trigger: 'submitted',
    outcome: 'waiting',
    createdAt: now,
    updatedAt: now,
    ...values,
  });
  return id;
}

export async function caseRow(db: Db, id: string) {
  const [row] = await db
    .select()
    .from(schema.moderationCases)
    .where(eq(schema.moderationCases.id, id));
  return row!;
}

export async function postRow(db: Db, id: string) {
  const [row] = await db.select().from(schema.posts).where(eq(schema.posts.id, id));
  return row!;
}

export async function waitingIds(db: Db, reviewer: { id: string }) {
  const queue = await listModerationCases(
    { id: reviewer.id, role: 'reviewer' },
    {},
    { db },
  );
  return queue.items.map((item) => item.id);
}
