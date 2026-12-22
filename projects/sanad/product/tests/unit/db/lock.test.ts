import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { closeDb, getDb } from '@/db/client';
import { acquireDbLock } from '@/db/lock';
import { plans } from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';

function waitForExit(child: ChildProcess): Promise<void> {
  if (child.exitCode !== null || child.signalCode !== null) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    child.once('exit', () => resolve());
  });
}

describe('PGlite lockfile and client lifecycle', () => {
  const originalDataDir = process.env.DATA_DIR;
  const originalDatabaseUrl = process.env.DATABASE_URL;

  afterEach(async () => {
    await closeDb();
    if (originalDataDir === undefined) {
      delete process.env.DATA_DIR;
    } else {
      process.env.DATA_DIR = originalDataDir;
    }
    if (originalDatabaseUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = originalDatabaseUrl;
    }
    resetEnvForTests();
  });

  it('refuses to open when a live second process holds the lock and takes over a stale lock', async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad lock test '));
    const lockPath = path.join(tempDir, 'db.lock');
    const sleeper = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], {
      stdio: 'ignore',
    });

    try {
      expect(sleeper.pid).toBeTypeOf('number');
      fs.writeFileSync(lockPath, `${sleeper.pid}\n`, 'utf8');

      expect(() => acquireDbLock(tempDir)).toThrow(
        /Sanad or one of its tools is already running/i,
      );

      sleeper.kill();
      await waitForExit(sleeper);

      // Now the recorded PID is gone, so acquireDbLock must take over the stale lock.
      const lock = acquireDbLock(tempDir);
      try {
        expect(lock.lockPath).toBe(lockPath);
        expect(fs.readFileSync(lockPath, 'utf8').trim()).toBe(
          String(process.pid),
        );
      } finally {
        lock.release();
      }

      expect(fs.existsSync(lockPath)).toBe(false);
    } finally {
      if (sleeper.exitCode === null && sleeper.signalCode === null) {
        sleeper.kill();
        await waitForExit(sleeper);
      }
      fs.rmSync(tempDir, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 50,
      });
    }
  });

  it('opens PGlite in a DATA_DIR containing spaces and retries cleanly after a failed open', async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad db dir '));
    const lockPath = path.join(tempDir, 'db.lock');

    try {
      delete process.env.DATABASE_URL;
      process.env.DATA_DIR = tempDir;
      resetEnvForTests();

      // Simulate an active lock held by a live process so the first getDb() fails.
      fs.writeFileSync(lockPath, `${process.pid}\n`, 'utf8');
      await expect(getDb()).rejects.toThrow(/already running/i);

      // Clear the lock and verify getDb() clears its failed promise and retries cleanly.
      fs.rmSync(lockPath, { force: true });

      const db = await getDb();
      expect(fs.existsSync(path.join(tempDir, 'db'))).toBe(true);
      expect(fs.existsSync(lockPath)).toBe(true);

      const seededPlans = await db.select().from(plans);
      expect(seededPlans.length).toBe(5);

      await closeDb();
      expect(fs.existsSync(lockPath)).toBe(false);
    } finally {
      await closeDb();
      fs.rmSync(tempDir, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 50,
      });
    }
  });
});
