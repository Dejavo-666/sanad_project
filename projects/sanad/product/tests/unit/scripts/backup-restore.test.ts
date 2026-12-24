import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import { closeDb, getDb } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  backupFolderStamp,
  parseBackupManifest,
  type BackupManifest,
} from '../../../scripts/lib/backup-format';
import {
  assertEnoughDiskSpace,
  isPathInside,
  runBackup,
} from '../../../scripts/lib/backup';
import { RestoreCancelledError, runRestore } from '../../../scripts/lib/restore';
import { acquireDbLock } from '@/db/lock';
import { collectFiles, sha256File } from '../../../scripts/lib/fs-utils';
import { listKnownMigrations } from '../../../scripts/lib/migrations';

const PRODUCT_ROOT = process.cwd();
const OLD_ENV = {
  DATA_DIR: process.env.DATA_DIR,
  DATABASE_URL: process.env.DATABASE_URL,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
};

function makeBase(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-backup test '));
}

function setDataDir(dataDir: string): void {
  process.env.DATA_DIR = dataDir;
  delete process.env.DATABASE_URL;
  resetEnvForTests();
}

function restoreEnv(): void {
  for (const [key, value] of Object.entries(OLD_ENV)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
  resetEnvForTests();
}

async function seedRealData(dataDir: string): Promise<void> {
  setDataDir(dataDir);
  const db = await getDb();
  await db.insert(schema.user).values({
    id: 'user-1',
    name: 'Real Cycle User',
    email: 'backup-cycle-user@example.com',
  });
  await db.insert(schema.userProfiles).values({
    userId: 'user-1',
    locale: 'en',
    units: 'metric',
    experience: 'beginner',
  });
  await db.insert(schema.projects).values({
    id: 'project-1',
    userId: 'user-1',
    categorySlug: 'appliances',
    title: 'Washing machine will not drain',
    goal: 'My washing machine is full of water and does not empty.',
    kind: 'repair',
    status: 'active',
  });
  await db.insert(schema.uploads).values({
    id: 'upload-1',
    userId: 'user-1',
    kind: 'image',
    mime: 'image/jpeg',
    size: 13,
    storageKey: 'user-1/photo.jpg',
    originalName: 'photo.jpg',
    sha256: 'a'.repeat(64),
  });
  await db.insert(schema.documents).values({
    id: 'doc-1',
    ownerId: 'user-1',
    title: 'Appliance manual',
    sourceType: 'user',
    storageKey: 'user-1/manual.pdf',
    mime: 'application/pdf',
    contentSha256: 'b'.repeat(64),
    pages: 1,
    status: 'ready',
  });
  await db.insert(schema.projectDocuments).values({
    id: 'pd-1',
    projectId: 'project-1',
    documentId: 'doc-1',
  });
  await closeDb();
  const filesDir = path.join(dataDir, 'files', 'user-1');
  fs.mkdirSync(filesDir, { recursive: true });
  fs.writeFileSync(path.join(filesDir, 'photo.jpg'), 'jpeg-bytes-13');
  fs.writeFileSync(path.join(filesDir, 'manual.pdf'), '%PDF-manual-bytes');
  fs.mkdirSync(path.join(dataDir, 'logs'), { recursive: true });
  fs.writeFileSync(path.join(dataDir, 'logs', 'private.log'), 'log line');
  fs.writeFileSync(path.join(dataDir, 'not-in-backup.txt'), 'outside');
}

function copyBackup(source: string, target: string): string {
  fs.cpSync(source, target, { recursive: true });
  return target;
}

function editManifest(
  backupDir: string,
  edit: (manifest: BackupManifest & Record<string, unknown>) => void,
): void {
  const manifestPath = path.join(backupDir, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as BackupManifest &
    Record<string, unknown>;
  edit(manifest);
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
}

async function makeSimpleBackup(
  base: string,
): Promise<{ dataDir: string; backupDir: string; manifest: BackupManifest }> {
  const dataDir = path.join(base, 'data');
  fs.mkdirSync(path.join(dataDir, 'files'), { recursive: true });
  fs.writeFileSync(path.join(dataDir, 'files', 'keep.txt'), 'keep this file');
  fs.writeFileSync(path.join(dataDir, 'files', 'second.txt'), 'second file');
  fs.writeFileSync(path.join(dataDir, 'files', 'present-marker.txt'), 'present');
  const backupDir = path.join(base, 'backup');
  const result = await runBackup({
    cwd: PRODUCT_ROOT,
    dataDir,
    targetDir: backupDir,
    now: new Date('2026-12-23T12:34:00.000Z'),
  });
  return { dataDir, backupDir, manifest: result.manifest };
}

describe('backup and restore', () => {
  const bases: string[] = [];

  afterEach(async () => {
    await closeDb();
    for (const base of bases.splice(0)) {
      fs.rmSync(base, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
    }
    restoreEnv();
  });

  it('backs up and restores a user, project, photo, document and database', async () => {
    const base = makeBase();
    bases.push(base);
    const dataDir = path.join(base, 'data');
    const backupDir = path.join(base, 'backup');
    await seedRealData(dataDir);

    const backup = await runBackup({
      cwd: PRODUCT_ROOT,
      dataDir,
      targetDir: backupDir,
      now: new Date('2026-12-23T12:34:00.000Z'),
    });
    expect(backup.backupDir).toBe(backupDir);
    expect(fs.existsSync(`${backupDir}.partial`)).toBe(false);
    const manifest = parseBackupManifest(
      fs.readFileSync(path.join(backupDir, 'manifest.json'), 'utf8'),
    );
    expect(manifest.formatVersion).toBe(1);
    expect(manifest.appVersion).toBe('0.1.0');
    expect(manifest.database).toBe('pglite');
    expect(manifest.createdAt).toBe('2026-12-23T12:34:00.000Z');
    const known = listKnownMigrations(path.join(PRODUCT_ROOT, 'db', 'migrations'));
    expect(manifest.migrations).toEqual(known);
    expect(manifest.files.some((f) => f.path === 'files/user-1/photo.jpg')).toBe(true);
    expect(manifest.files.some((f) => f.path === 'files/user-1/manual.pdf')).toBe(true);
    expect(manifest.files.some((f) => f.path.startsWith('db/'))).toBe(true);
    expect(manifest.files.some((f) => f.path.includes('logs'))).toBe(false);
    expect(manifest.files.some((f) => f.path.includes('db.lock'))).toBe(false);
    expect(manifest.files.some((f) => f.path.includes('.env'))).toBe(false);
    expect(manifest.files.some((f) => f.path.includes('not-in-backup'))).toBe(false);

    setDataDir(dataDir);
    let db = await getDb();
    await db
      .update(schema.projects)
      .set({ title: 'Changed after backup' })
      .where(eq(schema.projects.id, 'project-1'));
    await db.delete(schema.projectDocuments);
    await closeDb();
    fs.writeFileSync(path.join(dataDir, 'files', 'present-marker.txt'), 'changed');
    fs.writeFileSync(path.join(dataDir, 'logs', 'changed.log'), 'changed log');
    fs.rmSync(path.join(dataDir, 'files', 'user-1', 'photo.jpg'));

    process.env.BETTER_AUTH_SECRET = 'new-secret-after-restore-0123456789abcdef';
    resetEnvForTests();
    const result = await runRestore({
      cwd: PRODUCT_ROOT,
      dataDir,
      backupDir,
      yes: true,
      now: new Date('2026-12-23T13:00:00.000Z'),
    });
    expect(result.restored).toBe(true);
    expect(result.oldDataDir).not.toBeNull();
    expect(result.oldDataDir?.startsWith(`${dataDir}.before-restore-`)).toBe(true);
    expect(fs.existsSync(result.oldDataDir as string)).toBe(true);
    expect(
      fs.existsSync(path.join(result.oldDataDir as string, 'logs', 'changed.log')),
    ).toBe(true);
    expect(fs.existsSync(path.join(dataDir, 'logs'))).toBe(false);
    expect(
      fs.readFileSync(
        path.join(result.oldDataDir as string, 'files', 'present-marker.txt'),
        'utf8',
      ),
    ).toBe('changed');
    expect(fs.existsSync(path.join(dataDir, 'files', 'present-marker.txt'))).toBe(false);

    for (const file of manifest.files) {
      const active = path.join(dataDir, ...file.path.split('/'));
      expect(fs.statSync(active).size).toBe(file.size);
      expect(await sha256File(active)).toBe(file.sha256);
    }

    setDataDir(dataDir);
    db = await getDb();
    const projects = await db.select().from(schema.projects);
    expect(projects.map((p) => p.title)).toEqual(['Washing machine will not drain']);
    const users = await db.select().from(schema.user);
    expect(users.map((u) => u.email)).toEqual(['backup-cycle-user@example.com']);
    const uploads = await db.select().from(schema.uploads);
    expect(uploads.map((u) => u.id)).toEqual(['upload-1']);
    const docs = await db.select().from(schema.documents);
    expect(docs.map((d) => d.id)).toEqual(['doc-1']);
    const links = await db.select().from(schema.projectDocuments);
    expect(links.map((l) => l.id)).toEqual(['pd-1']);
    await closeDb();
  });

  it('takes the files of the database as they are after it was closed, and refuses an empty data folder', async () => {
    const base = makeBase();
    bases.push(base);
    const dataDir = path.join(base, 'data');
    await seedRealData(dataDir);
    const backupDir = path.join(base, 'backup');
    const result = await runBackup({
      cwd: PRODUCT_ROOT,
      dataDir,
      targetDir: backupDir,
      requireDatabase: true,
    });
    for (const file of result.manifest.files) {
      const source = path.join(dataDir, ...file.path.split('/'));
      expect(await sha256File(source), file.path).toBe(file.sha256);
    }
    if (process.platform !== 'win32') {
      expect(fs.statSync(backupDir).mode & 0o077).toBe(0);
    }

    const emptyDir = path.join(base, 'never-started');
    fs.mkdirSync(path.join(emptyDir, 'files'), { recursive: true });
    const emptyTarget = path.join(base, 'empty-backup');
    await expect(
      runBackup({
        cwd: PRODUCT_ROOT,
        dataDir: emptyDir,
        targetDir: emptyTarget,
        requireDatabase: true,
      }),
    ).rejects.toThrow(/No Sanad database was found/);
    expect(fs.existsSync(emptyTarget)).toBe(false);
  });

  it('stops when a file changes while it is being copied', async () => {
    const base = makeBase();
    bases.push(base);
    const dataDir = path.join(base, 'data');
    fs.mkdirSync(path.join(dataDir, 'files'), { recursive: true });
    fs.writeFileSync(path.join(dataDir, 'files', 'a.txt'), 'first');
    const backupDir = path.join(base, 'backup');
    await expect(
      runBackup({
        cwd: PRODUCT_ROOT,
        dataDir,
        targetDir: backupDir,
        hooks: {
          onStep: (step) => {
            if (step === 'copy:files/a.txt') {
              fs.writeFileSync(path.join(dataDir, 'files', 'b.txt'), 'new');
            }
          },
        },
      }),
    ).rejects.toThrow(/data changed while/i);
    expect(fs.existsSync(backupDir)).toBe(false);
    expect(fs.existsSync(`${backupDir}.partial`)).toBe(false);
  });

  it('refuses a backup that would open as an empty Sanad', async () => {
    const base = makeBase();
    bases.push(base);
    const { dataDir, backupDir } = await makeSimpleBackup(base);
    const refuse = async (
      dir: string,
      databaseUrl: string | null,
      pattern: RegExp,
    ): Promise<void> => {
      await expect(
        runRestore({ cwd: PRODUCT_ROOT, dataDir, backupDir: dir, databaseUrl, yes: true }),
      ).rejects.toThrow(pattern);
      expect(
        fs.readFileSync(path.join(dataDir, 'files', 'present-marker.txt'), 'utf8'),
      ).toBe('present');
    };
    await refuse(backupDir, null, /has no database in it/);
    await refuse(backupDir, 'postgres://example.invalid/sanad', /Remove DATABASE_URL/);
    const postgres = copyBackup(backupDir, path.join(base, 'postgres'));
    editManifest(postgres, (manifest) => {
      manifest.database = 'postgres';
    });
    await refuse(postgres, null, /made with a PostgreSQL database/);
  });

  it('restores onto a computer that has no data yet and keeps no lock behind', async () => {
    const base = makeBase();
    bases.push(base);
    const { dataDir, backupDir } = await makeSimpleBackup(base);
    const first = await runRestore({ cwd: PRODUCT_ROOT, dataDir, backupDir, yes: true });
    expect(first.oldDataDir).not.toBeNull();
    expect(fs.existsSync(path.join(first.oldDataDir as string, 'db.lock'))).toBe(false);
    expect(fs.existsSync(path.join(dataDir, 'db.lock'))).toBe(false);

    const freshDir = path.join(base, 'new computer', 'data');
    const fresh = await runRestore({
      cwd: PRODUCT_ROOT,
      dataDir: freshDir,
      backupDir,
      yes: true,
    });
    expect(fresh.oldDataDir).toBeNull();
    expect(fs.readdirSync(path.dirname(freshDir))).toEqual(['data']);
    expect(fs.readFileSync(path.join(freshDir, 'files', 'keep.txt'), 'utf8')).toBe(
      'keep this file',
    );
  });

  it('knows a folder inside the data folder from one that only starts with two dots', () => {
    expect(isPathInside('/data/sanad', '/data/sanad/backup')).toBe(true);
    expect(isPathInside('/data/sanad', '/data/sanad/..backup')).toBe(true);
    expect(isPathInside('/data/sanad', '/data/sanad-backup')).toBe(false);
    expect(isPathInside('/data/sanad', '/data')).toBe(false);
  });

  it('refuses every damaged backup before touching the present data', async () => {
    const base = makeBase();
    bases.push(base);
    const { dataDir, backupDir } = await makeSimpleBackup(base);
    const keep = () =>
      fs.readFileSync(path.join(dataDir, 'files', 'present-marker.txt'), 'utf8');
    const expectRefused = async (dir: string, pattern: RegExp): Promise<void> => {
      await expect(
        runRestore({ cwd: PRODUCT_ROOT, dataDir, backupDir: dir, yes: true }),
      ).rejects.toThrow(pattern);
      expect(keep()).toBe('present');
      expect(fs.existsSync(`${dataDir}.restoring`)).toBe(false);
    };

    const damaged = copyBackup(backupDir, path.join(base, 'damaged'));
    fs.appendFileSync(path.join(damaged, 'files', 'keep.txt'), ' extra');
    await expectRefused(damaged, /wrong size|checksum/);

    const missing = copyBackup(backupDir, path.join(base, 'missing'));
    fs.rmSync(path.join(missing, 'files', 'second.txt'));
    await expectRefused(missing, /missing a file/i);

    const extra = copyBackup(backupDir, path.join(base, 'extra'));
    fs.writeFileSync(path.join(extra, 'files', 'extra.txt'), 'extra');
    await expectRefused(extra, /extra file/i);

    const badManifest = copyBackup(backupDir, path.join(base, 'bad-manifest'));
    fs.writeFileSync(path.join(badManifest, 'manifest.json'), '{ not json', 'utf8');
    await expectRefused(badManifest, /manifest.*JSON/i);

    const traversal = copyBackup(backupDir, path.join(base, 'traversal'));
    editManifest(traversal, (manifest) => {
      manifest.files[0] = { ...manifest.files[0]!, path: '../outside.txt' };
    });
    await expectRefused(traversal, /unsafe file path/i);
    expect(fs.existsSync(path.join(dataDir, '..', 'outside.txt'))).toBe(false);

    const newer = copyBackup(backupDir, path.join(base, 'newer'));
    editManifest(newer, (manifest) => {
      manifest.migrations.push({
        name: '9999_future.sql',
        sha256: 'c'.repeat(64),
      });
    });
    await expectRefused(newer, /9999_future\.sql/);
    await expect(
      runRestore({ cwd: PRODUCT_ROOT, dataDir, backupDir: newer, yes: true }),
    ).rejects.toThrow(/does not know/i);

    const changedHash = copyBackup(backupDir, path.join(base, 'hash'));
    editManifest(changedHash, (manifest) => {
      manifest.files[0] = { ...manifest.files[0]!, sha256: '0'.repeat(64) };
    });
    await expectRefused(changedHash, /wrong size|checksum/);
  });

  it('refuses backup, restore and modify while Sanad holds the lock', async () => {
    const base = makeBase();
    bases.push(base);
    const { dataDir, backupDir } = await makeSimpleBackup(base);
    const lock = acquireDbLock(dataDir);
    try {
      const target = path.join(base, 'another-backup');
      await expect(
        runBackup({ cwd: PRODUCT_ROOT, dataDir, targetDir: target }),
      ).rejects.toThrow(/Close Sanad first/i);
      expect(fs.existsSync(target)).toBe(false);
      await expect(
        runRestore({ cwd: PRODUCT_ROOT, dataDir, backupDir, yes: true }),
      ).rejects.toThrow(/Close Sanad first/i);
      expect(
        fs.readFileSync(path.join(dataDir, 'files', 'present-marker.txt'), 'utf8'),
      ).toBe('present');
    } finally {
      lock.release();
    }
  });

  it('cleans up and keeps the old data when a restore step fails halfway', async () => {
    const base = makeBase();
    bases.push(base);
    const { dataDir, backupDir } = await makeSimpleBackup(base);
    let copies = 0;
    await expect(
      runRestore({
        cwd: PRODUCT_ROOT,
        dataDir,
        backupDir,
        yes: true,
        hooks: {
          onStep: (step) => {
            if (step.startsWith('copy:')) {
              copies += 1;
              if (copies === 2) throw new Error('simulated disk full');
            }
          },
        },
      }),
    ).rejects.toThrow(/simulated disk full/);
    expect(
      fs.readFileSync(path.join(dataDir, 'files', 'present-marker.txt'), 'utf8'),
    ).toBe('present');
    expect(fs.existsSync(`${dataDir}.restoring`)).toBe(false);

    await expect(
      runRestore({
        cwd: PRODUCT_ROOT,
        dataDir,
        backupDir,
        yes: true,
        hooks: {
          onStep: (step) => {
            if (step === 'after-old-moved') throw new Error('simulated swap failure');
          },
        },
      }),
    ).rejects.toThrow(/simulated swap failure/);
    expect(
      fs.readFileSync(path.join(dataDir, 'files', 'present-marker.txt'), 'utf8'),
    ).toBe('present');
    expect(fs.existsSync(`${dataDir}.restoring`)).toBe(false);
    const beforeDirs = fs
      .readdirSync(base)
      .filter((name) => name.startsWith(path.basename(dataDir) + '.before-restore-'));
    expect(beforeDirs).toHaveLength(0);
  });

  it('cancels without changing data unless confirmed, and refuses unsafe targets', async () => {
    const base = makeBase();
    bases.push(base);
    const { dataDir, backupDir } = await makeSimpleBackup(base);
    await expect(
      runRestore({
        cwd: PRODUCT_ROOT,
        dataDir,
        backupDir,
        yes: false,
        confirm: () => false,
      }),
    ).rejects.toBeInstanceOf(RestoreCancelledError);
    expect(
      fs.readFileSync(path.join(dataDir, 'files', 'present-marker.txt'), 'utf8'),
    ).toBe('present');
    expect(fs.existsSync(`${dataDir}.restoring`)).toBe(false);

    await expect(
      runBackup({
        cwd: PRODUCT_ROOT,
        dataDir,
        targetDir: path.join(dataDir, 'inside-backup'),
      }),
    ).rejects.toThrow(/inside the data folder/i);

    expect(backupFolderStamp(new Date(2026, 11, 23, 14, 5))).toBe('2026-12-23-1405');
    expect(() => assertEnoughDiskSpace(100, 50)).toThrow(/disk space/i);
    expect(() => assertEnoughDiskSpace(100, 20 * 1024 * 1024)).not.toThrow();
    const manifest = JSON.parse(
      fs.readFileSync(path.join(backupDir, 'manifest.json'), 'utf8'),
    ) as BackupManifest;
    expect(collectFiles(path.join(dataDir, 'files'), { rejectLinks: true })).toHaveLength(3);
    expect(manifest.files.every((file) => /^[0-9a-f]{64}$/.test(file.sha256))).toBe(true);
  });
});
