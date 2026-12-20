import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import { getTableConfig, PgTable } from 'drizzle-orm/pg-core';
import { describe, expect, it } from 'vitest';
import { runMigrations } from '@/db/migrate';
import * as schema from '@/db/schema';

// Review item 5: every index the schema declares exists in the migrated
// database, including the new practical_submissions.project_id index.
describe('schema indexes match the migrations', () => {
  it('creates practical_submissions_project_id_idx and every other declared index', async () => {
    const pglite = new PGlite({ extensions: { vector } });
    try {
      await pglite.waitReady;
      await runMigrations({ kind: 'pglite', client: pglite });

      const projectIndex = await pglite.query<{ indexdef: string }>(
        "SELECT indexdef FROM pg_indexes WHERE indexname = 'practical_submissions_project_id_idx'",
      );
      expect(projectIndex.rows).toHaveLength(1);
      expect(projectIndex.rows[0]!.indexdef).toContain('(project_id)');

      const existing = new Set(
        (
          await pglite.query<{ indexname: string }>(
            "SELECT indexname FROM pg_indexes WHERE schemaname = 'public'",
          )
        ).rows.map((row) => row.indexname),
      );
      const declared: string[] = [];
      for (const value of Object.values(schema)) {
        if (!(value instanceof PgTable)) continue;
        for (const index of getTableConfig(value).indexes) {
          if (index.config.name) declared.push(index.config.name);
        }
      }
      expect(declared).toContain('practical_submissions_project_id_idx');
      expect(declared.filter((name) => !existing.has(name))).toEqual([]);
    } finally {
      await pglite.close();
    }
  });
});
