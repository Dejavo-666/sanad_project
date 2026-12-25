import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { resetEnvForTests } from '@/lib/env';
import { acquireDbLock } from '@/db/lock';
import {
  diskSpaceLine,
  parseDoctorArgs,
  runDoctor,
} from '../../../scripts/lib/doctor';

const PRODUCT_ROOT = process.cwd();
const ENV_KEYS = [
  'DATA_DIR',
  'DATABASE_URL',
  'BETTER_AUTH_SECRET',
  'APP_URL',
  'GEMINI_API_KEY',
  'AI_PROVIDER',
  'ALLOW_TEST_AI',
  'RELAX_AUTH_LIMITS',
] as const;

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (typeof address === 'object' && address !== null) {
        const port = address.port;
        server.close(() => resolve(port));
      } else {
        server.close(() => reject(new Error('No free port.')));
      }
    });
  });
}

describe('doctor checks', () => {
  const original: Record<string, string | undefined> = {};
  const tempDirs: string[] = [];
  let capturedOriginal = false;

  function saveAndSet(env: Record<string, string | undefined>): void {
    if (!capturedOriginal) {
      for (const key of ENV_KEYS) {
        original[key] = process.env[key];
      }
      capturedOriginal = true;
    }
    for (const key of ENV_KEYS) {
      const value = env[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  }

  afterEach(() => {
    for (const key of ENV_KEYS) {
      const value = original[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    capturedOriginal = false;
    resetEnvForTests();
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
    }
  });

  it('prints OK/Warning/Problem lines and skips the AI check when offline', async () => {
    const port = await freePort();
    const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-doctor-'));
    tempDirs.push(dataDir);
    saveAndSet({
      DATA_DIR: dataDir,
      APP_URL: `http://localhost:${port}`,
      BETTER_AUTH_SECRET: 'a'.repeat(43),
      GEMINI_API_KEY: undefined,
      DATABASE_URL: undefined,
    });
    const report = await runDoctor({ cwd: PRODUCT_ROOT, offline: true });
    const lines = report.lines.map((line) => `${line.level}: ${line.text}`);
    expect(lines.some((line) => line.startsWith('OK: Node.js'))).toBe(true);
    expect(lines.some((line) => line.includes('BETTER_AUTH_SECRET is set (43 characters)'))).toBe(true);
    expect(lines.some((line) => line.includes(`Port ${port} is free`))).toBe(true);
    expect(lines.some((line) => line.includes('Gemini'))).toBe(false);
    expect(report.exitCode).toBe(0);
  });

  it('shows the settings names, never their values, and refuses a missing secret', async () => {
    const port = await freePort();
    const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-doctor-env-'));
    tempDirs.push(dataDir);
    const marker = 'doctor-secret-should-not-print';
    saveAndSet({
      DATA_DIR: dataDir,
      APP_URL: `http://localhost:${port}`,
      BETTER_AUTH_SECRET: marker,
    });
    const report = await runDoctor({ cwd: PRODUCT_ROOT, offline: true });
    const joined = report.lines.map((line) => line.text).join('\n');
    expect(joined).not.toContain(marker);
    expect(joined).toContain('BETTER_AUTH_SECRET is too short');

    saveAndSet({
      DATA_DIR: dataDir,
      APP_URL: `http://localhost:${port}`,
      BETTER_AUTH_SECRET: undefined,
    });
    const missing = await runDoctor({ cwd: PRODUCT_ROOT, offline: true });
    expect(missing.lines.some((line) => line.level === 'Problem' && line.text.includes('BETTER_AUTH_SECRET is missing'))).toBe(true);
    expect(missing.exitCode).toBe(1);
  });

  it('says Close Sanad first without opening the database when the lock is held', async () => {
    const port = await freePort();
    const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-doctor-lock-'));
    tempDirs.push(dataDir);
    fs.mkdirSync(path.join(dataDir, 'db'), { recursive: true });
    const lock = acquireDbLock(dataDir);
    try {
      saveAndSet({
        DATA_DIR: dataDir,
        APP_URL: `http://localhost:${port}`,
        BETTER_AUTH_SECRET: 'b'.repeat(43),
      });
      const report = await runDoctor({ cwd: PRODUCT_ROOT, offline: true });
      const joined = report.lines.map((line) => line.text).join('\n');
      expect(joined).toContain('Close Sanad first');
      expect(joined).not.toContain('The database is up to date');
      expect(joined).toContain('Database check skipped');
    } finally {
      lock.release();
    }
  });

  it('checks the AI key with a zero-cost list call and explains a refusal', async () => {
    const port = await freePort();
    const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-doctor-ai-'));
    tempDirs.push(dataDir);
    const calls: string[] = [];
    const fakeFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      calls.push(url);
      if (url.includes('/api/health')) {
        throw new TypeError('connection refused');
      }
      const headers = new Headers(init?.headers);
      expect(headers.get('x-goog-api-key')).toBe('test-ai-key');
      return new Response(JSON.stringify({ models: [{ name: 'models/test' }] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }) as typeof fetch;
    saveAndSet({
      DATA_DIR: dataDir,
      APP_URL: `http://localhost:${port}`,
      BETTER_AUTH_SECRET: 'c'.repeat(43),
      GEMINI_API_KEY: 'test-ai-key',
    });
    const ok = await runDoctor({ cwd: PRODUCT_ROOT, offline: false, fetchImpl: fakeFetch });
    expect(ok.lines.some((line) => line.level === 'OK' && line.text.includes('Gemini API key works'))).toBe(true);
    expect(calls.some((url) => url.includes('/v1beta/models'))).toBe(true);
    expect(JSON.stringify(ok.lines)).not.toContain('test-ai-key');

    const refusedFetch = (async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes('/api/health')) throw new TypeError('connection refused');
      return new Response('bad key', { status: 401 });
    }) as typeof fetch;
    const refused = await runDoctor({ cwd: PRODUCT_ROOT, offline: false, fetchImpl: refusedFetch });
    expect(refused.lines.some((line) => line.level === 'Problem' && line.text.includes('refused'))).toBe(true);
    expect(refused.exitCode).toBe(1);
  });

  it('parses --offline, formats disk space and rejects unknown arguments', () => {
    expect(parseDoctorArgs([])).toEqual({ offline: false });
    expect(parseDoctorArgs(['--offline'])).toEqual({ offline: true });
    expect(() => parseDoctorArgs(['--wat'])).toThrow(/Unknown argument/);
    expect(diskSpaceLine(1 * 1024 * 1024 * 1024).level).toBe('Warning');
    expect(diskSpaceLine(3 * 1024 * 1024 * 1024).level).toBe('OK');
  });
});
