import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { resolveProductPath, runMigrations } from '@/db/migrate';

const TASK_FILES = ['0027_studio_plans.sql', '0066_studio_plans_links.sql'];

/** The live database already holds data and every older file, but not this task's. */
describe('studio and plans migrations on a database that already holds data', () => {
  let dir: string;
  let pglite: PGlite;

  beforeEach(async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-upgrade-'));
    pglite = new PGlite({ extensions: { vector } });
    await pglite.waitReady;
  });

  afterEach(async () => {
    await pglite.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  function copy(wanted: (name: string) => boolean): void {
    const source = resolveProductPath('db', 'migrations');
    for (const name of fs.readdirSync(source)) {
      if (name.endsWith('.sql') && wanted(name)) {
        fs.copyFileSync(path.join(source, name), path.join(dir, name));
      }
    }
  }

  it('adds the new tables and links, keeps every row and accepts reports about pieces', async () => {
    const target = { kind: 'pglite' as const, client: pglite };
    copy((name) => !TASK_FILES.includes(name));
    await runMigrations(target, { migrationsDir: dir });
    await pglite.exec(`
      INSERT INTO "user" (id, name, email) VALUES ('u1', 'Rana Haddad', 'rana@example.com');
      INSERT INTO plans (id, name, limits) VALUES ('free', '{"en":"Free","ar":"مجاني"}', '{}');
      INSERT INTO user_profiles (user_id) VALUES ('u1');
      INSERT INTO categories (slug, icon, name, description, sort)
        VALUES ('plumbing', 'wrench', '{"en":"Plumbing","ar":"السباكة"}', '{"en":"Water","ar":"المياه"}', 1)
        ON CONFLICT DO NOTHING;
      INSERT INTO fix_library (id, category_slug, product_type, fault_key, locale, content, risk_level, source_user_id)
        VALUES ('f1', 'plumbing', 'kitchen mixer tap', 'leak', 'en', '{}', 'low', 'u1');
      INSERT INTO reports (id, reporter_id, target_type, target_id, reason)
        VALUES ('r1', 'u1', 'fix', 'f1', 'other');
    `);

    copy(() => true);
    const upgraded = await runMigrations(target, { migrationsDir: dir });
    expect(upgraded.applied).toEqual(TASK_FILES);

    const kept = await pglite.query<{ target_type: string }>('SELECT target_type FROM reports');
    expect(kept.rows).toEqual([{ target_type: 'fix' }]);
    const profile = await pglite.query<{ plan_id: string }>('SELECT plan_id FROM user_profiles');
    expect(profile.rows).toEqual([{ plan_id: 'free' }]);

    await pglite.exec(`
      INSERT INTO reports (id, reporter_id, target_type, target_id, reason)
        VALUES ('r2', 'u1', 'piece', 'p1', 'other');
      INSERT INTO fix_library_versions (fix_id, version, content) VALUES ('f1', 1, '{}');
    `);
    await expect(
      pglite.exec(`INSERT INTO reports (id, reporter_id, target_type, target_id, reason)
        VALUES ('r3', 'u1', 'nonsense', 'p1', 'other')`),
    ).rejects.toThrow(/reports_target_type_check/);
    await expect(
      pglite.exec(`INSERT INTO fix_library_versions (fix_id, version, content)
        VALUES ('missing', 1, '{}')`),
    ).rejects.toThrow(/fix_library_versions_fix_id_fk/);

    await pglite.exec(`DELETE FROM fix_library WHERE id = 'f1'`);
    const versions = await pglite.query('SELECT fix_id FROM fix_library_versions');
    expect(versions.rows).toEqual([]);
  });
});
