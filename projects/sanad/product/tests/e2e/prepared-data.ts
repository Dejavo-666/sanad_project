import fs from 'node:fs';
import path from 'node:path';
import { closeDb, getDb } from '../../src/db/client';
import { resetEnvForTests } from '../../src/lib/env';

/**
 * Playwright empties this folder when a run starts. An old copy would do no harm
 * either: the app brings a database up to date when it opens it.
 */
const PREPARED_DIR = path.join(process.cwd(), 'test-results', 'prepared-data');

/**
 * Many tests start their own Sanad with an empty data folder. Building the
 * database with every lesson takes seconds, so it is done once and copied. A
 * folder that already has a database is left as it is.
 */
export async function copyPreparedData(targetDir: string): Promise<void> {
  if (!fs.existsSync(PREPARED_DIR)) {
    const partial = `${PREPARED_DIR}.${process.pid}`;
    const previous = process.env.DATA_DIR;
    await closeDb();
    process.env.DATA_DIR = partial;
    resetEnvForTests();
    try {
      await getDb();
    } finally {
      await closeDb();
      if (previous === undefined) delete process.env.DATA_DIR;
      else process.env.DATA_DIR = previous;
      resetEnvForTests();
    }
    try {
      fs.renameSync(partial, PREPARED_DIR);
    } catch (error) {
      // The other worker was first: its copy is just as good.
      if (!fs.existsSync(PREPARED_DIR)) throw error;
      fs.rmSync(partial, { recursive: true, force: true });
    }
  }
  if (fs.existsSync(path.join(targetDir, 'db'))) return;
  fs.cpSync(PREPARED_DIR, targetDir, { recursive: true });
}
