import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { runBackup } from '../../../../scripts/lib/backup';
import { parseBackupManifest, type BackupManifest } from '../../../../scripts/lib/backup-format';
import { listKnownMigrations } from '../../../../scripts/lib/migrations';
import { runRestore } from '../../../../scripts/lib/restore';

const PRODUCT_ROOT = process.cwd();

function makeBase(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-senior-backup-'));
}

function copyBackup(source: string, target: string): string {
  fs.cpSync(source, target, { recursive: true });
  return target;
}

async function makeSimpleBackup(base: string): Promise<{
  dataDir: string;
  backupDir: string;
}> {
  const dataDir = path.join(base, 'data');
  fs.mkdirSync(path.join(dataDir, 'files'), { recursive: true });
  fs.writeFileSync(path.join(dataDir, 'files', 'keep.txt'), 'keep this file');
  fs.writeFileSync(path.join(dataDir, 'files', 'second.txt'), 'second file');
  fs.writeFileSync(
    path.join(dataDir, 'files', 'present-marker.txt'),
    'present',
  );
  const backupDir = path.join(base, 'backup');
  await runBackup({
    cwd: PRODUCT_ROOT,
    dataDir,
    targetDir: backupDir,
    now: new Date('2026-12-23T12:34:00.000Z'),
  });
  return { dataDir, backupDir };
}

describe('backup and restore hardening edge cases', () => {
  const bases: string[] = [];

  afterEach(() => {
    for (const base of bases.splice(0)) {
      fs.rmSync(base, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
    }
  });

  it('refuses a changed file that kept the same size, leaving present data unchanged', async () => {
    const base = makeBase();
    bases.push(base);
    const { dataDir, backupDir } = await makeSimpleBackup(base);
    const damaged = copyBackup(backupDir, path.join(base, 'same-size'));
    fs.writeFileSync(path.join(damaged, 'files', 'keep.txt'), 'KEEP THIS FILE');
    expect(fs.statSync(path.join(damaged, 'files', 'keep.txt')).size).toBe(
      fs.statSync(path.join(backupDir, 'files', 'keep.txt')).size,
    );
    await expect(
      runRestore({ cwd: PRODUCT_ROOT, dataDir, backupDir: damaged, yes: true }),
    ).rejects.toThrow(/checksum/);
    expect(
      fs.readFileSync(path.join(dataDir, 'files', 'present-marker.txt'), 'utf8'),
    ).toBe('present');
    expect(fs.existsSync(`${dataDir}.restoring`)).toBe(false);
  });

  it('refuses an unexpected extra folder in a backup directory', async () => {
    const base = makeBase();
    bases.push(base);
    const { dataDir, backupDir } = await makeSimpleBackup(base);
    const extra = copyBackup(backupDir, path.join(base, 'extra-folder'));
    fs.mkdirSync(path.join(extra, 'outside'));
    await expect(
      runRestore({ cwd: PRODUCT_ROOT, dataDir, backupDir: extra, yes: true }),
    ).rejects.toThrow(/unexpected folder/i);
    expect(
      fs.readFileSync(path.join(dataDir, 'files', 'present-marker.txt'), 'utf8'),
    ).toBe('present');
  });

  it('refuses a backup that claims a different checksum for a known migration', async () => {
    const base = makeBase();
    bases.push(base);
    const { dataDir, backupDir } = await makeSimpleBackup(base);
    const known = listKnownMigrations(
      path.join(PRODUCT_ROOT, 'db', 'migrations'),
    );
    expect(known.length).toBeGreaterThan(0);
    const first = known[0]!;
    const changed = copyBackup(backupDir, path.join(base, 'old-migration'));
    const manifestPath = path.join(changed, 'manifest.json');
    const manifest = JSON.parse(
      fs.readFileSync(manifestPath, 'utf8'),
    ) as BackupManifest;
    manifest.migrations = [
      { name: first.name, sha256: '0'.repeat(64) },
    ];
    fs.writeFileSync(
      manifestPath,
      `${JSON.stringify(manifest, null, 2)}\n`,
      'utf8',
    );
    await expect(
      runRestore({ cwd: PRODUCT_ROOT, dataDir, backupDir: changed, yes: true }),
    ).rejects.toThrow(/different version of migration/i);
    expect(
      fs.readFileSync(path.join(dataDir, 'files', 'present-marker.txt'), 'utf8'),
    ).toBe('present');
    expect(parseBackupManifest(fs.readFileSync(manifestPath, 'utf8')).migrations[0]?.name).toBe(
      first.name,
    );
  });

  it('refuses a symlink inside a backup', async () => {
    const base = makeBase();
    bases.push(base);
    const { dataDir, backupDir } = await makeSimpleBackup(base);
    const linked = copyBackup(backupDir, path.join(base, 'linked'));
    fs.symlinkSync(
      path.join(linked, 'files', 'keep.txt'),
      path.join(linked, 'files', 'link.txt'),
    );
    await expect(
      runRestore({ cwd: PRODUCT_ROOT, dataDir, backupDir: linked, yes: true }),
    ).rejects.toThrow(/link/i);
    expect(
      fs.readFileSync(path.join(dataDir, 'files', 'present-marker.txt'), 'utf8'),
    ).toBe('present');
  });

  it('refuses a backup with no manifest', async () => {
    const base = makeBase();
    bases.push(base);
    const { dataDir, backupDir } = await makeSimpleBackup(base);
    const missing = copyBackup(backupDir, path.join(base, 'missing-manifest'));
    fs.rmSync(path.join(missing, 'manifest.json'));
    await expect(
      runRestore({ cwd: PRODUCT_ROOT, dataDir, backupDir: missing, yes: true }),
    ).rejects.toThrow(/no manifest\.json/i);
    expect(
      fs.readFileSync(path.join(dataDir, 'files', 'present-marker.txt'), 'utf8'),
    ).toBe('present');
  });
});
