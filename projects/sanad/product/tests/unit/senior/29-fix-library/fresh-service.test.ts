import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { getFix } from '@/modules/fixes/service';
import { getProject } from '@/modules/projects/service';
import {
  fixtureContent,
  insertFix,
  restoreEnv,
  saveEnv,
  seedProject,
  seedUser,
  setupTestEnv,
  type SavedEnv,
} from './helpers';

describe('senior fix library fresh data lifecycle checks', () => {
  let savedEnv: SavedEnv;
  let db: Db;

  beforeEach(async () => {
    savedEnv = saveEnv();
    setupTestEnv();
    db = await createTestDb();
  });

  afterEach(() => {
    restoreEnv(savedEnv);
  });

  it('deletes a user fix and its use rows when the account row is deleted', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const projectB = await seedProject(db, userB, {
      goal: 'The kitchen mixer tap is leaking at the spout base.',
    });
    const fixId = await insertFix(db, userA);
    await db.insert(schema.fixLibraryUses).values({
      id: crypto.randomUUID(),
      fixId,
      projectId: projectB,
      guideId: null,
      outcome: null,
    });

    await db.delete(schema.user).where(eq(schema.user.id, userA));

    expect(await db.select().from(schema.fixLibrary)).toEqual([]);
    expect(await db.select().from(schema.fixLibraryUses)).toEqual([]);
    expect(
      await db.select().from(schema.projects).where(eq(schema.projects.id, projectB)),
    ).toHaveLength(1);
  });

  it('keeps a fix and another project use when the source project is deleted', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const sourceProject = await seedProject(db, userA, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    const now = new Date();
    const guideId = crypto.randomUUID();
    await db.insert(schema.guides).values({
      id: guideId,
      projectId: sourceProject,
      version: 1,
      locale: 'en',
      content: fixtureContent() as unknown as Record<string, unknown>,
      riskLevel: 'low',
      status: 'ready',
      trust: 'general_ai',
      checks: {},
      createdAt: now,
      updatedAt: now,
    });
    const fixId = await insertFix(db, userA, { sourceGuideId: guideId });
    const otherProject = await seedProject(db, userB, {
      goal: 'The kitchen mixer tap is leaking at the spout base.',
    });
    await db.insert(schema.fixLibraryUses).values({
      id: crypto.randomUUID(),
      fixId,
      projectId: otherProject,
      guideId: null,
      outcome: null,
    });

    await db
      .delete(schema.projects)
      .where(eq(schema.projects.id, sourceProject));

    const [fix] = await db.select().from(schema.fixLibrary);
    expect(fix?.id).toBe(fixId);
    expect(fix?.sourceGuideId).toBeNull();
    expect(fix?.status).toBe('active');
    const uses = await db.select().from(schema.fixLibraryUses);
    expect(uses).toHaveLength(1);
    expect(uses[0]?.projectId).toBe(otherProject);
  });

  it('lets another user read the fix but not the source project', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const sourceProject = await seedProject(db, userA, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    const fixId = await insertFix(db, userA);

    const readable = await getFix(fixId, { db });
    expect(readable?.id).toBe(fixId);
    await expect(
      getProject(userB, sourceProject, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });
});
