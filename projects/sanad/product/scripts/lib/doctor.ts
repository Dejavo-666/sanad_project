import fs from 'node:fs';
import path from 'node:path';
import { getEnv, resetEnvForTests, type Env } from '../../src/lib/env';
import { loadLocalEnv, readDotEnv } from './env';
import {
  newestInputMtimeMs,
  readTextIfFile,
  statMtimeMsIfExists,
} from './fs-utils';
import {
  compareMigrations,
  listKnownMigrations,
  readAppliedMigrationsFromPglite,
  readAppliedMigrationsFromPostgres,
} from './migrations';
import {
  BUILD_INPUT_DIRECTORIES,
  BUILD_INPUT_FILES,
  DEFAULT_APP_URL,
  isSupportedNodeVersion,
  resolvePortFromAppUrl,
  shouldBuild,
} from './start-steps';
import { acquireSanadLock, inspectDataDirLock } from './lock-utils';
import {
  checkAiKey,
  checkWritable,
  describePostgresError,
  diskSpaceLine,
  errorMessage,
  exploreDotEnvSettings,
  freeDiskBytes,
  isPortOpen,
  probeHealth,
  type DoctorLine,
} from './doctor-support';

export { diskSpaceLine, parseDoctorArgs } from './doctor-support';
export type { DoctorLine, DoctorLevel } from './doctor-support';

export type DoctorReport = { lines: DoctorLine[]; exitCode: number };

export type DoctorOptions = {
  cwd?: string;
  offline?: boolean;
  fetchImpl?: typeof fetch;
};

function checkDatabaseMigrations(
  applied: { name: string; sha256: string }[],
  cwd: string,
  label: string,
  fix: string,
): DoctorLine {
  const known = listKnownMigrations(path.join(cwd, 'db', 'migrations'));
  const comparison = compareMigrations(applied, known);
  if (comparison.missing.length > 0) {
    return {
      level: 'Problem',
      text: `${label} is missing ${comparison.missing.length} migration(s); the newest is "${comparison.newestMissing}". ${fix}`,
    };
  }
  if (comparison.unknown.length > 0) {
    return {
      level: 'Problem',
      text: `${label} contains migration "${comparison.newestUnknown}" that this version of Sanad does not know. Use the matching version of Sanad or restore a backup.`,
    };
  }
  if (comparison.changed.length > 0) {
    return {
      level: 'Problem',
      text: `${label} migration "${comparison.changed[comparison.changed.length - 1] ?? ''}" has a different checksum from the app files. Use the matching version of Sanad.`,
    };
  }
  return { level: 'OK', text: `${label} is up to date (${comparison.appliedCount} migrations).` };
}

async function checkDatabase(options: {
  cwd: string;
  dataDir: string;
  databaseUrl: string | null;
  lockRunning: boolean;
}): Promise<DoctorLine[]> {
  const lines: DoctorLine[] = [];
  if (options.databaseUrl) {
    if (options.lockRunning) {
      lines.push({
        level: 'Warning',
        text: 'Database check skipped because Sanad is running. Close Sanad first to check the database.',
      });
      return lines;
    }
    try {
      const applied = await readAppliedMigrationsFromPostgres(options.databaseUrl);
      lines.push(
        checkDatabaseMigrations(
          applied,
          options.cwd,
          'The PostgreSQL database',
          'Start Sanad once to apply the pending migrations.',
        ),
      );
    } catch (error) {
      lines.push({
        level: 'Problem',
        text: `Could not open the PostgreSQL database: ${describePostgresError(error)} Check DATABASE_URL and that the database server is running.`,
      });
    }
    return lines;
  }

  const dbDir = path.join(options.dataDir, 'db');
  if (options.lockRunning) {
    lines.push({
      level: 'Warning',
      text: 'Database check skipped because Sanad is running. Close Sanad first to check the database.',
    });
    return lines;
  }
  if (!fs.existsSync(dbDir)) {
    lines.push({
      level: 'Warning',
      text: 'The database has not been created yet. Start Sanad once to create it.',
    });
    return lines;
  }
  if (fs.readdirSync(dbDir).length === 0) {
    lines.push({
      level: 'Warning',
      text: 'The database folder is empty. Start Sanad once to create it.',
    });
    return lines;
  }

  let lock: ReturnType<typeof acquireSanadLock> | null = null;
  try {
    lock = acquireSanadLock(options.dataDir, 'doctor');
  } catch (error) {
    lines.push({
      level: 'Warning',
      text: `Database check skipped: ${errorMessage(error)}`,
    });
    return lines;
  }
  try {
    const applied = await readAppliedMigrationsFromPglite(dbDir);
    lines.push(
      checkDatabaseMigrations(
        applied,
        options.cwd,
        'The database',
        'Start Sanad once to update it.',
      ),
    );
  } catch (error) {
    lines.push({
      level: 'Problem',
      text: `Could not open the database (${errorMessage(error)}). The database files may be damaged; restore a backup or check the log.`,
    });
  } finally {
    lock.release();
  }
  return lines;
}

export async function runDoctor(options: DoctorOptions = {}): Promise<DoctorReport> {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  loadLocalEnv(cwd);
  const dotenv = readDotEnv(cwd);
  const dotenvValues = dotenv.values;
  const lines: DoctorLine[] = [];

  const nodeVersion = process.versions.node;
  if (isSupportedNodeVersion(nodeVersion)) {
    lines.push({ level: 'OK', text: `Node.js ${nodeVersion} is installed.` });
  } else {
    lines.push({
      level: 'Problem',
      text: `Node.js ${nodeVersion} is not version 24 (LTS). Install Node.js version 24 (LTS) from https://nodejs.org and run doctor again.`,
    });
  }

  const modulesDir = path.join(cwd, 'node_modules');
  if (fs.existsSync(modulesDir) && fs.statSync(modulesDir).isDirectory()) {
    lines.push({ level: 'OK', text: 'Libraries are installed.' });
  } else {
    lines.push({
      level: 'Problem',
      text: 'Libraries are missing. Run npm ci --ignore-scripts in the Sanad folder.',
    });
  }

  if (!dotenv.exists) {
    lines.push({
      level: 'Warning',
      text: 'The .env file is missing. Run start-sanad.cmd to create it from .env.example.',
    });
  } else {
    lines.push(exploreDotEnvSettings(cwd, dotenvValues));
  }

  let env: Env | null = null;
  let envError: string | null = null;
  resetEnvForTests();
  try {
    env = getEnv();
  } catch (error) {
    envError = errorMessage(error);
  }

  const secret =
    env?.BETTER_AUTH_SECRET ??
    process.env.BETTER_AUTH_SECRET ??
    dotenvValues.BETTER_AUTH_SECRET ??
    '';
  if (secret.trim().length === 0) {
    lines.push({
      level: 'Problem',
      text: 'BETTER_AUTH_SECRET is missing. Run start-sanad.cmd to create one, or add a random value of at least 32 characters to .env.',
    });
  } else if (secret.length < 32) {
    lines.push({
      level: 'Problem',
      text: `BETTER_AUTH_SECRET is too short (${secret.length} characters; it needs at least 32). Put a random value of 32 or more characters in .env.`,
    });
  } else {
    lines.push({
      level: 'OK',
      text: `BETTER_AUTH_SECRET is set (${secret.length} characters).`,
    });
  }

  const appUrlRaw =
    env?.APP_URL ?? process.env.APP_URL ?? dotenvValues.APP_URL ?? DEFAULT_APP_URL;
  let port = 3000;
  if (typeof appUrlRaw !== 'string' || appUrlRaw.trim().length === 0) {
    lines.push({ level: 'OK', text: `APP_URL is ${DEFAULT_APP_URL} (port 3000).` });
  } else {
    try {
      port = resolvePortFromAppUrl(appUrlRaw);
      lines.push({ level: 'OK', text: `APP_URL is ${appUrlRaw.trim()} (port ${port}).` });
    } catch (error) {
      lines.push({
        level: 'Problem',
        text: `APP_URL is invalid: ${errorMessage(error)}`,
      });
    }
  }

  if (envError !== null) {
    lines.push({ level: 'Problem', text: `Some settings are invalid: ${envError}` });
  }

  const dataDir = path.resolve(
    cwd,
    env?.DATA_DIR ??
      (process.env.DATA_DIR && process.env.DATA_DIR.trim().length > 0
        ? process.env.DATA_DIR
        : dotenvValues.DATA_DIR && dotenvValues.DATA_DIR.trim().length > 0
          ? dotenvValues.DATA_DIR
          : '.data'),
  );

  try {
    lines.push(diskSpaceLine(freeDiskBytes(dataDir)));
  } catch (error) {
    lines.push({
      level: 'Warning',
      text: `Could not check free disk space (${errorMessage(error)}).`,
    });
  }
  const lockState = inspectDataDirLock(dataDir);
  lines.push(checkWritable(dataDir, !lockState.running));
  if (lockState.running) {
    lines.push({
      level: 'Warning',
      text: `Sanad is running (PID ${lockState.pid ?? 'unknown'}). Close Sanad first before backup, restore or a database check.`,
    });
  } else if (lockState.stale) {
    lines.push({
      level: 'Warning',
      text: `A stale lock file was found at "${lockState.lockPath}". The next start or backup will clear it.`,
    });
  } else {
    lines.push({ level: 'OK', text: 'No database lock is held: Sanad is stopped.' });
  }

  const databaseUrl = env?.DATABASE_URL ?? dotenvValues.DATABASE_URL ?? null;
  lines.push(
    ...(await checkDatabase({
      cwd,
      dataDir,
      databaseUrl: databaseUrl && databaseUrl.trim().length > 0 ? databaseUrl : null,
      lockRunning: lockState.running,
    })),
  );

  const buildIdPath = path.join(cwd, '.next', 'BUILD_ID');
  const buildIdContent = readTextIfFile(buildIdPath);
  if (buildIdContent === null || buildIdContent.trim().length === 0) {
    lines.push({
      level: 'Warning',
      text: 'No completed build was found. Run start-sanad.cmd or npm run build.',
    });
  } else {
    const newest = newestInputMtimeMs(cwd, BUILD_INPUT_DIRECTORIES, BUILD_INPUT_FILES);
    const needsBuild = shouldBuild({
      buildIdContent,
      buildIdMtimeMs: statMtimeMsIfExists(buildIdPath),
      newestInputMtimeMs: newest,
    });
    if (needsBuild) {
      lines.push({
        level: 'Warning',
        text: 'The build is older than the source files. Run start-sanad.cmd or npm run build.',
      });
    } else {
      lines.push({ level: 'OK', text: 'The build is present and up to date.' });
    }
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const health = await probeHealth(port, fetchImpl);
  if (health === 'sanad') {
    lines.push({ level: 'OK', text: `Sanad is answering at http://localhost:${port}.` });
  } else if (health === 'other' || (await isPortOpen(port))) {
    lines.push({
      level: 'Problem',
      text: `Port ${port} is used by another program. Close that program or change APP_URL in .env.`,
    });
  } else {
    lines.push({ level: 'OK', text: `Port ${port} is free.` });
  }

  if (!options.offline) {
    const geminiKey = (
      env?.GEMINI_API_KEY ??
      process.env.GEMINI_API_KEY ??
      dotenvValues.GEMINI_API_KEY ??
      ''
    ).trim();
    if (geminiKey.length === 0) {
      lines.push({
        level: 'Warning',
        text: 'GEMINI_API_KEY is not set. AI features are switched off; everything else works.',
      });
    } else {
      lines.push(await checkAiKey(geminiKey, fetchImpl));
    }
  }

  const exitCode = lines.some((line) => line.level === 'Problem') ? 1 : 0;
  return { lines, exitCode };
}
