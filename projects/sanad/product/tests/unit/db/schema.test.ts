import crypto from 'node:crypto';
import { eq, is, sql } from 'drizzle-orm';
import { getTableConfig, PgTable } from 'drizzle-orm/pg-core';
import { describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import * as schema from '@/db/schema';
import { setUserRoleByEmail } from '../../../scripts/make-admin';

type InfoSchemaColumnRow = {
  table_name: string;
  column_name: string;
  is_nullable: 'YES' | 'NO';
};

function extractRows<T>(result: unknown): T[] {
  if (
    typeof result === 'object' &&
    result !== null &&
    'rows' in result &&
    Array.isArray((result as { rows: unknown }).rows)
  ) {
    return (result as { rows: T[] }).rows;
  }
  throw new Error('Unexpected execute() result without rows array');
}

describe('database schema integrity and foreign keys', () => {
  it('matches every Drizzle table and column (including nullability) against information_schema', async () => {
    const db = await createTestDb();

    const drizzleTables: PgTable[] = [];
    for (const exported of Object.values(schema)) {
      if (is(exported, PgTable)) {
        drizzleTables.push(exported);
      }
    }

    expect(drizzleTables.length).toBe(61);

    const rows = extractRows<InfoSchemaColumnRow>(
      await db.execute(sql`
        SELECT table_name, column_name, is_nullable
        FROM information_schema.columns
        WHERE table_schema = 'public'
      `),
    );

    const dbColumnsByTable = new Map<string, Map<string, boolean>>();
    for (const row of rows) {
      let cols = dbColumnsByTable.get(row.table_name);
      if (!cols) {
        cols = new Map<string, boolean>();
        dbColumnsByTable.set(row.table_name, cols);
      }
      cols.set(row.column_name, row.is_nullable === 'NO');
    }

    const drizzleTableNames = new Set<string>();
    for (const table of drizzleTables) {
      const config = getTableConfig(table);
      drizzleTableNames.add(config.name);
      const dbCols = dbColumnsByTable.get(config.name);
      expect(
        dbCols,
        `Table "${config.name}" is missing from PostgreSQL public schema`,
      ).toBeDefined();

      if (!dbCols) {
        continue;
      }

      const drizzleColNames = new Set<string>();
      for (const col of config.columns) {
        drizzleColNames.add(col.name);
        expect(
          dbCols.has(col.name),
          `Column "${config.name}.${col.name}" is missing from the database`,
        ).toBe(true);
        expect(
          dbCols.get(col.name),
          `Nullability mismatch on "${config.name}.${col.name}" (drizzle notNull=${col.notNull})`,
        ).toBe(col.notNull);
      }

      for (const dbColName of dbCols.keys()) {
        expect(
          drizzleColNames.has(dbColName),
          `Database column "${config.name}.${dbColName}" is missing from Drizzle schema`,
        ).toBe(true);
      }
    }

    for (const dbTableName of dbColumnsByTable.keys()) {
      if (dbTableName === '_migrations') {
        continue;
      }
      expect(
        drizzleTableNames.has(dbTableName),
        `Database table "${dbTableName}" is missing from Drizzle schema exports`,
      ).toBe(true);
    }
  });

  it('cascades user deletion to projects, documents, and guides while setting nullable references to null', async () => {
    const db = await createTestDb();

    const ownerId = crypto.randomUUID();
    const reviewerId = crypto.randomUUID();
    const projectId = crypto.randomUUID();
    const documentId = crypto.randomUUID();
    const guideId = crypto.randomUUID();
    const postId = crypto.randomUUID();
    const decisionId = crypto.randomUUID();

    await db.insert(schema.user).values([
      {
        id: ownerId,
        name: 'Owner User',
        email: 'owner@example.com',
      },
      {
        id: reviewerId,
        name: 'Reviewer User',
        email: 'reviewer@example.com',
      },
    ]);

    await db.insert(schema.userProfiles).values({
      userId: ownerId,
      role: 'user',
    });

    await db.insert(schema.projects).values({
      id: projectId,
      userId: ownerId,
      categorySlug: 'plumbing',
      title: 'Fix kitchen sink trap',
      kind: 'repair',
      status: 'active',
    });

    await db.insert(schema.documents).values({
      id: documentId,
      ownerId,
      title: 'Pump Service Manual',
      sourceType: 'user',
      status: 'ready',
      verifiedBy: reviewerId,
    });

    await db.insert(schema.guides).values({
      id: guideId,
      projectId,
      version: 1,
      locale: 'en',
      content: { overview: { goal: 'Fix leak' } },
      riskLevel: 'low',
      status: 'ready',
      trust: 'general_ai',
    });

    await db.insert(schema.posts).values({
      id: postId,
      userId: reviewerId,
      projectId,
      kind: 'project',
      title: 'Shared repair notes',
      body: 'Summary of the sink repair',
      status: 'published',
    });

    await db.insert(schema.moderationDecisions).values({
      id: decisionId,
      target: `post:${postId}`,
      source: 'human',
      decision: 'approve',
      reasons: [],
      reviewerId,
    });

    // Deleting the owner removes their projects, documents, and guides,
    // while another user's post pointing at the deleted project gets project_id = null.
    await db.delete(schema.user).where(eq(schema.user.id, ownerId));

    expect(
      await db
        .select()
        .from(schema.projects)
        .where(eq(schema.projects.id, projectId)),
    ).toEqual([]);
    expect(
      await db
        .select()
        .from(schema.documents)
        .where(eq(schema.documents.id, documentId)),
    ).toEqual([]);
    expect(
      await db
        .select()
        .from(schema.guides)
        .where(eq(schema.guides.id, guideId)),
    ).toEqual([]);

    const [postAfterProjectDelete] = await db
      .select()
      .from(schema.posts)
      .where(eq(schema.posts.id, postId));
    expect(postAfterProjectDelete).toBeDefined();
    expect(postAfterProjectDelete?.projectId).toBeNull();

    // Deleting the reviewer sets moderation_decisions.reviewer_id to null.
    await db.delete(schema.user).where(eq(schema.user.id, reviewerId));
    const [decisionAfterReviewerDelete] = await db
      .select()
      .from(schema.moderationDecisions)
      .where(eq(schema.moderationDecisions.id, decisionId));
    expect(decisionAfterReviewerDelete).toBeDefined();
    expect(decisionAfterReviewerDelete?.reviewerId).toBeNull();
  });

  it('sets user roles via make-admin helper, creates missing profiles, logs audit events, and handles unknown emails', async () => {
    const db = await createTestDb();

    const missing = await setUserRoleByEmail(
      db,
      'nobody@example.com',
      'admin',
    );
    expect(missing).toEqual({
      ok: false,
      reason: 'user_not_found',
      email: 'nobody@example.com',
    });

    const userId = crypto.randomUUID();
    await db.insert(schema.user).values({
      id: userId,
      name: 'Admin Candidate',
      email: 'admin@example.com',
    });

    const first = await setUserRoleByEmail(db, 'ADMIN@example.com', 'admin');
    expect(first).toEqual({
      ok: true,
      userId,
      email: 'admin@example.com',
      previousRole: null,
      role: 'admin',
    });

    const [profileAfterFirst] = await db
      .select()
      .from(schema.userProfiles)
      .where(eq(schema.userProfiles.userId, userId));
    expect(profileAfterFirst?.role).toBe('admin');

    const second = await setUserRoleByEmail(
      db,
      'admin@example.com',
      'reviewer',
    );
    expect(second).toEqual({
      ok: true,
      userId,
      email: 'admin@example.com',
      previousRole: 'admin',
      role: 'reviewer',
    });

    const logs = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.target, userId));
    expect(logs.length).toBe(2);
    expect(logs.map((entry) => entry.action)).toEqual([
      'user.role_updated',
      'user.role_updated',
    ]);
  });
});
