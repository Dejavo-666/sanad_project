import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { register } from '@/instrumentation';
import { resetEnvForTests } from '@/lib/env';

const startJobsRunner = vi.hoisted(() => vi.fn());
vi.mock('@/server/jobs-runner', () => ({ startJobsRunner }));

describe('start-up check of the settings', () => {
  const saved = { ...process.env };
  let errors: string[];

  beforeEach(() => {
    process.env.NEXT_RUNTIME = 'nodejs';
    delete process.env.NEXT_PHASE;
    process.env.VITEST = 'false';
    process.env.APP_URL = 'http://localhost:3000';
    process.env.BETTER_AUTH_SECRET = 'sanad-start-up-test-secret-0123456789abcdef';
    resetEnvForTests();
    startJobsRunner.mockClear();
    errors = [];
    vi.spyOn(console, 'error').mockImplementation((line: unknown) => {
      errors.push(String(line));
    });
    vi.spyOn(process, 'exit').mockImplementation((code) => {
      throw new Error(`exit ${String(code)}`);
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.env = { ...saved };
    resetEnvForTests();
  });

  it('starts the background work when the settings are right', async () => {
    await register();
    expect(errors).toEqual([]);
    expect(startJobsRunner).toHaveBeenCalledOnce();
  });

  it.each([
    ['BETTER_AUTH_SECRET', undefined],
    ['APP_URL', 'not a url'],
  ])('stops with one plain line that names %s when it is wrong', async (key, value) => {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
    resetEnvForTests();
    await expect(register()).rejects.toThrow('exit 1');
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain(key);
    expect(errors[0]).not.toContain('\n');
    expect(startJobsRunner).not.toHaveBeenCalled();
  });
});

describe('addresses that get the page headers', () => {
  const source = fs.readFileSync(path.join(process.cwd(), 'src/proxy.ts'), 'utf8');
  const raw = /matcher:\s*'((?:[^'\\]|\\.)*)'/.exec(source)?.[1] ?? '';
  const matcher = new RegExp(`^${JSON.parse(`"${raw}"`) as string}$`);

  it.each([
    '/',
    '/en/home',
    '/sign-in',
    '/foo.js',
    '/robots.txt',
    '/apiary',
    '/iconset',
    '/en/icons/x.png',
  ])('%s is a page address', (address) => {
    expect(matcher.test(address)).toBe(true);
  });

  it.each([
    '/api',
    '/api/health',
    '/_next/static/chunk.js',
    '/manifest.webmanifest',
    '/icons/icon-192.png',
    '/icon.svg',
    '/apple-icon.png',
    '/favicon.ico',
  ])('%s is not', (address) => {
    expect(matcher.test(address)).toBe(false);
  });
});
