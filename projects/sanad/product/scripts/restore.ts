import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { fallbackDataDir, loadLocalEnv } from './lib/env';
import {
  RestoreCancelledError,
  runRestore,
} from './lib/restore';
import { appendScriptLog, safeErrorMessage } from './lib/script-log';
import { getEnv } from '../src/lib/env';

const USAGE = 'Usage: npm run restore -- <folder> [--yes]';

export type RestoreArgs = { backupDir: string | null; yes: boolean };

export function parseRestoreArgs(argv: readonly string[]): RestoreArgs {
  let backupDir: string | null = null;
  let yes = false;
  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') {
      throw new Error(USAGE);
    }
    if (arg === '--yes') {
      yes = true;
      continue;
    }
    if (arg.startsWith('--')) {
      throw new Error(`Unknown option "${arg}". ${USAGE}`);
    }
    if (backupDir !== null) {
      throw new Error(`Only one backup folder can be restored at a time. ${USAGE}`);
    }
    if (arg.trim().length === 0) {
      throw new Error(USAGE);
    }
    backupDir = arg;
  }
  return { backupDir, yes };
}

async function askConfirmation(backupDir: string, dataDir: string): Promise<boolean> {
  const readline = createInterface({ input: process.stdin, output: process.stdout });
  try {
    // Without a keyboard the question would never be answered; that means no.
    const closed = new Promise<string>((resolve) => {
      readline.once('close', () => resolve(''));
    });
    const answer = await Promise.race([
      readline.question(
        `Restore "${backupDir}" into "${dataDir}"? The current data will be kept under another name. Type yes to continue: `,
      ),
      closed,
    ]);
    return answer.trim().toLowerCase() === 'yes';
  } finally {
    readline.close();
  }
}

export async function main(argv: readonly string[] = process.argv.slice(2)): Promise<void> {
  const cwd = process.cwd();
  const args = parseRestoreArgs(argv);
  if (args.backupDir === null) {
    throw new Error(USAGE);
  }
  loadLocalEnv(cwd);
  const env = getEnv();
  const dataDir = path.resolve(cwd, env.DATA_DIR);

  const result = await runRestore({
    cwd,
    dataDir,
    backupDir: args.backupDir,
    databaseUrl: env.DATABASE_URL ?? null,
    yes: args.yes,
    confirm: args.yes ? undefined : () => askConfirmation(args.backupDir as string, dataDir),
  });

  console.log(`Restore finished. The data was restored from "${result.backupDir}".`);
  if (result.oldDataDir !== null) {
    console.log(`The old data was kept at "${result.oldDataDir}".`);
  }
  if (result.manifest.database === 'postgres') {
    console.log(
      'PostgreSQL database is not in this backup. Restore it with pg_restore if needed.',
    );
  }
}

function isDirectExecution(): boolean {
  if (process.argv[1] === undefined) return false;
  const entry = path.resolve(process.argv[1]);
  const self = path.resolve(fileURLToPath(import.meta.url));
  return process.platform === 'win32'
    ? entry.toLowerCase() === self.toLowerCase()
    : entry === self;
}

if (isDirectExecution()) {
  main().catch((error: unknown) => {
    if (error instanceof RestoreCancelledError) {
      console.error(error.message);
    } else {
      const dataDir = fallbackDataDir(process.cwd());
      const logPath = appendScriptLog(dataDir, 'restore', error);
      console.error(`Restore failed: ${safeErrorMessage(error)}`);
      if (logPath !== null) {
        console.error(`Details were written to "${logPath}".`);
      }
    }
    process.exitCode = 1;
  });
}
