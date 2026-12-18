// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import fs from 'node:fs';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import { drizzle as drizzleNodePg } from 'drizzle-orm/node-postgres';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { Pool } from 'pg';
import { getEnv } from '../lib/env';
import { acquireDbLock } from './lock';
import { runMigrations } from './migrate';
import * as schema from './schema';
import { seedDatabase } from './seed';

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

type ManagedConnection = {
  db: Db;
  close: () => Promise<void>;
};

const GLOBAL_DB_KEY = '__sanadDbConnectionPromise__' as const;

type GlobalWithDb = typeof globalThis & {
  [GLOBAL_DB_KEY]?: Promise<ManagedConnection>;
};

async function openManagedConnection(): Promise<ManagedConnection> {
  const env = getEnv();

  if (env.DATABASE_URL) {
    const pool = new Pool({ connectionString: env.DATABASE_URL });
    try {
      await runMigrations({ kind: 'pg', pool });
      const db = drizzleNodePg({ client: pool, schema }) as unknown as Db;
      await seedDatabase(db);
      return {
        db,
        close: async () => {
          await pool.end();
        },
      };
    } catch (error) {
      await pool.end().catch(() => {});
      throw error;
    }
  }

  const dataDir = path.resolve(env.DATA_DIR);
  const dbDir = path.join(dataDir, 'db');
  fs.mkdirSync(dbDir, { recursive: true });

  const lock = acquireDbLock(dataDir);
  let pglite: PGlite | null = null;
  try {
    pglite = new PGlite({
      dataDir: dbDir,
      extensions: { vector },
    });
    await pglite.waitReady;
    await runMigrations({ kind: 'pglite', client: pglite });
    const db = drizzlePglite({ client: pglite, schema }) as unknown as Db;
    await seedDatabase(db);
    const activePglite = pglite;
    return {
      db,
      close: async () => {
        try {
          await activePglite.close();
        } finally {
          lock.release();
        }
      },
    };
  } catch (error) {
    if (pglite) {
      await pglite.close().catch(() => {});
    }
    lock.release();
    throw error;
  }
}

export async function getDb(): Promise<Db> {
  const globalStore = globalThis as GlobalWithDb;
  if (!globalStore[GLOBAL_DB_KEY]) {
    const promise = openManagedConnection().catch((error) => {
      if (globalStore[GLOBAL_DB_KEY] === promise) {
        delete globalStore[GLOBAL_DB_KEY];
      }
      throw error;
    });
    globalStore[GLOBAL_DB_KEY] = promise;
  }

  const connection = await globalStore[GLOBAL_DB_KEY];
  return connection.db;
}

export async function closeDb(): Promise<void> {
  const globalStore = globalThis as GlobalWithDb;
  const promise = globalStore[GLOBAL_DB_KEY];
  if (!promise) {
    return;
  }
  delete globalStore[GLOBAL_DB_KEY];

  try {
    const connection = await promise;
    await connection.close();
  } catch {
    // Opening failed; openManagedConnection already cleaned up resources and lock.
  }
}

export async function createTestDb(): Promise<Db> {
  const pglite = new PGlite({
    extensions: { vector },
  });
  await pglite.waitReady;
  await runMigrations({ kind: 'pglite', client: pglite });
  const db = drizzlePglite({ client: pglite, schema }) as unknown as Db;
  await seedDatabase(db);
  // Fix-library helpers whose brief signatures take no options (getFix,
  // listFixesForReview, searchFixes) use the latest in-memory test database.
  (globalThis as { __sanadActiveTestDb__?: Db }).__sanadActiveTestDb__ = db;
  return db;
}
