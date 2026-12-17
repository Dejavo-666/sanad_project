// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PGlite } from '@electric-sql/pglite';
import type { Pool, PoolClient } from 'pg';

const MIGRATION_ADVISORY_LOCK_ID = 847291034;

const CREATE_MIGRATIONS_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS _migrations (
  name text PRIMARY KEY,
  sha256 text NOT NULL,
  applied_at timestamptz NOT NULL DEFAULT now()
);
`;

export type MigrationTarget =
  | { kind: 'pglite'; client: PGlite }
  | { kind: 'pg'; pool: Pool };

export type MigrationResult = {
  applied: string[];
  skipped: string[];
};

export type MigrationOptions = {
  migrationsDir?: string;
};

type MigrationRow = {
  name: string;
  sha256: string;
};

export function resolveProductPath(...segments: string[]): string {
  const fromCwd = path.join(process.cwd(), ...segments);
  if (fs.existsSync(fromCwd)) {
    return fromCwd;
  }

  const moduleDir =
    typeof import.meta.dirname === 'string'
      ? import.meta.dirname
      : path.dirname(fileURLToPath(import.meta.url));
  const fromModule = path.resolve(moduleDir, '../..', ...segments);
  if (fs.existsSync(fromModule)) {
    return fromModule;
  }

  throw new Error(
    `Could not locate "${segments.join('/')}" (checked "${fromCwd}" and "${fromModule}").`,
  );
}

function readMigrationFiles(
  migrationsDir: string,
): { name: string; sql: string; sha256: string }[] {
  const entries = fs
    .readdirSync(migrationsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.sql'))
    .map((entry) => entry.name)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  return entries.map((name) => {
    const raw = fs.readFileSync(path.join(migrationsDir, name), 'utf8');
    const normalized = raw.replace(/\r\n/g, '\n');
    const sha256 = crypto
      .createHash('sha256')
      .update(normalized, 'utf8')
      .digest('hex');
    return { name, sql: normalized, sha256 };
  });
}

async function applyWithPglite(
  client: PGlite,
  files: { name: string; sql: string; sha256: string }[],
): Promise<MigrationResult> {
  await client.exec(CREATE_MIGRATIONS_TABLE_SQL);

  const existingResult = await client.query<MigrationRow>(
    'SELECT name, sha256 FROM _migrations ORDER BY name ASC',
  );
  const existingMap = new Map<string, string>(
    existingResult.rows.map((row) => [row.name, row.sha256]),
  );

  const applied: string[] = [];
  const skipped: string[] = [];

  for (const file of files) {
    const existingHash = existingMap.get(file.name);
    if (existingHash !== undefined) {
      if (existingHash !== file.sha256) {
        throw new Error(
          `Migration "${file.name}" has been modified after it was applied ` +
            `(expected sha256 ${existingHash}, got ${file.sha256}). Refusing to continue.`,
        );
      }
      skipped.push(file.name);
      continue;
    }

    await client.exec('BEGIN');
    try {
      await client.exec(file.sql);
      await client.query(
        'INSERT INTO _migrations (name, sha256) VALUES ($1, $2)',
        [file.name, file.sha256],
      );
      await client.exec('COMMIT');
      applied.push(file.name);
    } catch (error) {
      await client.exec('ROLLBACK').catch(() => {});
      throw error;
    }
  }

  return { applied, skipped };
}

async function applyWithPgClient(
  client: PoolClient,
  files: { name: string; sql: string; sha256: string }[],
): Promise<MigrationResult> {
  await client.query('SELECT pg_advisory_lock($1)', [
    MIGRATION_ADVISORY_LOCK_ID,
  ]);
  try {
    await client.query(CREATE_MIGRATIONS_TABLE_SQL);

    const existingResult = await client.query<MigrationRow>(
      'SELECT name, sha256 FROM _migrations ORDER BY name ASC',
    );
    const existingMap = new Map<string, string>(
      existingResult.rows.map((row) => [row.name, row.sha256]),
    );

    const applied: string[] = [];
    const skipped: string[] = [];

    for (const file of files) {
      const existingHash = existingMap.get(file.name);
      if (existingHash !== undefined) {
        if (existingHash !== file.sha256) {
          throw new Error(
            `Migration "${file.name}" has been modified after it was applied ` +
              `(expected sha256 ${existingHash}, got ${file.sha256}). Refusing to continue.`,
          );
        }
        skipped.push(file.name);
        continue;
      }

      await client.query('BEGIN');
      try {
        // Send the entire file via PostgreSQL's simple query protocol without splitting on semicolons.
        await client.query(file.sql);
        await client.query(
          'INSERT INTO _migrations (name, sha256) VALUES ($1, $2)',
          [file.name, file.sha256],
        );
        await client.query('COMMIT');
        applied.push(file.name);
      } catch (error) {
        await client.query('ROLLBACK').catch(() => {});
        throw error;
      }
    }

    return { applied, skipped };
  } finally {
    await client
      .query('SELECT pg_advisory_unlock($1)', [MIGRATION_ADVISORY_LOCK_ID])
      .catch(() => {});
  }
}

export async function runMigrations(
  target: MigrationTarget,
  options: MigrationOptions = {},
): Promise<MigrationResult> {
  const migrationsDir =
    options.migrationsDir ?? resolveProductPath('db', 'migrations');
  const files = readMigrationFiles(migrationsDir);

  if (target.kind === 'pglite') {
    return applyWithPglite(target.client, files);
  }

  const client = await target.pool.connect();
  try {
    return await applyWithPgClient(client, files);
  } finally {
    client.release();
  }
}
