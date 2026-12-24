import fs from 'node:fs';
import path from 'node:path';
import {
  assertEnoughDiskSpace,
  DATABASE_VERSION_FILE,
  getFreeBytes,
} from './backup';
import {
  BackupError,
  beforeRestoreStamp,
  isValidBackupDirectoryPath,
  isValidBackupPath,
  parseBackupManifest,
  validateManifestMigrations,
  type BackupManifest,
} from './backup-format';
import {
  collectDirectories,
  collectFiles,
  copyFilePreservingMode,
  sha256File,
} from './fs-utils';
import { acquireSanadLock, assertSanadNotRunning } from './lock-utils';
import { listKnownMigrations } from './migrations';

export type RestoreHooks = {
  onStep?: (step: string) => void | Promise<void>;
};

export type RunRestoreOptions = {
  cwd?: string;
  dataDir: string;
  backupDir: string;
  /**
   * The app's DATABASE_URL, or null when it uses the built-in database. When it
   * is given, a backup of the other kind is refused: the app would open empty.
   */
  databaseUrl?: string | null;
  yes?: boolean;
  confirm?: () => Promise<boolean> | boolean;
  now?: Date;
  hooks?: RestoreHooks;
};

export type RunRestoreResult = {
  restored: true;
  backupDir: string;
  oldDataDir: string | null;
  files: number;
  manifest: BackupManifest;
};

export class RestoreCancelledError extends Error {
  constructor(message = 'Restore cancelled. Nothing was changed.') {
    super(message);
    this.name = 'RestoreCancelledError';
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function lstatOrNull(targetPath: string): fs.Stats | null {
  try {
    return fs.lstatSync(targetPath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return null;
    }
    throw error;
  }
}

function resolveBackupChild(backupDir: string, relativePath: string): string {
  if (!isValidBackupPath(relativePath)) {
    throw new BackupError(`The backup manifest has an unsafe file path: "${relativePath}".`);
  }
  const resolvedRoot = path.resolve(backupDir);
  const resolvedFile = path.resolve(resolvedRoot, ...relativePath.split('/'));
  const relative = path.relative(resolvedRoot, resolvedFile);
  if (
    relative.length === 0 ||
    relative === '..' ||
    relative.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relative)
  ) {
    throw new BackupError(`The backup manifest has an unsafe file path: "${relativePath}".`);
  }
  return resolvedFile;
}

function listBackupEntries(backupDir: string): Set<string> {
  const entries = new Set<string>();
  const walk = (dir: string, prefix: string): void => {
    const items = fs.readdirSync(dir, { withFileTypes: true });
    for (const item of items) {
      const absolute = path.join(dir, item.name);
      const relative = prefix ? `${prefix}/${item.name}` : item.name;
      const stat = fs.lstatSync(absolute);
      if (stat.isSymbolicLink()) {
        throw new BackupError(
          `The backup contains a link at "${relative}". Links are not allowed.`,
        );
      }
      if (stat.isDirectory()) {
        walk(absolute, relative);
      } else if (stat.isFile()) {
        entries.add(relative);
      } else {
        throw new BackupError(`The backup contains an unsupported entry at "${relative}".`);
      }
    }
  };
  walk(backupDir, '');
  return entries;
}

export async function validateBackupForRestore(input: {
  cwd: string;
  backupDir: string;
}): Promise<BackupManifest> {
  const backupDir = path.resolve(input.cwd, input.backupDir);
  const rootStat = lstatOrNull(backupDir);
  if (rootStat === null) {
    throw new BackupError(`The backup folder was not found: "${backupDir}".`);
  }
  if (rootStat.isSymbolicLink()) {
    throw new BackupError('The backup folder is a link. Links are not allowed.');
  }
  if (!rootStat.isDirectory()) {
    throw new BackupError(`The backup path is not a folder: "${backupDir}".`);
  }

  const actual = listBackupEntries(backupDir);
  if (!actual.has('manifest.json')) {
    throw new BackupError('The backup has no manifest.json file.');
  }
  const directories = collectDirectories(backupDir, { rejectLinks: true });
  for (const directory of directories) {
    if (!isValidBackupDirectoryPath(directory)) {
      throw new BackupError(
        `The backup contains an unexpected folder: "${directory}".`,
      );
    }
  }
  const manifestPath = path.join(backupDir, 'manifest.json');
  const manifest = parseBackupManifest(fs.readFileSync(manifestPath, 'utf8'));

  const expected = new Set(manifest.files.map((file) => file.path));
  const actualPayload = new Set(
    [...actual].filter((entry) => entry !== 'manifest.json'),
  );
  const extra = [...actualPayload]
    .filter((entry) => !expected.has(entry))
    .sort();
  if (extra.length > 0) {
    throw new BackupError(`The backup contains an extra file: "${extra[0]}".`);
  }
  const missing = [...expected]
    .filter((entry) => !actualPayload.has(entry))
    .sort();
  if (missing.length > 0) {
    throw new BackupError(`The backup is missing a file: "${missing[0]}".`);
  }

  for (const file of manifest.files) {
    const absolute = resolveBackupChild(backupDir, file.path);
    const stat = lstatOrNull(absolute);
    if (stat === null || !stat.isFile()) {
      throw new BackupError(`The backup is missing a file: "${file.path}".`);
    }
    if (stat.size !== file.size) {
      throw new BackupError(
        `The backup file "${file.path}" has the wrong size (expected ${file.size}, found ${stat.size}).`,
      );
    }
    const hash = await sha256File(absolute);
    if (hash !== file.sha256) {
      throw new BackupError(
        `The backup file "${file.path}" does not match its checksum.`,
      );
    }
  }

  const known = listKnownMigrations(path.join(input.cwd, 'db', 'migrations'));
  validateManifestMigrations(manifest, known);
  return manifest;
}

function assertMatchingDatabase(
  manifest: BackupManifest,
  databaseUrl: string | null,
): void {
  if (manifest.database === 'postgres' && databaseUrl === null) {
    throw new BackupError(
      'This backup was made with a PostgreSQL database, which is not inside it. Set DATABASE_URL in .env and restore that database with pg_restore first.',
    );
  }
  if (manifest.database === 'pglite' && databaseUrl !== null) {
    throw new BackupError(
      "This backup holds Sanad's built-in database, but DATABASE_URL in .env names a PostgreSQL database. Remove DATABASE_URL from .env before restoring this backup.",
    );
  }
  if (
    manifest.database === 'pglite' &&
    !manifest.files.some((file) => file.path === `db/${DATABASE_VERSION_FILE}`)
  ) {
    throw new BackupError(
      'This backup has no database in it, so Sanad would start empty. Choose another backup.',
    );
  }
}

function verifyRestoredFiles(
  restoringDir: string,
  manifest: BackupManifest,
): void {
  const found = collectFiles(restoringDir, { rejectLinks: true });
  const foundNames = found.map((file) => file.relativePath).sort();
  const expectedNames = manifest.files.map((file) => file.path).sort();
  if (foundNames.length !== expectedNames.length) {
    throw new BackupError('The restored copy does not contain the expected files.');
  }
  for (let index = 0; index < expectedNames.length; index += 1) {
    if (foundNames[index] !== expectedNames[index]) {
      throw new BackupError(
        `The restored copy has an unexpected file set (found "${foundNames[index] ?? ''}").`,
      );
    }
  }
}

async function verifyRestoredHashes(
  restoringDir: string,
  manifest: BackupManifest,
): Promise<void> {
  for (const file of manifest.files) {
    const absolute = path.join(restoringDir, ...file.path.split('/'));
    const stat = fs.lstatSync(absolute);
    if (stat.size !== file.size) {
      throw new BackupError(`The restored copy of "${file.path}" has the wrong size.`);
    }
    const hash = await sha256File(absolute);
    if (hash !== file.sha256) {
      throw new BackupError(
        `The restored copy of "${file.path}" does not match its checksum.`,
      );
    }
  }
}

function cleanupRestoringDir(restoringDir: string): void {
  if (!fs.existsSync(restoringDir)) return;
  try {
    fs.rmSync(restoringDir, { recursive: true, force: true });
  } catch (cleanupError) {
    console.error(
      `Could not remove the incomplete restore folder "${restoringDir}": ${errorMessage(cleanupError)}`,
    );
  }
}

export async function runRestore(options: RunRestoreOptions): Promise<RunRestoreResult> {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const dataDir = path.resolve(cwd, options.dataDir);
  const backupDir = path.resolve(cwd, options.backupDir);
  const now = options.now ?? new Date();

  assertSanadNotRunning(dataDir, 'restore');
  const manifest = await validateBackupForRestore({ cwd, backupDir });
  if (options.databaseUrl !== undefined) {
    assertMatchingDatabase(manifest, options.databaseUrl);
  }
  assertEnoughDiskSpace(
    manifest.files.reduce((sum, file) => sum + file.size, 0),
    getFreeBytes(path.dirname(dataDir)),
    'restore',
  );

  if (!options.yes) {
    const confirmed = options.confirm ? await options.confirm() : false;
    if (!confirmed) {
      throw new RestoreCancelledError();
    }
  }

  const restoringDir = `${dataDir}.restoring`;
  if (path.resolve(backupDir) === path.resolve(restoringDir)) {
    throw new BackupError('The backup folder cannot also be the restoring folder.');
  }

  // Taking the lock makes the data folder when there is none yet.
  const hadOldData = fs.existsSync(dataDir) && fs.readdirSync(dataDir).length > 0;
  const lock = acquireSanadLock(dataDir, 'restore');
  let placedNew = false;
  try {
    if (fs.existsSync(restoringDir)) {
      fs.rmSync(restoringDir, { recursive: true, force: true });
    }
    fs.mkdirSync(restoringDir, { recursive: true, mode: 0o700 });
    if (manifest.database === 'pglite') {
      fs.mkdirSync(path.join(restoringDir, 'db'), { recursive: true });
    }
    fs.mkdirSync(path.join(restoringDir, 'files'), { recursive: true });
    const backupDirectories = collectDirectories(backupDir, { rejectLinks: true });
    for (const directory of backupDirectories) {
      const source = path.join(backupDir, ...directory.split('/'));
      const destination = path.join(restoringDir, ...directory.split('/'));
      fs.mkdirSync(destination, { recursive: true });
      fs.chmodSync(destination, fs.statSync(source).mode & 0o777);
    }

    for (const file of manifest.files) {
      const source = resolveBackupChild(backupDir, file.path);
      const destination = path.join(restoringDir, ...file.path.split('/'));
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      copyFilePreservingMode(source, destination);
      await options.hooks?.onStep?.(`copy:${file.path}`);
    }

    verifyRestoredFiles(restoringDir, manifest);
    await verifyRestoredHashes(restoringDir, manifest);
    await options.hooks?.onStep?.('verified');
    await options.hooks?.onStep?.('before-swap');

    const baseBefore = `${dataDir}.before-restore-${beforeRestoreStamp(now)}`;
    let beforeDir = baseBefore;
    let suffix = 2;
    while (fs.existsSync(beforeDir)) {
      beforeDir = `${baseBefore}-${suffix}`;
      suffix += 1;
    }

    let movedOld = false;
    try {
      if (fs.existsSync(dataDir)) {
        fs.renameSync(dataDir, beforeDir);
        movedOld = true;
      }
      await options.hooks?.onStep?.('after-old-moved');
      fs.renameSync(restoringDir, dataDir);
      placedNew = true;
      await options.hooks?.onStep?.('done');
      if (movedOld) {
        // The lock moved away together with the old data.
        fs.rmSync(path.join(beforeDir, 'db.lock'), { force: true });
        if (!hadOldData) {
          fs.rmSync(beforeDir, { recursive: true, force: true });
          movedOld = false;
        }
      }
    } catch (error) {
      let rollbackFailure: unknown = null;
      if (movedOld && !fs.existsSync(dataDir)) {
        try {
          fs.renameSync(beforeDir, dataDir);
          movedOld = false;
        } catch (rollbackError) {
          rollbackFailure = rollbackError;
        }
      }
      if (!placedNew) {
        cleanupRestoringDir(restoringDir);
      }
      if (rollbackFailure !== null) {
        throw new BackupError(
          `Restore failed (${errorMessage(error)}) and the old data could not be moved back (${errorMessage(rollbackFailure)}). The old data is still at "${beforeDir}".`,
        );
      }
      if (error instanceof BackupError) {
        throw error;
      }
      throw new BackupError(errorMessage(error));
    }

    return {
      restored: true,
      backupDir,
      oldDataDir: movedOld ? beforeDir : null,
      files: manifest.files.length,
      manifest,
    };
  } catch (error) {
    if (!placedNew) {
      cleanupRestoringDir(restoringDir);
    }
    throw error;
  } finally {
    lock.release();
  }
}
