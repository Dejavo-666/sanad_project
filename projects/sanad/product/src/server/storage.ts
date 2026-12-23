import 'server-only';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getEnv } from '@/lib/env';
import { AppError } from '@/lib/errors';

export interface Storage {
  put(key: string, data: Buffer, mime: string): Promise<void>;
  get(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  getRange?(key: string, start: number, end: number): Promise<Buffer>;
  /** The size in bytes, without reading the file. */
  size?(key: string): Promise<number>;
}

const CONTROL_CHAR_REGEX = /[\x00-\x1f\x7f]/;

function assertSafeStorageKeySegments(key: string): string[] {
  if (typeof key !== 'string' || key.length === 0) {
    throw new AppError('bad_request', 400, { reason: 'invalid_storage_key' });
  }
  if (
    key.startsWith('/') ||
    key.endsWith('/') ||
    key.includes('\\') ||
    key.includes(':') ||
    CONTROL_CHAR_REGEX.test(key)
  ) {
    throw new AppError('bad_request', 400, { reason: 'invalid_storage_key' });
  }

  const segments = key.split('/');
  if (segments.length === 0) {
    throw new AppError('bad_request', 400, { reason: 'invalid_storage_key' });
  }

  for (const segment of segments) {
    if (
      segment.length === 0 ||
      segment === '.' ||
      segment === '..' ||
      segment.includes('..')
    ) {
      throw new AppError('bad_request', 400, { reason: 'invalid_storage_key' });
    }
  }

  return segments;
}

function sanitizeKeySegment(value: string, fallback: string): string {
  const cleaned = value
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\.{2,}/g, '_')
    .replace(/^\.+/, '')
    .slice(0, 120);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function buildUploadStorageKey(
  userId: string,
  uploadId: string,
  name: string,
): string {
  const safeUser = sanitizeKeySegment(userId, 'user');
  const safeUpload = sanitizeKeySegment(uploadId, 'upload');
  const safeName = sanitizeKeySegment(name, 'file');
  const key = `${safeUser}/${safeUpload}/${safeName}`;
  assertSafeStorageKeySegments(key);
  return key;
}

function isEnoent(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as NodeJS.ErrnoException).code === 'ENOENT'
  );
}

export class LocalStorage implements Storage {
  readonly rootDir: string;

  constructor(rootDir: string) {
    this.rootDir = path.resolve(rootDir);
  }

  resolvePath(key: string): string {
    const segments = assertSafeStorageKeySegments(key);
    const resolved = path.resolve(this.rootDir, ...segments);
    const relative = path.relative(this.rootDir, resolved);

    if (
      relative.length === 0 ||
      relative === '.' ||
      relative === '..' ||
      relative.startsWith(`..${path.sep}`) ||
      relative.startsWith('../') ||
      path.isAbsolute(relative)
    ) {
      throw new AppError('bad_request', 400, { reason: 'invalid_storage_key' });
    }

    return resolved;
  }

  async put(key: string, data: Buffer, _mime: string): Promise<void> {
    void _mime;
    const targetPath = this.resolvePath(key);
    const parentDir = path.dirname(targetPath);
    await fs.mkdir(parentDir, { recursive: true });

    const tempPath = path.join(
      parentDir,
      `.${path.basename(targetPath)}.${crypto.randomUUID()}.tmp`,
    );

    try {
      await fs.writeFile(tempPath, data);
      await fs.rename(tempPath, targetPath);
    } catch (error) {
      await fs.rm(tempPath, { force: true }).catch(() => {});
      throw error;
    }
  }

  async get(key: string): Promise<Buffer> {
    const targetPath = this.resolvePath(key);
    try {
      return await fs.readFile(targetPath);
    } catch (error) {
      if (isEnoent(error)) {
        throw new AppError('not_found', 404);
      }
      throw error;
    }
  }

  async getRange(key: string, start: number, end: number): Promise<Buffer> {
    if (
      !Number.isInteger(start) ||
      !Number.isInteger(end) ||
      start < 0 ||
      end < start
    ) {
      throw new AppError('bad_request', 400, { reason: 'invalid_byte_range' });
    }

    const targetPath = this.resolvePath(key);
    const length = end - start + 1;
    let handle: fs.FileHandle | null = null;
    try {
      handle = await fs.open(targetPath, 'r');
      const buffer = Buffer.allocUnsafe(length);
      let totalRead = 0;
      while (totalRead < length) {
        const { bytesRead } = await handle.read(
          buffer,
          totalRead,
          length - totalRead,
          start + totalRead,
        );
        if (bytesRead === 0) {
          break;
        }
        totalRead += bytesRead;
      }
      return totalRead === length ? buffer : buffer.subarray(0, totalRead);
    } catch (error) {
      if (isEnoent(error)) {
        throw new AppError('not_found', 404);
      }
      throw error;
    } finally {
      if (handle) {
        await handle.close().catch(() => {});
      }
    }
  }

  async size(key: string): Promise<number> {
    try {
      return (await fs.stat(this.resolvePath(key))).size;
    } catch (error) {
      if (isEnoent(error)) throw new AppError('not_found', 404);
      throw error;
    }
  }

  async delete(key: string): Promise<void> {
    const targetPath = this.resolvePath(key);
    await fs.rm(targetPath, { force: true });

    let dir = path.dirname(targetPath);
    while (dir !== this.rootDir && dir.startsWith(`${this.rootDir}${path.sep}`)) {
      try {
        await fs.rmdir(dir);
        dir = path.dirname(dir);
      } catch {
        break;
      }
    }
  }

  async exists(key: string): Promise<boolean> {
    const targetPath = this.resolvePath(key);
    try {
      await fs.access(targetPath);
      return true;
    } catch {
      return false;
    }
  }
}

type CachedStorageEntry = {
  rootDir: string;
  storage: Storage;
};

const GLOBAL_STORAGE_KEY = '__sanadStorageInstance__' as const;
const GLOBAL_STORAGE_OVERRIDE_KEY = '__sanadStorageOverride__' as const;

type GlobalWithStorage = typeof globalThis & {
  [GLOBAL_STORAGE_KEY]?: CachedStorageEntry;
  [GLOBAL_STORAGE_OVERRIDE_KEY]?: Storage;
};

export function createLocalStorage(rootDir: string): LocalStorage {
  return new LocalStorage(rootDir);
}

export function getStorage(): Storage {
  const store = globalThis as GlobalWithStorage;
  if (store[GLOBAL_STORAGE_OVERRIDE_KEY]) {
    return store[GLOBAL_STORAGE_OVERRIDE_KEY];
  }

  const filesDir = path.resolve(getEnv().DATA_DIR, 'files');
  if (store[GLOBAL_STORAGE_KEY]?.rootDir !== filesDir) {
    store[GLOBAL_STORAGE_KEY] = {
      rootDir: filesDir,
      storage: new LocalStorage(filesDir),
    };
  }

  return store[GLOBAL_STORAGE_KEY].storage;
}

export function setStorageForTests(storage: Storage | null): void {
  const store = globalThis as GlobalWithStorage;
  if (storage === null) {
    delete store[GLOBAL_STORAGE_OVERRIDE_KEY];
  } else {
    store[GLOBAL_STORAGE_OVERRIDE_KEY] = storage;
  }
}

export function resetStorageForTests(): void {
  const store = globalThis as GlobalWithStorage;
  delete store[GLOBAL_STORAGE_KEY];
  delete store[GLOBAL_STORAGE_OVERRIDE_KEY];
}
