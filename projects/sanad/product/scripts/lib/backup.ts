import fs from 'node:fs';
import path from 'node:path';
import {
  backupFolderStamp,
  BackupError,
  serializeBackupManifest,
  type BackupFile,
  type BackupManifest,
} from './backup-format';
import {
  collectDirectories,
  collectFiles,
  copyFilePreservingMode,
  sha256File,
} from './fs-utils';
import { acquireSanadLock } from './lock-utils';
import { readAppliedMigrationsFromPglite } from './migrations';

export type BackupHooks = {
  onStep?: (step: string) => void | Promise<void>;
};

export type RunBackupOptions = {
  cwd?: string;
  dataDir: string;
  targetDir?: string;
  databaseUrl?: string;
  /** Refuse a data folder that has no database, so no empty backup is made. */
  requireDatabase?: boolean;
  now?: Date;
  hooks?: BackupHooks;
};

export type RunBackupResult = {
  backupDir: string;
  manifest: BackupManifest;
  bytes: number;
};

const MIN_DISK_HEADROOM_BYTES = 16 * 1024 * 1024;

export function assertEnoughDiskSpace(
  requiredBytes: number,
  freeBytes: number,
  purpose: 'backup' | 'restore' = 'backup',
): void {
  if (!Number.isFinite(freeBytes) || freeBytes < requiredBytes + MIN_DISK_HEADROOM_BYTES) {
    const freeMb = Number.isFinite(freeBytes)
      ? (freeBytes / (1024 * 1024)).toFixed(0)
      : 'unknown';
    throw new BackupError(
      `There is not enough free disk space for the ${purpose} (need about ${Math.ceil(requiredBytes / (1024 * 1024))} MB plus working room; ${freeMb} MB free).`,
    );
  }
}

function resolveExistingAncestor(targetPath: string): string {
  let current = path.resolve(targetPath);
  while (!fs.existsSync(current)) {
    const parent = path.dirname(current);
    if (parent === current) {
      break;
    }
    current = parent;
  }
  return current;
}

export function getFreeBytes(targetPath: string): number {
  const existing = resolveExistingAncestor(targetPath);
  const stats = fs.statfsSync(existing);
  const available = typeof stats.bavail === 'bigint' ? Number(stats.bavail) : stats.bavail;
  const blockSize = typeof stats.bsize === 'bigint' ? Number(stats.bsize) : stats.bsize;
  return available * blockSize;
}

export function isPathInside(parent: string, child: string): boolean {
  const relative = path.relative(path.resolve(parent), path.resolve(child));
  return (
    relative.length === 0 ||
    (relative !== '..' &&
      !relative.startsWith(`..${path.sep}`) &&
      !path.isAbsolute(relative))
  );
}

function shareFile(relativePath: string, targetRoot: string): string {
  return path.join(targetRoot, ...relativePath.split('/'));
}

function readAppVersion(cwd: string): string {
  const packagePath = path.join(cwd, 'package.json');
  try {
    const parsed = JSON.parse(fs.readFileSync(packagePath, 'utf8')) as {
      version?: unknown;
    };
    if (typeof parsed.version === 'string' && parsed.version.trim().length > 0) {
      return parsed.version.trim();
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new BackupError(`Could not read the app version from package.json: ${message}`);
  }
  throw new BackupError('Could not read the app version from package.json.');
}

function removePartial(partialDir: string): void {
  try {
    fs.rmSync(partialDir, { recursive: true, force: true });
  } catch (cleanupError) {
    const message =
      cleanupError instanceof Error ? cleanupError.message : String(cleanupError);
    console.error(`Could not remove the incomplete backup folder "${partialDir}": ${message}`);
  }
}

/** Every PostgreSQL and PGlite database folder has this file. */
export const DATABASE_VERSION_FILE = 'PG_VERSION';

type SourceFile = { relativePath: string; absolutePath: string; size: number };

function listSourceFiles(dataDir: string, sourceDirs: readonly string[]): SourceFile[] {
  const sourceFiles: SourceFile[] = [];
  for (const directory of sourceDirs) {
    const found = collectFiles(path.join(dataDir, directory), {
      skipNames: new Set(['db.lock']),
      rejectLinks: true,
    });
    for (const file of found) {
      sourceFiles.push({
        relativePath: `${directory}/${file.relativePath}`,
        absolutePath: file.absolutePath,
        size: file.size,
      });
    }
  }
  return sourceFiles.sort((left, right) =>
    left.relativePath < right.relativePath
      ? -1
      : left.relativePath > right.relativePath
        ? 1
        : 0,
  );
}

function describeFileList(files: readonly SourceFile[]): string {
  return files.map((file) => `${file.relativePath}:${file.size}`).join('\n');
}

function validateSourcePaths(
  dataDir: string,
  databaseUrl: string | undefined,
  requireDatabase: boolean,
): string[] {
  if (!fs.existsSync(dataDir) || !fs.statSync(dataDir).isDirectory()) {
    throw new BackupError(
      `No Sanad data folder was found at "${dataDir}". Start Sanad once first.`,
    );
  }
  if (
    requireDatabase &&
    !databaseUrl &&
    !fs.existsSync(path.join(dataDir, 'db', DATABASE_VERSION_FILE))
  ) {
    throw new BackupError(
      `No Sanad database was found in "${dataDir}". Start Sanad once first, or check DATA_DIR in .env.`,
    );
  }
  const roots: string[] = [];
  if (!databaseUrl) {
    roots.push('db');
  }
  roots.push('files');
  return roots;
}

export async function runBackup(options: RunBackupOptions): Promise<RunBackupResult> {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const dataDir = path.resolve(cwd, options.dataDir);
  const now = options.now ?? new Date();
  const defaultTarget = path.join(
    cwd,
    'backups',
    `sanad-${backupFolderStamp(now)}`,
  );
  const targetDir = path.resolve(cwd, options.targetDir ?? defaultTarget);
  const partialDir = `${targetDir}.partial`;

  if (isPathInside(dataDir, targetDir)) {
    throw new BackupError(
      `The backup folder must not be inside the data folder "${dataDir}".`,
    );
  }

  const sourceDirs = validateSourcePaths(
    dataDir,
    options.databaseUrl,
    options.requireDatabase === true,
  );
  if (fs.existsSync(targetDir)) {
    throw new BackupError(`The backup folder already exists: "${targetDir}".`);
  }
  if (fs.existsSync(partialDir)) {
    throw new BackupError(
      `An incomplete backup folder already exists: "${partialDir}". Remove it or choose another backup folder.`,
    );
  }

  const lock = acquireSanadLock(dataDir, 'backup');
  let createdPartial = false;
  try {
    // Reading the migrations opens and closes the database, which writes to its
    // files. It comes first, so that the list below is made of files at rest.
    const migrations = options.databaseUrl
      ? []
      : await readAppliedMigrationsFromPglite(path.join(dataDir, 'db'));
    const sourceFiles = listSourceFiles(dataDir, sourceDirs);
    const totalBytes = sourceFiles.reduce((sum, file) => sum + file.size, 0);
    assertEnoughDiskSpace(totalBytes, getFreeBytes(targetDir));

    fs.mkdirSync(path.dirname(targetDir), { recursive: true });
    fs.mkdirSync(partialDir, { recursive: true, mode: 0o700 });
    createdPartial = true;
    if (!options.databaseUrl) {
      fs.mkdirSync(path.join(partialDir, 'db'), { recursive: true });
    }
    fs.mkdirSync(path.join(partialDir, 'files'), { recursive: true });
    for (const directory of sourceDirs) {
      const root = path.join(dataDir, directory);
      for (const relativeDir of collectDirectories(root, { rejectLinks: true })) {
        const destination = shareFile(`${directory}/${relativeDir}`, partialDir);
        fs.mkdirSync(destination, { recursive: true });
        fs.chmodSync(
          destination,
          fs.statSync(path.join(root, ...relativeDir.split('/'))).mode & 0o777,
        );
      }
    }

    const manifestFiles: BackupFile[] = [];
    for (const file of sourceFiles) {
      const destination = shareFile(file.relativePath, partialDir);
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      copyFilePreservingMode(file.absolutePath, destination);
      const copiedStat = fs.statSync(destination);
      const copiedHash = await sha256File(destination);
      const sourceHash = await sha256File(file.absolutePath);
      if (
        copiedStat.size !== file.size ||
        copiedStat.size !== fs.statSync(file.absolutePath).size ||
        copiedHash !== sourceHash
      ) {
        throw new BackupError(
          `The copied file "${file.relativePath}" does not match the original. The backup was stopped.`,
        );
      }
      manifestFiles.push({
        path: file.relativePath,
        size: copiedStat.size,
        sha256: copiedHash,
      });
      await options.hooks?.onStep?.(`copy:${file.relativePath}`);
    }

    if (
      describeFileList(listSourceFiles(dataDir, sourceDirs)) !==
      describeFileList(sourceFiles)
    ) {
      throw new BackupError(
        'The data changed while it was being copied. Close every Sanad window and run the backup again.',
      );
    }

    const manifest: BackupManifest = {
      formatVersion: 1,
      appVersion: readAppVersion(cwd),
      createdAt: now.toISOString(),
      database: options.databaseUrl ? 'postgres' : 'pglite',
      migrations,
      files: manifestFiles,
    };
    fs.writeFileSync(
      path.join(partialDir, 'manifest.json'),
      serializeBackupManifest(manifest),
      'utf8',
    );
    await options.hooks?.onStep?.('manifest');
    fs.renameSync(partialDir, targetDir);
    createdPartial = false;
    await options.hooks?.onStep?.('done');

    return { backupDir: targetDir, manifest, bytes: totalBytes };
  } catch (error) {
    if (createdPartial || fs.existsSync(partialDir)) {
      removePartial(partialDir);
    }
    if (error instanceof BackupError) {
      throw error;
    }
    throw new BackupError(
      error instanceof Error ? error.message : String(error),
    );
  } finally {
    lock.release();
  }
}
