import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildUploadStorageKey, LocalStorage } from '@/server/storage';

describe('LocalStorage', () => {
  let rootDir: string;
  let storage: LocalStorage;

  beforeEach(async () => {
    rootDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-storage-'));
    storage = new LocalStorage(rootDir);
  });

  afterEach(async () => {
    await fs.rm(rootDir, { recursive: true, force: true });
  });

  it('writes atomically, reads full and ranged bytes, checks existence, and deletes cleanly', async () => {
    const key = buildUploadStorageKey('user-1', 'upload-1', 'sample.bin');
    const payload = Buffer.from('0123456789abcdef', 'utf8');

    expect(await storage.exists(key)).toBe(false);
    await storage.put(key, payload, 'application/octet-stream');

    expect(await storage.exists(key)).toBe(true);
    expect((await storage.get(key)).equals(payload)).toBe(true);

    // No leftover temp files in parent directory
    const storedDir = path.dirname(storage.resolvePath(key));
    const entries = await fs.readdir(storedDir);
    expect(entries).toEqual(['sample.bin']);

    // Range read
    const slice = await storage.getRange(key, 4, 9);
    expect(slice.toString('utf8')).toBe('456789');

    // Delete removes file and succeeds idempotently
    await storage.delete(key);
    expect(await storage.exists(key)).toBe(false);
    await expect(storage.delete(key)).resolves.toBeUndefined();
    await expect(storage.get(key)).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });
  });

  it('rejects path traversal and unsafe keys so nothing can escape root', async () => {
    const hostileKeys = [
      '../outside.txt',
      'user/../../outside.txt',
      '..',
      '.',
      '',
      '/etc/passwd',
      'user/upload/file.jpg/',
      'user\\upload\\file.jpg',
      'C:/Windows/System32/drivers/etc/hosts',
      'user/upload/bad\x00name.jpg',
      'user/..hidden/file.jpg',
    ];

    for (const key of hostileKeys) {
      await expect(
        storage.put(key, Buffer.from('x'), 'text/plain'),
        `put should reject "${key}"`,
      ).rejects.toMatchObject({ code: 'bad_request', status: 400 });

      await expect(
        storage.get(key),
        `get should reject "${key}"`,
      ).rejects.toMatchObject({ code: 'bad_request', status: 400 });

      await expect(
        storage.delete(key),
        `delete should reject "${key}"`,
      ).rejects.toMatchObject({ code: 'bad_request', status: 400 });

      await expect(
        storage.exists(key),
        `exists should reject "${key}"`,
      ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    }
  });

  it('sanitizes buildUploadStorageKey segments', () => {
    const key = buildUploadStorageKey('../user', 'up/load', '../../evil.jpg');
    expect(key.includes('..')).toBe(false);
    expect(key.split('/').length).toBe(3);
    expect(storage.resolvePath(key).startsWith(path.resolve(rootDir))).toBe(
      true,
    );
  });
});
