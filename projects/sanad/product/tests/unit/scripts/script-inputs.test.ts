import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { parseBackupArgs } from '../../../scripts/backup';
import { parseRestoreArgs } from '../../../scripts/restore';
import { fallbackDataDir, loadLocalEnv, readDotEnv } from '../../../scripts/lib/env';

const PRODUCT_ROOT = process.cwd();
const createdEnvKeys: string[] = [];

describe('script inputs and start files', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    for (const key of createdEnvKeys.splice(0)) {
      delete process.env[key];
    }
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
    }
  });

  it('parses backup and restore arguments including --to, --yes and refusals', () => {
    expect(parseBackupArgs([])).toEqual({ targetDir: null });
    expect(parseBackupArgs(['--to', 'my folder'])).toEqual({ targetDir: 'my folder' });
    expect(parseBackupArgs(['--to=my-folder'])).toEqual({ targetDir: 'my-folder' });
    expect(() => parseBackupArgs(['--to'])).toThrow(/needs a folder/);
    expect(() => parseBackupArgs(['--to', 'a', '--to', 'b'])).toThrow(/twice/);
    expect(() => parseBackupArgs(['--unknown'])).toThrow(/Unknown argument/);

    expect(parseRestoreArgs(['backup-folder'])).toEqual({ backupDir: 'backup-folder', yes: false });
    expect(parseRestoreArgs(['--yes', 'backup-folder'])).toEqual({ backupDir: 'backup-folder', yes: true });
    expect(parseRestoreArgs([])).toEqual({ backupDir: null, yes: false });
    expect(() => parseRestoreArgs(['one', 'two'])).toThrow(/Only one backup/);
    expect(() => parseRestoreArgs(['--other'])).toThrow(/Unknown option/);
  });

  it('reads and loads .env through the shared helper', () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad env loader '));
    tempDirs.push(tempDir);
    fs.writeFileSync(
      path.join(tempDir, '.env'),
      '# comment\nSANAD_TEST_ENV_KEY=hello world\nEMPTY_KEY=\n',
      'utf8',
    );
    const key = 'SANAD_TEST_ENV_KEY';
    createdEnvKeys.push(key);
    const before = process.env[key];
    delete process.env[key];
    const dotenv = readDotEnv(tempDir);
    expect(dotenv.exists).toBe(true);
    expect(dotenv.values.SANAD_TEST_ENV_KEY).toBe('hello world');
    expect(dotenv.values.EMPTY_KEY).toBe('');
    loadLocalEnv(tempDir);
    expect(process.env[key]).toBe('hello world');
    if (before !== undefined) process.env[key] = before;
  });

  it('writes the error log where the app keeps its data: the process setting wins over .env', () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad data dir '));
    tempDirs.push(tempDir);
    const before = process.env.DATA_DIR;
    try {
      delete process.env.DATA_DIR;
      expect(fallbackDataDir(tempDir)).toBe(path.join(tempDir, '.data'));
      fs.writeFileSync(path.join(tempDir, '.env'), 'DATA_DIR=from-file\n', 'utf8');
      expect(fallbackDataDir(tempDir)).toBe(path.join(tempDir, 'from-file'));
      process.env.DATA_DIR = 'from-process';
      expect(fallbackDataDir(tempDir)).toBe(path.join(tempDir, 'from-process'));
    } finally {
      if (before === undefined) delete process.env.DATA_DIR;
      else process.env.DATA_DIR = before;
    }
  });

  it('keeps start-sanad files ASCII, points to Node 24, and listens only on 127.0.0.1', () => {
    const cmd = fs.readFileSync(path.join(PRODUCT_ROOT, 'start-sanad.cmd'));
    for (const byte of cmd) {
      expect(byte).toBeLessThan(128);
    }
    const cmdText = cmd.toString('ascii');
    expect(cmdText).toContain('cd /d "%~dp0"');
    expect(cmdText).toContain('node scripts\\start.ts');
    expect(cmdText).toContain('https://nodejs.org');
    expect(cmdText).toContain('version 24 (LTS)');
    expect(cmdText).not.toMatch(/^\s*[^@\r\n]*\b(curl|iwr|powershell)\b/im);

    const attributes = fs.readFileSync(path.join(PRODUCT_ROOT, '.gitattributes'), 'utf8');
    expect(attributes).toMatch(/\*\.cmd\s+text\s+eol=crlf/);

    const packageJson = JSON.parse(
      fs.readFileSync(path.join(PRODUCT_ROOT, 'package.json'), 'utf8'),
    ) as { scripts?: Record<string, string> };
    expect(packageJson.scripts?.start).toBe('next start -H 127.0.0.1');
    expect(packageJson.scripts?.backup).toBe('tsx scripts/backup.ts');
    expect(packageJson.scripts?.restore).toBe('tsx scripts/restore.ts');
    expect(packageJson.scripts?.doctor).toBe('tsx scripts/doctor.ts');
    expect(packageJson.scripts?.icons).toBe('tsx scripts/icons.ts');
    // The committed icons are the real ones: no build or test makes them first.
    expect(packageJson.scripts).not.toHaveProperty('prebuild');
    expect(packageJson.scripts).not.toHaveProperty('pretest');

    const playwright = fs.readFileSync(path.join(PRODUCT_ROOT, 'playwright.config.ts'), 'utf8');
    expect(playwright).toContain('next start -H 127.0.0.1');
    const healthRoute = fs.readFileSync(
      path.join(PRODUCT_ROOT, 'src/app/api/health/route.ts'),
      'utf8',
    );
    expect(healthRoute).toContain('ok: true');
    expect(healthRoute).toContain("app: 'sanad'");
    const gitignore = fs.readFileSync(path.join(PRODUCT_ROOT, '.gitignore'), 'utf8');
    expect(gitignore).toMatch(/^backups\/$/m);
  });
});
