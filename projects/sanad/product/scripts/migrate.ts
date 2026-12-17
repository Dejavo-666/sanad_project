import fs from 'node:fs';
import path from 'node:path';
import { closeDb, getDb } from '../src/db/client';
import { getEnv } from '../src/lib/env';

function loadLocalEnv(): void {
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
}

async function main(): Promise<void> {
  loadLocalEnv();
  const env = getEnv();

  try {
    await getDb();
    if (env.DATABASE_URL) {
      console.log('Database migrated and seeded using DATABASE_URL.');
    } else {
      const dbDir = path.join(path.resolve(env.DATA_DIR), 'db');
      console.log(`Database migrated and seeded at "${dbDir}".`);
    }
  } finally {
    await closeDb();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Migration failed: ${message}`);
  process.exitCode = 1;
});
