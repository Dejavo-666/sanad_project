import crypto from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { createProject } from '@/modules/projects/service';

import { sql } from 'drizzle-orm';

const state: { db: Db | null; calls: Array<{ sameConnection: boolean; designSaved: boolean }> } = {
  db: null,
  calls: [],
};

vi.mock('@/modules/safety/service', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/modules/safety/service')>();
  return {
    ...original,
    assessRisk: vi.fn(async (_project: unknown, _product: unknown, _text: unknown, options: { db?: Db }) => {
      // Called with the normal connection (not a transaction), after the design is saved.
      const rows = options.db ? await options.db.select().from(schema.farmDesigns) : [];
      state.calls.push({ sameConnection: options.db === state.db, designSaved: rows.length === 1 });
      // A database error inside the assessment must not undo the saved design.
      await options.db?.execute(sql`SELECT * FROM no_such_table_for_this_test`);
      throw new Error('safety check failed');
    }),
  };
});

const { getFarmDesign, saveFarmDesign } = await import('@/modules/farm/service');

async function seed(db: Db): Promise<{ userId: string; projectId: string }> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Farm Worker',
    email: `farm-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale: 'en',
    units: 'metric',
    experience: 'beginner',
  });
  const project = await createProject(
    userId,
    { goal: 'Drip irrigation for an olive field.', kind: 'grow', categorySlug: 'agriculture' },
    { db },
  );
  return { userId, projectId: project.id };
}

describe('saving a farm design and the safety assessment', () => {
  it('keeps the saved design when the safety assessment fails, and assesses only after saving', async () => {
    const db = await createTestDb();
    state.db = db;
    const { userId, projectId } = await seed(db);
    const saved = await saveFarmDesign(
      userId,
      projectId,
      {
        lengthM: 100,
        widthM: 50,
        waterSource: 'well',
        availableFlowM3h: 5,
        cropId: 'olives',
        hoursAvailablePerDay: 10,
        etoAssumption: 'mild',
      },
      { db },
    );
    expect(saved.version).toBe(1);
    expect(state.calls).toEqual([{ sameConnection: true, designSaved: true }]);
    const read = await getFarmDesign(projectId, { db, userId });
    expect(read?.version).toBe(1);
    expect(read?.result.ok).toBe(true);
  });
});
