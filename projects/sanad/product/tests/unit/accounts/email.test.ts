import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetEnvForTests } from '@/lib/env';
import { deliverEmail } from '@/server/email/jobs';
import { renderEmail } from '@/server/email/template';

const message = renderEmail('en', 'x@example.com', {
  subject: 'Hi',
  paragraphs: ['Text'],
  button: { label: 'Open', url: 'https://app.example.com/en/reset-password?token=secret-token' },
});

let logged: string[];

beforeEach(() => {
  logged = [];
  for (const name of ['log', 'warn', 'error'] as const) {
    vi.spyOn(console, name).mockImplementation((line) => void logged.push(String(line)));
  }
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetEnvForTests();
});

function setEnv(values: Record<string, string>): void {
  for (const [key, value] of Object.entries(values)) vi.stubEnv(key, value);
  resetEnvForTests();
}

function stubService(answers: (number | 'down')[]) {
  const service = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => {
    const answer = answers.shift() ?? 200;
    if (answer === 'down') throw new TypeError('connect failed for x@example.com');
    return new Response('{"detail":"x@example.com"}', { status: answer });
  });
  vi.stubGlobal('fetch', service);
  setEnv({
    EMAIL_PROVIDER: 'resend',
    EMAIL_API_KEY: 'test-key',
    EMAIL_FROM: 'Sanad <hello@example.com>',
  });
  return service;
}

function expectCleanLog(): void {
  const text = logged.join('\n');
  expect(text).not.toContain('example.com');
  expect(text).not.toContain('secret-token');
  expect(text).not.toContain('test-key');
  for (const line of logged) {
    const { reason } = JSON.parse(line) as { reason?: string };
    expect(reason).toMatch(/^[a-z0-9_]+$/);
  }
}

describe('the email service', () => {
  it('sends the right request and tries again after a server error, with the same key', async () => {
    const service = stubService([500, 'down', 200]);
    await deliverEmail(message, 'id-1', [0, 1, 1]);
    expect(service).toHaveBeenCalledTimes(3);
    const [url, init] = service.mock.calls[2]!;
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.headers).toMatchObject({
      Authorization: 'Bearer test-key',
      'Idempotency-Key': 'id-1',
    });
    expect(JSON.parse(String(init.body))).toMatchObject({
      from: 'Sanad <hello@example.com>',
      to: ['x@example.com'],
      subject: 'Hi',
    });
    expect(logged).toHaveLength(2);
    expectCleanLog();
  });

  it('does not try again after a refusal, and gives up after the last try', async () => {
    const service = stubService([422, 500, 500]);
    await expect(deliverEmail(message, 'id-2', [0, 1])).rejects.toThrow('service_answered_422');
    expect(service).toHaveBeenCalledTimes(1);
    await expect(deliverEmail(message, 'id-3', [0, 1])).rejects.toThrow('service_answered_500');
    expect(service).toHaveBeenCalledTimes(3);
    expectCleanLog();
  });

  it('sends nothing while email is off', async () => {
    const service = stubService([]);
    setEnv({ EMAIL_PROVIDER: '' });
    await expect(deliverEmail(message, 'id-4', [0, 1])).rejects.toThrow('email_is_off');
    expect(service).not.toHaveBeenCalled();
  });

  it('writes the email to a file that only the owner can read, and logs no address', async () => {
    const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'mail-test-'));
    try {
      setEnv({ EMAIL_PROVIDER: 'file', DATA_DIR: dataDir });
      await deliverEmail(message, 'id-5', [0]);
      const folder = path.join(dataDir, 'mail');
      const [file] = await fs.readdir(folder);
      expect(await fs.readFile(path.join(folder, file!), 'utf8')).toContain('To: x@example.com');
      if (process.platform !== 'win32') {
        expect((await fs.stat(path.join(folder, file!))).mode & 0o077).toBe(0);
      }
      expect(logged).toHaveLength(1);
      expectCleanLog();
    } finally {
      await fs.rm(dataDir, { recursive: true, force: true });
    }
  });

  it('escapes text and sets the direction', () => {
    const arabic = renderEmail('ar', 'x@example.com', {
      subject: '<b>\nHi',
      paragraphs: ['<script>alert(1)</script>'],
      button: { label: 'x', url: 'https://e.example/?a="1"' },
    });
    expect(arabic.subject).toBe('<b> Hi');
    expect(arabic.html).toContain('dir="rtl"');
    expect(arabic.html).not.toContain('<script>');
    expect(arabic.html).not.toContain('a="1"');
  });
});
