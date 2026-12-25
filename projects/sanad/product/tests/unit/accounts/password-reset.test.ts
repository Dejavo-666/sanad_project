import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { eq, sql } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '@/app/api/auth/[...all]/route';
import { createTestDb, type Db } from '@/db/client';
import { auditLog, jobs, rateLimits, session, user, userProfiles, verification } from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  getResetEmailRateLimitKey,
  RESET_ANSWER_MIN_MS,
} from '@/modules/accounts/password-reset-requests';
import { deleteAccount } from '@/modules/accounts/service';
import { createAuthInstance, resetAuthForTests } from '@/server/auth-instance';
import { SEND_EMAIL_JOB } from '@/server/email/jobs';
import { reclaimStaleJobs, runPendingJobsForTests } from '@/server/jobs';
import { resetPasswordByEmail } from '../../../scripts/reset-password';

const APP_URL = 'http://localhost:3102';
const OLD = 'a-long-password-1';
const NEW = 'another-password-2';
const EMAIL = 'layla@example.com';
const store = globalThis as Record<string, unknown>;

let db: Db;
let dataDir: string;
let logged: string[];

beforeEach(async () => {
  dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reset-test-'));
  vi.stubEnv('BETTER_AUTH_SECRET', 'sanad-reset-test-secret-0123456789abcdef');
  vi.stubEnv('APP_URL', APP_URL);
  vi.stubEnv('DATA_DIR', dataDir);
  vi.stubEnv('CLIENT_IP_HEADER', 'x-real-ip');
  vi.stubEnv('RELAX_AUTH_LIMITS', '');
  setProvider('file');
  db = await createTestDb();
  store.__sanadDbConnectionPromise__ = Promise.resolve({ db, close: async () => {} });
  store.__sanadAuthPromise__ = Promise.resolve(createAuthInstance(db));
  logged = [];
  for (const name of ['log', 'warn', 'error', 'info'] as const) {
    vi.spyOn(console, name).mockImplementation((...parts) => void logged.push(parts.map(String).join(' ')));
  }
});

afterEach(async () => {
  vi.restoreAllMocks();
  resetAuthForTests();
  delete store.__sanadDbConnectionPromise__;
  vi.unstubAllEnvs();
  resetEnvForTests();
  await fs.rm(dataDir, { recursive: true, force: true });
});

function setProvider(value: '' | 'file'): void {
  vi.stubEnv('EMAIL_PROVIDER', value);
  resetEnvForTests();
}

function auth(route: string, body: unknown, headers: Record<string, string> = {}) {
  return POST(
    new Request(`${APP_URL}/api/auth${route}`, {
      method: 'POST',
      headers: {
        origin: APP_URL,
        'content-type': 'application/json',
        'x-real-ip': '9.9.9.9',
        ...headers,
      },
      body: JSON.stringify(body),
    }),
  );
}

async function signUp(email = EMAIL): Promise<string> {
  const response = await auth('/sign-up/email', {
    name: 'Layla',
    email,
    password: OLD,
    adultConfirmed: true,
  });
  expect(response.status).toBe(200);
  const [row] = await db.select({ id: user.id }).from(user).where(eq(user.email, email));
  return row!.id;
}

const ask = (email: string, ip = '9.9.9.9') =>
  auth('/request-password-reset', { email }, { 'x-real-ip': ip });
const reset = (token: string, ip = '9.9.9.9') =>
  auth('/reset-password', { token, newPassword: NEW }, { 'x-real-ip': ip });
const signIn = async (password: string) =>
  (await auth('/sign-in/email', { email: EMAIL, password })).status;

/** Runs the background jobs and returns the new emails. */
async function mails(): Promise<string[]> {
  await runPendingJobsForTests({ db });
  const folder = path.join(dataDir, 'mail');
  const files = await fs.readdir(folder).catch(() => [] as string[]);
  const texts = await Promise.all(files.sort().map((file) => fs.readFile(path.join(folder, file), 'utf8')));
  await fs.rm(folder, { recursive: true, force: true });
  return texts;
}

const tokenIn = (mail: string | undefined) =>
  decodeURIComponent(/token=(\S+)/.exec(mail ?? '')?.[1] ?? '');

describe('password reset by email', () => {
  it('resets once, ends all sessions, stops the other links, tells the person and writes an audit row', async () => {
    const userId = await signUp();
    await ask(EMAIL);
    await ask('Layla@Example.com');
    const tokens = (await mails()).map(tokenIn);
    expect(tokens).toHaveLength(2);
    expect(await db.select().from(session)).toHaveLength(1);

    expect((await reset(tokens[0]!)).status).toBe(200);
    for (const token of tokens) {
      const again = await reset(token);
      expect(again.status).toBe(400);
      expect(await again.json()).toMatchObject({ code: 'INVALID_TOKEN' });
    }
    expect(await db.select().from(session)).toHaveLength(0);
    expect(await db.select().from(verification)).toHaveLength(0);
    expect(await signIn(OLD)).toBe(401);
    expect(await signIn(NEW)).toBe(200);

    const [changed] = await mails();
    expect(changed).toContain(`To: ${EMAIL}`);
    expect(changed).toContain('was changed');
    expect(changed).toContain('on the sign-in page of Sanad');
    expect(
      await db.select().from(auditLog).where(eq(auditLog.action, 'auth.password_reset')),
    ).toMatchObject([{ actorId: userId, target: userId, data: {} }]);
  });

  it('keeps address, token and link out of the log, the audit rows and the finished jobs', async () => {
    await signUp();
    await ask(EMAIL);
    const [mail] = await mails();
    const token = tokenIn(mail);
    await reset(token);
    await reset(token);
    await mails();

    const rows = await db.select().from(jobs).where(eq(jobs.type, SEND_EMAIL_JOB));
    expect(rows).toHaveLength(2);
    for (const row of rows) expect(row).toMatchObject({ status: 'done', payload: {}, result: null });
    const seen = logged.join('\n') + JSON.stringify(await db.select().from(auditLog));
    expect(seen).toContain('job.done');
    for (const secret of [EMAIL, token, 'reset-password?']) expect(seen).not.toContain(secret);
  });

  it('builds the link from APP_URL and the language of the profile, whatever the request says', async () => {
    const userId = await signUp();
    await db.update(userProfiles).set({ locale: 'ar' }).where(eq(userProfiles.userId, userId));
    const response = await auth(
      '/request-password-reset',
      { email: EMAIL, redirectTo: 'https://evil.example/take' },
      { host: 'evil.example', 'x-forwarded-host': 'evil.example' },
    );
    expect(response.status).toBe(200);
    const [mail] = await mails();
    expect(mail).toContain(`${APP_URL}/ar/reset-password?token=`);
    expect(mail).toContain('سند');
    expect(mail).not.toContain('evil.example');
  });

  it('refuses a link after one hour', async () => {
    await signUp();
    await ask(EMAIL);
    const [row] = await db.select().from(verification);
    const minutes = (row!.expiresAt.getTime() - Date.now()) / 60_000;
    expect(minutes).toBeGreaterThan(58);
    expect(minutes).toBeLessThanOrEqual(60);
    await db.update(verification).set({ expiresAt: new Date(Date.now() - 1000) });
    expect((await reset(tokenIn((await mails())[0]))).status).toBe(400);
    expect(await signIn(OLD)).toBe(200);
  });

  it('answers the same, and not sooner, for an unknown address, and allows 3 an hour for each', async () => {
    await signUp();
    for (let i = 1; i <= 4; i += 1) {
      const answers = [];
      for (const email of [EMAIL, 'nobody@example.com']) {
        const started = performance.now();
        const response = await ask(email);
        const ms = performance.now() - started;
        if (i <= 3) expect(ms).toBeGreaterThan(RESET_ANSWER_MIN_MS - 20);
        answers.push({
          status: response.status,
          body: await response.text(),
          headers: [...response.headers.keys()].sort(),
        });
      }
      expect(answers[0]!.status).toBe(i <= 3 ? 200 : 429);
      expect(answers[1]).toEqual(answers[0]);
    }
    expect(await mails()).toHaveLength(3);
    // Another visitor does not get round the limit of one address of mail.
    const other = await ask(EMAIL, '8.8.8.8');
    expect(other.status).toBe(429);
    expect(Number(other.headers.get('retry-after'))).toBeGreaterThan(0);
  });

  it('allows a visitor 30 questions and 30 tries an hour, a trailing slash included', async () => {
    for (const [route, body] of [
      ['/request-password-reset', { email: 'nobody@example.com' }],
      ['/reset-password', { token: 'wrong', newPassword: NEW }],
    ] as const) {
      expect((await auth(route, body)).status).not.toBe(429);
      await db.update(rateLimits).set({ count: 30 }).where(sql`${rateLimits.key} like 'email:%:addr:%'`);
      expect((await auth(route, body)).status).toBe(429);
      expect((await auth(`${route}/`, body)).status).toBe(429);
      expect((await auth(route, body, { 'x-real-ip': '8.8.8.8' })).status).not.toBe(429);
    }
  });

  it('refuses requests without an address, and does not serve confirmation emails', async () => {
    expect((await auth('/request-password-reset', {})).status).toBe(400);
    expect((await auth('/request-password-reset', { email: 'x' })).status).toBe(400);
    expect((await auth('/send-verification-email', { email: EMAIL })).status).toBe(404);
  });

  it('sends nothing and answers everybody the same while email is off', async () => {
    await signUp();
    setProvider('');
    const known = await ask(EMAIL);
    const unknown = await ask('nobody@example.com');
    expect(known.status).toBe(404);
    expect(unknown.status).toBe(404);
    expect(await unknown.text()).toBe(await known.text());
    expect(await db.select().from(verification)).toHaveLength(0);
    expect(await db.select().from(jobs).where(eq(jobs.type, SEND_EMAIL_JOB))).toHaveLength(0);
  });

  it('empties the job after a failed send, and after the app was stopped in the middle twice', async () => {
    await signUp();
    await ask(EMAIL);
    setProvider('');
    await runPendingJobsForTests({ db });
    const read = () => db.select().from(jobs).where(eq(jobs.type, SEND_EMAIL_JOB));
    expect(await read()).toMatchObject([{ status: 'failed', payload: {} }]);

    setProvider('file');
    await ask(EMAIL);
    const old = new Date(Date.now() - 60 * 60_000);
    await db
      .update(jobs)
      .set({ status: 'running', attempts: 2, lockedAt: old })
      .where(eq(jobs.status, 'queued'));
    expect((await read()).some((row) => 'html' in row.payload)).toBe(true);
    await reclaimStaleJobs(db);
    const rows = await read();
    expect(rows).toHaveLength(2);
    for (const row of rows) expect(row).toMatchObject({ status: 'failed', payload: {} });
  });

  it('keeps the token and the address out of the log when the database fails', async () => {
    await signUp();
    await ask(EMAIL);
    const token = tokenIn((await mails())[0]);
    await db.execute(sql`alter table verification rename to verification_away`);
    logged = [];
    const tried = await reset(token);
    const asked = await ask(EMAIL);
    await db.execute(sql`alter table "user" rename to user_away`);
    const askedAgain = await ask(EMAIL);
    for (const response of [tried, asked, askedAgain]) {
      expect(response.status).toBe(500);
      expect(await response.json()).toMatchObject({ code: 'internal' });
    }
    expect(logged).toHaveLength(3);
    for (const line of logged) {
      expect(JSON.parse(line)).toMatchObject({ event: 'auth.request_failed', reason: 'db_42p01' });
    }
    for (const secret of [EMAIL, token, 'reset-password:']) {
      expect(logged.join('\n')).not.toContain(secret);
    }
  });

  it('stops an open link when the person changes the password while signed in', async () => {
    await signUp();
    await ask(EMAIL);
    const token = tokenIn((await mails())[0]);
    const session = await auth('/sign-in/email', { email: EMAIL, password: OLD });
    const cookie = session.headers.getSetCookie().map((value) => value.split(';')[0]).join('; ');
    const change = (currentPassword: string) =>
      auth('/change-password', { currentPassword, newPassword: 'a-third-password-3' }, { cookie });
    expect((await change('not-the-password')).status).toBe(400);
    expect(await db.select().from(verification)).toHaveLength(1);
    expect((await change(OLD)).status).toBe(200);
    expect((await reset(token)).status).toBe(400);
    expect(await signIn('a-third-password-3')).toBe(200);
  });

  it('leaves nothing behind when the account is deleted', async () => {
    const userId = await signUp();
    await ask(EMAIL);
    expect(await db.select().from(verification)).toHaveLength(1);
    await deleteAccount(userId, { password: OLD, confirmation: 'DELETE' }, db);
    expect(await mails()).toHaveLength(0);

    const secrets = [EMAIL, userId, getResetEmailRateLimitKey(EMAIL)];
    const tables = (await db.execute(
      sql`select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE'`,
    )) as unknown as { rows: { table_name: string }[] };
    expect(tables.rows.length).toBeGreaterThan(50);
    for (const { table_name: name } of tables.rows) {
      const found = (await db.execute(
        sql`select * from ${sql.identifier(name)}`,
      )) as unknown as { rows: unknown[] };
      const text = JSON.stringify(found.rows);
      for (const secret of secrets) expect(text.includes(secret), name).toBe(false);
    }
  });

  it('still lets the script on the computer set a new password, which stops open links', async () => {
    await signUp();
    await signUp('omar@example.com');
    await ask(EMAIL);
    await ask('omar@example.com');
    const sent = await mails();
    const linkOf = (email: string) => tokenIn(sent.find((mail) => mail.includes(`To: ${email}`)));
    expect(linkOf(EMAIL)).not.toBe('');

    const result = await resetPasswordByEmail(db, EMAIL);
    const refused = await reset(linkOf(EMAIL));
    expect(refused.status).toBe(400);
    expect(await refused.json()).toMatchObject({ code: 'INVALID_TOKEN' });
    expect(result.ok && (await signIn(result.newPassword))).toBe(200);
    // Somebody else's link is not touched.
    expect((await reset(linkOf('omar@example.com'))).status).toBe(200);
  });
});
