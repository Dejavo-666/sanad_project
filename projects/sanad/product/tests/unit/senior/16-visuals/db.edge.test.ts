import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import * as schema from '@/db/schema';

describe('senior visuals migration edge cases', () => {
  it('allows shared tool pictures with null project_id and enforces a unique non-null name_key', async () => {
    const db = await createTestDb();
    await db.insert(schema.visuals).values([
      {
        id: crypto.randomUUID(),
        projectId: null,
        guideId: null,
        stepKey: null,
        kind: 'illustration',
        uploadId: null,
        spec: {},
        nameKey: null,
        status: 'pending',
      },
      {
        id: crypto.randomUUID(),
        projectId: null,
        guideId: null,
        stepKey: null,
        kind: 'illustration',
        uploadId: null,
        spec: {},
        nameKey: null,
        status: 'pending',
      },
      {
        id: crypto.randomUUID(),
        projectId: null,
        guideId: null,
        stepKey: null,
        kind: 'illustration',
        uploadId: null,
        spec: { brief: 'A spanner.' },
        nameKey: 'tool:spanner|adjustable spanner',
        status: 'pending',
      },
    ]);
    await expect(
      db.insert(schema.visuals).values({
        id: crypto.randomUUID(),
        projectId: null,
        guideId: null,
        stepKey: null,
        kind: 'illustration',
        uploadId: null,
        spec: { brief: 'Another spanner.' },
        nameKey: 'tool:spanner|adjustable spanner',
        status: 'pending',
      }),
    ).rejects.toThrow();
  });
});
