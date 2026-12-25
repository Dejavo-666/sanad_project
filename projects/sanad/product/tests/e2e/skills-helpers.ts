import { spawn, type ChildProcess } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { eq } from 'drizzle-orm';
import { closeDb, getDb } from '../../src/db/client';
import * as schema from '../../src/db/schema';
import { resetEnvForTests } from '../../src/lib/env';
import { copyPreparedData } from './prepared-data';
import { ownPort } from './own-port';

export const SKILLS_PORT = ownPort(3102);
export const SKILLS_ORIGIN = `http://localhost:${SKILLS_PORT}`;
export const SKILLS_SECRET =
  'sanad-skills-e2e-test-secret-0123456789abcdef';

export type SkillsAccountSeed = {
  email: string;
  name: string;
  password: string;
  role: 'user' | 'reviewer' | 'admin';
};

export type PracticalFile = {
  practicals: Array<{
    id: string;
    field: string;
    level: number;
    moduleSlug: string;
    title: { en: string; ar: string };
    description: { en: string; ar: string };
    instructions: { en: string[]; ar: string[] };
    requiredPhotos: { en: string[]; ar: string[] };
    markingList: { en: string[]; ar: string[] };
  }>;
};

export function readPracticals(): PracticalFile {
  return JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), 'content', 'academy', 'practicals.json'),
      'utf8',
    ),
  ) as PracticalFile;
}

export function readLocaleMessages(
  locale: 'en' | 'ar',
  file = 'skills',
): Record<string, unknown> {
  return JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), 'messages', locale, `${file}.json`),
      'utf8',
    ),
  ) as Record<string, unknown>;
}

export function message(
  locale: 'en' | 'ar',
  keyPath: string,
  file = 'skills',
): string {
  let value: unknown = readLocaleMessages(locale, file);
  for (const segment of keyPath.split('.')) {
    if (typeof value !== 'object' || value === null) return '';
    value = (value as Record<string, unknown>)[segment];
  }
  return typeof value === 'string' ? value : '';
}

export function makeTempDataDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-skills-e2e-'));
}

export function applyTestEnv(dataDir: string, origin: string = SKILLS_ORIGIN): void {
  process.env.DATA_DIR = dataDir;
  process.env.APP_URL = origin;
  process.env.BETTER_AUTH_SECRET = SKILLS_SECRET;
  process.env.AI_PROVIDER = 'scripted';
  process.env.ALLOW_TEST_AI = '1';
  process.env.RELAX_AUTH_LIMITS = '1';
  delete process.env.GEMINI_API_KEY;
  resetEnvForTests();
}

export function startSkillsServer(
  dataDir: string,
  port: number = SKILLS_PORT,
): ChildProcess {
  const origin = `http://localhost:${port}`;
  const nextBin = path.join(
    process.cwd(),
    'node_modules',
    'next',
    'dist',
    'bin',
    'next',
  );
  return spawn(
    process.execPath,
    [nextBin, 'start', '-H', '127.0.0.1', '-p', String(port)],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        DATA_DIR: dataDir,
        APP_URL: origin,
        BETTER_AUTH_SECRET: SKILLS_SECRET,
        AI_PROVIDER: 'scripted',
        ALLOW_TEST_AI: '1',
        RELAX_AUTH_LIMITS: '1',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );
}

export async function waitForSkillsHealth(
  origin: string = SKILLS_ORIGIN,
): Promise<void> {
  for (let attempt = 0; attempt < 160; attempt += 1) {
    try {
      const response = await fetch(`${origin}/api/health`, {
        signal: AbortSignal.timeout(5000),
      });
      if (response.ok) return;
    } catch {
      // wf-ok: the local test server health endpoint is still starting.
    }
    await sleep(500);
  }
  throw new Error('The skills e2e server did not start.');
}

export async function stopSkillsServer(server: ChildProcess): Promise<void> {
  if (server.exitCode !== null || server.signalCode !== null) return;
  const exited = new Promise<void>((resolve) => {
    server.once('exit', () => resolve());
  });
  server.kill('SIGTERM');
  await Promise.race([
    exited,
    sleep(8000).then(() => {
      if (server.exitCode === null && server.signalCode === null) {
        server.kill('SIGKILL');
      }
    }),
  ]);
  await exited;
}

async function getHashPassword(): Promise<
  (value: string) => Promise<string>
> {
  const cryptoModule = (await import('better-auth/crypto')) as {
    hashPassword?: (password: string) => Promise<string>;
  };
  if (typeof cryptoModule.hashPassword !== 'function') {
    throw new Error('better-auth/crypto did not export hashPassword.');
  }
  return cryptoModule.hashPassword;
}

export async function seedSkillsAccounts(
  dataDir: string,
  accounts: readonly SkillsAccountSeed[],
): Promise<Record<string, string>> {
  await copyPreparedData(dataDir);
  applyTestEnv(dataDir);
  const hashPasswordFn = await getHashPassword();
  const db = await getDb();
  const ids: Record<string, string> = {};
  try {
    for (const account of accounts) {
      const userId = crypto.randomUUID();
      const passwordHash = await hashPasswordFn(account.password);
      const now = new Date();
      await db.insert(schema.user).values({
        id: userId,
        name: account.name,
        email: account.email,
        createdAt: now,
        updatedAt: now,
      });
      await db.insert(schema.account).values({
        id: crypto.randomUUID(),
        accountId: userId,
        providerId: 'credential',
        userId,
        password: passwordHash,
        createdAt: now,
        updatedAt: now,
      });
      await db.insert(schema.userProfiles).values({
        userId,
        role: account.role,
        country: 'JO',
        city: 'Amman',
        locale: 'en',
        units: 'metric',
        currency: 'JOD',
        experience: 'beginner',
        interests: [],
        adultConfirmedAt: now,
        onboardedAt: now,
        planId: 'free',
        createdAt: now,
        updatedAt: now,
      });
      ids[account.email] = userId;
    }
  } finally {
    await closeDb();
  }
  return ids;
}

export async function seedApprovedSubmissionsForLearner(
  dataDir: string,
  learnerEmail: string,
  reviewerId: string,
  taskIds: readonly string[],
): Promise<string> {
  applyTestEnv(dataDir);
  const db = await getDb();
  try {
    const [learner] = await db
      .select({ id: schema.user.id })
      .from(schema.user)
      .where(eq(schema.user.email, learnerEmail))
      .limit(1);
    if (!learner) throw new Error(`Learner ${learnerEmail} was not found.`);
    const definitions = readPracticals().practicals;
    for (let index = 0; index < taskIds.length; index += 1) {
      const taskId = taskIds[index]!;
      const definition = definitions.find((entry) => entry.id === taskId);
      if (!definition) throw new Error(`Missing practical ${taskId}.`);
      const [course] = await db
        .select({ id: schema.courses.id })
        .from(schema.courses)
        .where(eq(schema.courses.slug, definition.moduleSlug))
        .limit(1);
      if (!course) throw new Error(`Missing module ${definition.moduleSlug}.`);
      const existingTask = await db
        .select({ id: schema.practicalTasks.id })
        .from(schema.practicalTasks)
        .where(eq(schema.practicalTasks.id, definition.id))
        .limit(1);
      if (existingTask.length === 0) {
        await db.insert(schema.practicalTasks).values({
          id: definition.id,
          courseId: course.id,
          title: definition.title,
          instructions: definition.instructions,
          rubric: definition.markingList,
        });
      }
      const submissionId = crypto.randomUUID();
      const now = new Date(Date.now() - (taskIds.length - index) * 86_400_000);
      await db.insert(schema.practicalSubmissions).values({
        id: submissionId,
        taskId: definition.id,
        userId: learner.id,
        uploadIds: [],
        notes:
          definition.id === 'auto-l1-routine-fluid-reservoir-photo'
            ? 'I opened the bonnet on my cold 2016 Hyundai Elantra and photographed each translucent fluid reservoir and its cap symbol. The coolant was between the marks and the brake fluid was near the maximum line.'
            : 'I measured the tread in three places across each tyre of my 2018 Kia Sportage with a simple tread gauge and wrote down each reading and whether the wear looked even.',
        status: 'approved',
        reviewerId,
        feedback: null,
        projectId: null,
        ownWorkConfirmedAt: now,
        precheck: null,
        locale: 'en',
        decidedAt: now,
        createdAt: now,
        updatedAt: now,
      });
      await db.insert(schema.practicalReviews).values({
        id: crypto.randomUUID(),
        submissionId,
        reviewerId,
        decision: 'approved',
        marking: definition.markingList.en.map((_, markingIndex) => ({
          index: markingIndex,
          result: 'met',
        })),
        feedback: null,
        createdAt: now,
      });
    }
    return learner.id;
  } finally {
    await closeDb();
  }
}


