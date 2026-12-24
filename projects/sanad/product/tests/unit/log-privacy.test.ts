import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { createUpload } from '@/modules/uploads/service';
import { apiRoute } from '@/server/http';
import { formatLogLine, logEvent } from '@/server/log';
import { LocalStorage } from '@/server/storage';
import { createSmallJpeg } from '../fixtures/uploads';

const MARKER = 'PrivateMarker qx7-Workshop-عنوان-<script>';
const ENV_KEYS = [
  'BETTER_AUTH_SECRET',
  'APP_URL',
  'AI_PROVIDER',
  'ALLOW_TEST_AI',
  'GEMINI_API_KEY',
] as const;
type SavedEnv = Record<(typeof ENV_KEYS)[number], string | undefined>;

function saveEnv(): SavedEnv {
  return {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
}

function restoreEnv(saved: SavedEnv): void {
  for (const key of ENV_KEYS) {
    const value = saved[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  resetEnvForTests();
}

async function seedUser(db: Db): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: MARKER,
    email: `privacy-${userId.slice(0, 8)}@example.invalid`,
  });
  return userId;
}

describe('log privacy', () => {
  const savedEnv = saveEnv();
  let db: Db;
  let storageDir: string;
  let storage: LocalStorage;
  let captured: string[];
  let spies: Array<{ mockRestore: () => void }>;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET =
      'sanad-log-privacy-test-secret-0123456789abcdef';
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    db = await createTestDb();
    storageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-log-privacy-'));
    storage = new LocalStorage(storageDir);
    captured = [];
    const capture = (...args: unknown[]) => {
      captured.push(
        args
          .map((arg) =>
            arg instanceof Error ? `${arg.name}: ${arg.message}` : String(arg),
          )
          .join(' '),
      );
    };
    spies = [
      vi.spyOn(console, 'log').mockImplementation(capture),
      vi.spyOn(console, 'warn').mockImplementation(capture),
      vi.spyOn(console, 'error').mockImplementation(capture),
    ];
  });

  afterEach(async () => {
    for (const spy of spies) spy.mockRestore();
    await fs.rm(storageDir, { recursive: true, force: true });
    restoreEnv(savedEnv);
  });

  it('redacts user words, messages, file names and error messages from log lines', () => {
    const line = formatLogLine('warn', 'sensitive.test', {
      userId: 'user-123',
      count: 4,
      code: 'bad_request',
      message: MARKER,
      title: MARKER,
      error: new Error(MARKER),
      markerKey: MARKER,
      nested: { body: MARKER, detail: MARKER },
      raw: `Error: ${MARKER}`,
    });
    expect(line).toContain('"userId":"user-123"');
    expect(line).toContain('"count":4');
    expect(line).toContain('"code":"bad_request"');
    expect(line).not.toContain('PrivateMarker');
    expect(line).not.toContain('qx7-Workshop');
    expect(line).not.toContain('العنوان');
    expect(line).not.toContain('<script>');
    expect(JSON.parse(line)).toMatchObject({
      error: { name: 'Error' },
      message: '[REDACTED]',
      title: '[REDACTED]',
      markerKey: '[REDACTED_TEXT]',
    });
  });

  it('keeps what an administrator needs: error names, times, ids and counts', () => {
    const line = formatLogLine('warn', 'useful.test', {
      reason: 'TypeError',
      at: '2026-12-24T10:00:00.000Z',
      userId: 'Qx7LpT4mZr9WbK2nVc8YhJ5sDf3GtR6a',
      uploadIds: ['Ab12Cd34Ef56'],
      parts: 3,
      files: 0,
      hidden: { notes: true },
    });
    expect(JSON.parse(line)).toMatchObject({
      reason: 'TypeError',
      at: '2026-12-24T10:00:00.000Z',
      userId: 'Qx7LpT4mZr9WbK2nVc8YhJ5sDf3GtR6a',
      uploadIds: ['Ab12Cd34Ef56'],
      parts: 3,
      files: 0,
      hidden: { notes: true },
    });
  });

  it('does not let private text pass as a name, an id or a count', () => {
    const line = formatLogLine('warn', 'private.test', {
      reason: 'Layla Haddad Error',
      detail: 'LaylaHaddad',
      userId: 'Layla Haddad',
      password: 12345678,
      apiKey: true,
      parts: ['Rusted hinge'],
    });
    expect(JSON.parse(line)).toMatchObject({
      reason: '[REDACTED_TEXT]',
      detail: '[REDACTED_TEXT]',
      userId: '[REDACTED_TEXT]',
      password: '[REDACTED]',
      apiKey: '[REDACTED]',
      parts: '[REDACTED]',
    });
    expect(line).not.toMatch(/Layla|12345678|hinge/);
  });

  it('keeps marker words out of logs while an upload and an API failure run', async () => {
    const userId = await seedUser(db);
    await createUpload(
      {
        userId,
        data: await createSmallJpeg(32, 32),
        originalName: `${MARKER}.jpg`,
      },
      { db, storage },
    );

    logEvent('warn', 'privacy.caller_mistake', {
      message: MARKER,
      fileName: `${MARKER}.jpg`,
      error: new Error(`Error with ${MARKER}`),
      markerKey: MARKER,
    });

    const failingRoute = apiRoute({ auth: 'public' }, async () => {
      throw new Error(`Unexpected database detail: ${MARKER}`);
    });
    const response = await failingRoute(
      new Request('http://localhost:3000/api/privacy-probe', {
        method: 'GET',
        headers: { 'x-locale': 'en' },
      }),
    );
    expect(response.status).toBe(500);
    const body = await response.text();
    expect(body).not.toContain('PrivateMarker');
    expect(body).not.toContain('qx7-Workshop');

    const allLogs = captured.join('\n');
    expect(allLogs).toContain('upload.created');
    expect(allLogs).toContain('privacy.caller_mistake');
    expect(allLogs).not.toContain('PrivateMarker');
    expect(allLogs).not.toContain('qx7-Workshop');
    expect(allLogs).not.toContain('العنوان');
    expect(allLogs).not.toContain('Unexpected database detail');
  });
});
