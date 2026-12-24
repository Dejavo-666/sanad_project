import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { closeDb, getDb } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { verifyUserPassword } from '@/modules/accounts/service';
import { createAuthInstance } from '@/server/auth-instance';
import { runBackup } from '../../../../scripts/lib/backup';
import { runRestore } from '../../../../scripts/lib/restore';
import { applyTestEnv } from './helpers';

const PRODUCT_ROOT = process.cwd();
const OLD_SECRET = 'sanad-backup-old-secret-0123456789abcdefghij';
const NEW_SECRET = 'sanad-backup-new-secret-0123456789abcdefghij';
const PASSWORD = 'WorkshopPassword123!';

describe('backup restore and password sign-in', () => {
  const bases: string[] = [];

  afterEach(async () => {
    await closeDb();
    resetEnvForTests();
    for (const base of bases.splice(0)) {
      fs.rmSync(base, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
    }
  });

  it('keeps the old password valid after restoring with a new BETTER_AUTH_SECRET', async () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-restore-signin-'));
    bases.push(base);
    const dataDir = path.join(base, 'data');
    const backupDir = path.join(base, 'backup');
    const restoreEnv = applyTestEnv({
      DATA_DIR: dataDir,
      BETTER_AUTH_SECRET: OLD_SECRET,
    });
    try {
      const userId = crypto.randomUUID();
      const now = new Date('2026-12-20T00:00:00.000Z');
      const db = await getDb();
      const auth = createAuthInstance(db);
      const context = await auth.$context;
      const passwordHash = await context.password.hash(PASSWORD);
      await db.insert(schema.user).values({
        id: userId,
        name: 'Layla Learner',
        email: `verify-${userId.slice(0, 8)}@example.com`,
        emailVerified: true,
        createdAt: now,
        updatedAt: now,
      });
      await db.insert(schema.account).values({
        id: crypto.randomUUID(),
        accountId: userId,
        providerId: 'credential',
        userId,
        password: passwordHash,
        createdAt: now,
        updatedAt: now,
      });
      await db.insert(schema.userProfiles).values({
        userId,
        role: 'user',
        country: 'JO',
        city: 'Amman',
        locale: 'en',
        units: 'metric',
        currency: 'JOD',
        experience: 'intermediate',
        interests: ['appliances'],
        adultConfirmedAt: now,
        onboardedAt: now,
        planId: 'free',
        createdAt: now,
        updatedAt: now,
      });
      const projectId = crypto.randomUUID();
      await db.insert(schema.projects).values({
        id: projectId,
        userId,
        categorySlug: 'appliances',
        title: 'Washing machine will not drain',
        goal: 'My Bosch WAN28281GB shows E18 and stops with water in the drum.',
        kind: 'repair',
        status: 'ready',
        createdAt: now,
        updatedAt: now,
      });
      await closeDb();

      await runBackup({
        cwd: PRODUCT_ROOT,
        dataDir,
        targetDir: backupDir,
        now: new Date('2026-12-23T12:34:00.000Z'),
      });

      const changedDb = await getDb();
      await changedDb
        .update(schema.projects)
        .set({ title: 'Changed after the backup' })
        .where(eq(schema.projects.id, projectId));
      await closeDb();

      process.env.BETTER_AUTH_SECRET = NEW_SECRET;
      resetEnvForTests();
      const restored = await runRestore({
        cwd: PRODUCT_ROOT,
        dataDir,
        backupDir,
        yes: true,
        now: new Date('2026-12-23T13:00:00.000Z'),
      });
      expect(restored.restored).toBe(true);

      const restoredDb = await getDb();
      expect(await verifyUserPassword(userId, PASSWORD, restoredDb)).toBe(true);
      const [project] = await restoredDb
        .select({ title: schema.projects.title })
        .from(schema.projects)
        .where(eq(schema.projects.id, projectId));
      expect(project?.title).toBe('Washing machine will not drain');
    } finally {
      await closeDb();
      restoreEnv();
    }
  });
});
