import type { MigrationRecord } from './migrations';

export const BACKUP_FORMAT_VERSION = 1;

export type BackupDatabase = 'pglite' | 'postgres';

export type BackupMigration = {
  name: string;
  sha256: string;
};

export type BackupFile = {
  path: string;
  size: number;
  sha256: string;
};

export type BackupManifest = {
  formatVersion: number;
  appVersion: string;
  createdAt: string;
  database: BackupDatabase;
  migrations: BackupMigration[];
  files: BackupFile[];
};

export class BackupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BackupError';
  }
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function backupFolderStamp(now: Date): string {
  return (
    `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-` +
    `${pad(now.getHours())}${pad(now.getMinutes())}`
  );
}

export function beforeRestoreStamp(now: Date): string {
  return (
    `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-` +
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  );
}

export function isValidBackupPath(relativePath: string): boolean {
  if (
    typeof relativePath !== 'string' ||
    relativePath.length === 0 ||
    relativePath.startsWith('/') ||
    relativePath.includes('\\') ||
    relativePath.includes('\0') ||
    /[\x00-\x1f\x7f]/.test(relativePath)
  ) {
    return false;
  }
  const segments = relativePath.split('/');
  if (segments.length < 2) {
    return false;
  }
  if (segments[0] !== 'db' && segments[0] !== 'files') {
    return false;
  }
  return segments.every(
    (segment) =>
      segment.length > 0 && segment !== '.' && segment !== '..',
  );
}

export function isValidBackupDirectoryPath(relativePath: string): boolean {
  if (
    typeof relativePath !== 'string' ||
    relativePath.length === 0 ||
    relativePath.startsWith('/') ||
    relativePath.includes('\\') ||
    relativePath.includes('\0') ||
    /[\x00-\x1f\x7f]/.test(relativePath)
  ) {
    return false;
  }
  const segments = relativePath.split('/');
  if (segments[0] !== 'db' && segments[0] !== 'files') {
    return false;
  }
  return segments.every(
    (segment) => segment.length > 0 && segment !== '.' && segment !== '..',
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseMigrationList(value: unknown): BackupMigration[] {
  if (!Array.isArray(value)) {
    throw new BackupError('The backup manifest has no migration list.');
  }
  const seen = new Set<string>();
  const migrations: BackupMigration[] = [];
  for (const item of value) {
    if (!isRecord(item)) {
      throw new BackupError('The backup manifest has an invalid migration entry.');
    }
    const name = item.name;
    const sha256 = item.sha256;
    if (
      typeof name !== 'string' ||
      !/^[A-Za-z0-9_.-]+\.sql$/.test(name) ||
      typeof sha256 !== 'string' ||
      !/^[0-9a-fA-F]{64}$/.test(sha256)
    ) {
      throw new BackupError('The backup manifest has an invalid migration entry.');
    }
    if (seen.has(name)) {
      throw new BackupError(`The backup manifest lists migration "${name}" twice.`);
    }
    seen.add(name);
    migrations.push({ name, sha256: sha256.toLowerCase() });
  }
  return migrations;
}

function parseFileList(value: unknown): BackupFile[] {
  if (!Array.isArray(value)) {
    throw new BackupError('The backup manifest has no file list.');
  }
  const seen = new Set<string>();
  const files: BackupFile[] = [];
  for (const item of value) {
    if (!isRecord(item)) {
      throw new BackupError('The backup manifest has an invalid file entry.');
    }
    const relativePath = item.path;
    const size = item.size;
    const sha256 = item.sha256;
    if (typeof relativePath !== 'string' || !isValidBackupPath(relativePath)) {
      throw new BackupError(
        `The backup manifest has an unsafe file path: "${String(relativePath)}"; paths must stay inside db/ or files/.`,
      );
    }
    if (
      typeof size !== 'number' ||
      !Number.isInteger(size) ||
      size < 0 ||
      typeof sha256 !== 'string' ||
      !/^[0-9a-fA-F]{64}$/.test(sha256)
    ) {
      throw new BackupError('The backup manifest has an invalid file entry.');
    }
    if (seen.has(relativePath)) {
      throw new BackupError(`The backup manifest lists file "${relativePath}" twice.`);
    }
    seen.add(relativePath);
    files.push({ path: relativePath, size, sha256: sha256.toLowerCase() });
  }
  return files;
}

export function parseBackupManifest(rawText: string): BackupManifest {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new BackupError('The backup manifest is not valid JSON.');
  }
  if (!isRecord(parsed)) {
    throw new BackupError('The backup manifest is not an object.');
  }
  if (parsed.formatVersion !== BACKUP_FORMAT_VERSION) {
    throw new BackupError(
      `This backup uses format version ${String(parsed.formatVersion)}, which this version of Sanad does not support.`,
    );
  }
  if (typeof parsed.appVersion !== 'string' || parsed.appVersion.trim().length === 0) {
    throw new BackupError('The backup manifest has no app version.');
  }
  if (
    typeof parsed.createdAt !== 'string' ||
    !Number.isFinite(Date.parse(parsed.createdAt))
  ) {
    throw new BackupError('The backup manifest has an invalid date.');
  }
  if (parsed.database !== 'pglite' && parsed.database !== 'postgres') {
    throw new BackupError('The backup manifest has an invalid database type.');
  }
  return {
    formatVersion: parsed.formatVersion,
    appVersion: parsed.appVersion,
    createdAt: parsed.createdAt,
    database: parsed.database,
    migrations: parseMigrationList(parsed.migrations),
    files: parseFileList(parsed.files),
  };
}

export function validateManifestMigrations(
  manifest: BackupManifest,
  known: readonly MigrationRecord[],
): void {
  const knownByName = new Map(known.map((item) => [item.name, item.sha256]));
  const sorted = [...manifest.migrations].sort((left, right) =>
    left.name < right.name ? -1 : left.name > right.name ? 1 : 0,
  );
  const unknown = sorted.filter((item) => !knownByName.has(item.name));
  if (unknown.length > 0) {
    const newest = unknown[unknown.length - 1]?.name ?? 'unknown';
    throw new BackupError(
      `Backup contains migration "${newest}" that this version of Sanad does not know. Update Sanad before restoring this backup.`,
    );
  }
  for (const item of sorted) {
    const expected = knownByName.get(item.name);
    if (expected !== item.sha256) {
      throw new BackupError(
        `Backup has a different version of migration "${item.name}". The backup or Sanad's migration files have changed.`,
      );
    }
  }
}

export function serializeBackupManifest(manifest: BackupManifest): string {
  return `${JSON.stringify(manifest, null, 2)}\n`;
}
