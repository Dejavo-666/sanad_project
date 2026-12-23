import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import { drizzle } from 'drizzle-orm/pglite';
import { describe, expect, it } from 'vitest';
import type { Db } from '@/db/client';
import { resolveProductPath, runMigrations } from '@/db/migrate';
import * as schema from '@/db/schema';
import { seedDatabase } from '@/db/seed';

describe('database migrations and seeding', () => {
  it('applies migrations once and skips all of them on a second run', async () => {
    const pglite = new PGlite({ extensions: { vector } });
    try {
      await pglite.waitReady;

      const first = await runMigrations({ kind: 'pglite', client: pglite });
      expect(first.applied).toEqual([
        '0001_extensions.sql',
        '0002_core.sql',
        '0003_projects.sql',
        '0004_accounts.sql',
        '0004_documents.sql',
        '0005_learning.sql',
        '0005_uploads.sql',
        '0006_community.sql',
        '0009_academy.sql',
        '0011_documents.sql',
        '0012_manual_search.sql',
        '0013_safety.sql',
        '0015_workspace.sql',
        '0016_visuals.sql',
        '0018_records.sql',
        '0021_academy_full.sql',
        '0022_skills.sql',
        '0023_regional.sql',
        '0024_search.sql',
        '0025_community.sql',
        '0026_moderation.sql',
        '0027_studio_plans.sql',
        '0029_fix_library.sql',
        '0063_lesson_editor.sql',
        '0064_academy_full_reports.sql',
        '0065_lesson_pictures.sql',
        '0066_studio_plans_links.sql',
      ]);
      expect(first.skipped).toEqual([]);

      const second = await runMigrations({ kind: 'pglite', client: pglite });
      expect(second.applied).toEqual([]);
      expect(second.skipped).toEqual(first.applied);

      const recorded = await pglite.query<{ name: string; sha256: string }>(
        'SELECT name, sha256 FROM _migrations ORDER BY name ASC',
      );
      expect(recorded.rows.map((r) => r.name)).toEqual(first.applied);
      for (const row of recorded.rows) {
        expect(row.sha256).toMatch(/^[0-9a-f]{64}$/);
      }
    } finally {
      await pglite.close();
    }
  });

  it('refuses to continue when an already-applied migration file is modified', async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-migrations-'));
    const pglite = new PGlite({ extensions: { vector } });

    try {
      const sourceDir = resolveProductPath('db', 'migrations');
      for (const fileName of fs.readdirSync(sourceDir)) {
        if (fileName.endsWith('.sql')) {
          fs.copyFileSync(
            path.join(sourceDir, fileName),
            path.join(tempDir, fileName),
          );
        }
      }

      await pglite.waitReady;
      await runMigrations(
        { kind: 'pglite', client: pglite },
        { migrationsDir: tempDir },
      );

      fs.appendFileSync(
        path.join(tempDir, '0002_core.sql'),
        '\n-- tampered comment\n',
        'utf8',
      );

      await expect(
        runMigrations(
          { kind: 'pglite', client: pglite },
          { migrationsDir: tempDir },
        ),
      ).rejects.toThrow(/0002_core\.sql.*modified/i);
    } finally {
      await pglite.close();
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('seeds plans, categories, and manufacturer domains idempotently', async () => {
    const pglite = new PGlite({ extensions: { vector } });
    try {
      await pglite.waitReady;
      await runMigrations({ kind: 'pglite', client: pglite });
      const db = drizzle({ client: pglite, schema }) as unknown as Db;

      await seedDatabase(db);
      const firstPlans = await db.select().from(schema.plans);
      const firstCategories = await db.select().from(schema.categories);
      const firstDomains = await db.select().from(schema.manufacturerDomains);

      await seedDatabase(db);
      const secondPlans = await db.select().from(schema.plans);
      const secondCategories = await db.select().from(schema.categories);
      const secondDomains = await db.select().from(schema.manufacturerDomains);

      expect(firstPlans.map((p) => p.id).sort()).toEqual([
        'business',
        'farm',
        'free',
        'premium',
        'school',
      ]);
      const { loadPlansConfig } = await import('@/modules/plans/limits');
      const config = loadPlansConfig();
      for (const plan of firstPlans) {
        const expected = config.plans.find((item) => item.id === plan.id);
        expect(plan.limits).toEqual(expected?.limits);
      }
      expect(secondPlans.length).toBe(firstPlans.length);
      expect(secondCategories.length).toBe(firstCategories.length);
      expect(secondDomains.length).toBe(firstDomains.length);
    } finally {
      await pglite.close();
    }
  });
});
