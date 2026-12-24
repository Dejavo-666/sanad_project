import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runBackup } from './lib/backup';
import { loadLocalEnv, readDotEnv } from './lib/env';
import { appendScriptLog, safeErrorMessage } from './lib/script-log';
import { getEnv } from '../src/lib/env';

const USAGE = 'Usage: npm run backup [-- --to <folder>]';

export type BackupArgs = { targetDir: string | null };

export function parseBackupArgs(argv: readonly string[]): BackupArgs {
  let targetDir: string | null = null;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index] ?? '';
    if (arg === '--help' || arg === '-h') {
      throw new Error(USAGE);
    }
    const eq = arg.indexOf('=');
    const name = eq >= 0 ? arg.slice(0, eq) : arg;
    if (name === '--to') {
      if (targetDir !== null) {
        throw new Error(`--to was given twice. ${USAGE}`);
      }
      let value: string;
      if (eq >= 0) {
        value = arg.slice(eq + 1).trim();
      } else {
        const next = argv[index + 1];
        if (next === undefined) {
          throw new Error(`--to needs a folder. ${USAGE}`);
        }
        index += 1;
        value = next.trim();
      }
      if (value.length === 0) {
        throw new Error(`--to needs a folder. ${USAGE}`);
      }
      targetDir = value;
    } else {
      throw new Error(`Unknown argument "${arg}". ${USAGE}`);
    }
  }
  return { targetDir };
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function fallbackDataDir(cwd: string): string {
  const fromFile = readDotEnv(cwd).values.DATA_DIR;
  const raw = fromFile || process.env.DATA_DIR || '.data';
  return path.resolve(cwd, raw);
}

export async function main(argv: readonly string[] = process.argv.slice(2)): Promise<void> {
  const cwd = process.cwd();
  const args = parseBackupArgs(argv);
  loadLocalEnv(cwd);
  const env = getEnv();
  const result = await runBackup({
    cwd,
    dataDir: path.resolve(cwd, env.DATA_DIR),
    targetDir: args.targetDir ?? undefined,
    databaseUrl: env.DATABASE_URL,
  });
  console.log(`Backup saved to "${result.backupDir}".`);
  console.log(
    `${result.manifest.files.length} file(s), ${formatBytes(result.bytes)}.`,
  );
  if (result.manifest.database === 'postgres') {
    console.log(
      'PostgreSQL database is not included. Use pg_dump to save the database separately.',
    );
  }
  console.log(
    'A backup holds everything private in readable form. Keep it in a safe place.',
  );
  console.log('It does not include .env (your AI key).');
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
    const dataDir = fallbackDataDir(process.cwd());
    const logPath = appendScriptLog(dataDir, 'backup', error);
    console.error(`Backup failed: ${safeErrorMessage(error)}`);
    if (logPath !== null) {
      console.error(`Details were written to "${logPath}".`);
    }
    process.exitCode = 1;
  });
}
