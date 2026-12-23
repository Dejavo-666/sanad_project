import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import { Client } from 'pg';

export type MigrationRecord = {
  name: string;
  sha256: string;
};

function errorCode(error: unknown): string | null {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === 'string' ? code : null;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function listKnownMigrations(migrationsDir: string): MigrationRecord[] {
  if (!fs.existsSync(migrationsDir)) {
    return [];
  }
  return fs
    .readdirSync(migrationsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.sql'))
    .map((entry) => entry.name)
    .sort((left, right) => (left < right ? -1 : left > right ? 1 : 0))
    .map((name) => {
      const raw = fs.readFileSync(path.join(migrationsDir, name), 'utf8');
      const normalized = raw.replace(/\r\n/g, '\n');
      const sha256 = crypto
        .createHash('sha256')
        .update(normalized, 'utf8')
        .digest('hex');
      return { name, sha256 };
    });
}

function isMissingMigrationsTable(error: unknown): boolean {
  return (
    errorCode(error) === '42P01' ||
    /relation .*_migrations.* does not exist|no such table.*_migrations/i.test(
      errorMessage(error),
    )
  );
}

export async function readAppliedMigrationsFromPglite(
  dbDir: string,
): Promise<MigrationRecord[]> {
  if (!fs.existsSync(dbDir)) {
    return [];
  }
  const pglite = new PGlite({ dataDir: dbDir, extensions: { vector } });
  try {
    await pglite.waitReady;
    const result = await pglite.query<MigrationRecord>(
      'SELECT name, sha256 FROM _migrations ORDER BY name ASC',
    );
    return result.rows.map((row) => ({ name: row.name, sha256: row.sha256 }));
  } catch (error) {
    if (isMissingMigrationsTable(error)) {
      return [];
    }
    throw error;
  } finally {
    await pglite.close();
  }
}

export async function readAppliedMigrationsFromPostgres(
  connectionString: string,
): Promise<MigrationRecord[]> {
  const client = new Client({
    connectionString,
    connectionTimeoutMillis: 5_000,
  });
  await client.connect();
  try {
    const result = await client.query<MigrationRecord>(
      'SELECT name, sha256 FROM _migrations ORDER BY name ASC',
    );
    return result.rows.map((row) => ({ name: row.name, sha256: row.sha256 }));
  } catch (error) {
    if (isMissingMigrationsTable(error)) {
      return [];
    }
    throw error;
  } finally {
    await client.end();
  }
}

export type MigrationComparison = {
  ok: boolean;
  missing: string[];
  unknown: string[];
  changed: string[];
  newestUnknown: string | null;
  newestMissing: string | null;
  appliedCount: number;
};

export function compareMigrations(
  applied: readonly MigrationRecord[],
  known: readonly MigrationRecord[],
): MigrationComparison {
  const knownByName = new Map(known.map((item) => [item.name, item.sha256]));
  const appliedByName = new Map(applied.map((item) => [item.name, item.sha256]));
  const missing = known
    .filter((item) => !appliedByName.has(item.name))
    .map((item) => item.name)
    .sort();
  const unknown = applied
    .filter((item) => !knownByName.has(item.name))
    .map((item) => item.name)
    .sort();
  const changed = applied
    .filter((item) => {
      const expected = knownByName.get(item.name);
      return expected !== undefined && expected !== item.sha256;
    })
    .map((item) => item.name)
    .sort();

  return {
    ok: missing.length === 0 && unknown.length === 0 && changed.length === 0,
    missing,
    unknown,
    changed,
    newestUnknown: unknown.length > 0 ? unknown[unknown.length - 1] ?? null : null,
    newestMissing: missing.length > 0 ? missing[missing.length - 1] ?? null : null,
    appliedCount: applied.length,
  };
}
