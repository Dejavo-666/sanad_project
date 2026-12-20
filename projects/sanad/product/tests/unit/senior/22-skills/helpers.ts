import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { and, eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import type { SessionUser } from '@/server/auth';
import { LocalStorage } from '@/server/storage';
import { createUpload } from '@/modules/uploads/service';
import {
  ensurePracticalTasks,
  getTaskMarkingList,
} from '@/modules/skills/service';
import { listPracticalDefinitions } from '@/modules/skills/practical-definitions';
import type { PracticalTask } from '@/modules/academy/types-practicals';
import {
  createMp4Fixture,
  createSmallJpeg,
} from '../../../fixtures/uploads';

export const TEST_ORIGIN = 'http://localhost:3000';
export const TEST_SECRET = 'sanad-senior-skills-test-secret-0123456789abcdef';

export const ENV_KEYS = [
  'APP_URL',
  'BETTER_AUTH_SECRET',
  'AI_PROVIDER',
  'ALLOW_TEST_AI',
  'GEMINI_API_KEY',
] as const;

export type SavedEnv = Record<(typeof ENV_KEYS)[number], string | undefined>;

export function saveEnv(): SavedEnv {
  return {
    APP_URL: process.env.APP_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
}

export function restoreEnv(saved: SavedEnv): void {
  for (const key of ENV_KEYS) {
    const value = saved[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  resetEnvForTests();
}

export function setupScriptedEnv(): SavedEnv {
  const saved = saveEnv();
  process.env.APP_URL = TEST_ORIGIN;
  process.env.BETTER_AUTH_SECRET = TEST_SECRET;
  process.env.AI_PROVIDER = 'scripted';
  process.env.ALLOW_TEST_AI = '1';
  delete process.env.GEMINI_API_KEY;
  resetEnvForTests();
  return saved;
}

export type SeededUser = {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'reviewer' | 'admin';
  locale: 'en' | 'ar';
};

export async function seedSkillsUser(
  db: Db,
  options: {
    email?: string;
    name?: string;
    role?: 'user' | 'reviewer' | 'admin';
    locale?: 'en' | 'ar';
  } = {},
): Promise<SeededUser> {
  const id = crypto.randomUUID();
  const email =
    options.email ?? `senior-skills-${id.slice(0, 10)}@example.com`;
  const name = options.name ?? 'Layla Mansour';
  const role = options.role ?? 'user';
  const locale = options.locale ?? 'en';
  const now = new Date();
  await db.insert(schema.user).values({
    id,
    name,
    email,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role,
    country: 'JO',
    city: 'Amman',
    locale,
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
  return { id, name, email, role, locale };
}

export function makeSession(
  user: SeededUser,
  locale: 'en' | 'ar' = user.locale,
): SessionUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    locale,
    profile: {
      userId: user.id,
      role: user.role,
      country: 'JO',
      city: 'Amman',
      locale,
      units: 'metric',
      currency: 'JOD',
      experience: 'beginner',
      interests: [],
      adultConfirmedAt: new Date('2026-12-14T00:00:00.000Z'),
      onboardedAt: new Date('2026-12-14T00:00:00.000Z'),
      planId: 'free',
    },
  };
}

export async function createTestStorage(): Promise<{
  dir: string;
  storage: LocalStorage;
}> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-senior-skills-'));
  return { dir, storage: new LocalStorage(dir) };
}

export async function createRealImages(
  db: Db,
  storage: LocalStorage,
  userId: string,
  count = 2,
): Promise<string[]> {
  const ids: string[] = [];
  for (let index = 0; index < count; index += 1) {
    const upload = await createUpload(
      {
        userId,
        data: await createSmallJpeg(80, 60, {
          r: 20 + index * 15,
          g: 90,
          b: 110,
        }),
        originalName: `tyre-evidence-${index + 1}.jpg`,
      },
      { db, storage },
    );
    ids.push(upload.id);
  }
  return ids;
}

export async function createRealVideo(
  db: Db,
  storage: LocalStorage,
  userId: string,
): Promise<string> {
  const upload = await createUpload(
    {
      userId,
      data: createMp4Fixture(),
      originalName: 'tyre-evidence.mp4',
      durationS: 6,
    },
    { db, storage },
  );
  return upload.id;
}

export async function seedUploadRow(
  db: Db,
  userId: string,
  kind: 'image' | 'video' | 'document' | 'audio',
): Promise<string> {
  const id = crypto.randomUUID();
  const mime =
    kind === 'image'
      ? 'image/jpeg'
      : kind === 'video'
        ? 'video/mp4'
        : kind === 'document'
          ? 'application/pdf'
          : 'audio/wav';
  const extension =
    kind === 'image'
      ? 'jpg'
      : kind === 'video'
        ? 'mp4'
        : kind === 'document'
          ? 'pdf'
          : 'wav';
  await db.insert(schema.uploads).values({
    id,
    userId,
    kind,
    mime,
    size: 128,
    storageKey: `test/${userId}/${id}.${extension}`,
    originalName: `evidence-${kind}-${id.slice(0, 6)}.${extension}`,
    sha256: '0'.repeat(64),
  });
  return id;
}

export async function seedUploadRows(
  db: Db,
  userId: string,
  kind: 'image' | 'video' | 'document' | 'audio',
  count: number,
): Promise<string[]> {
  const ids: string[] = [];
  for (let index = 0; index < count; index += 1) {
    ids.push(await seedUploadRow(db, userId, kind));
  }
  return ids;
}

async function ensurePublishedLesson(db: Db, lessonId: string): Promise<void> {
  const published = await db
    .select({ id: schema.lessonContents.id })
    .from(schema.lessonContents)
    .where(
      and(
        eq(schema.lessonContents.lessonId, lessonId),
        eq(schema.lessonContents.status, 'published'),
      ),
    )
    .limit(1);
  if (published.length > 0) return;
  const [latest] = await db
    .select({ version: schema.lessonContents.version })
    .from(schema.lessonContents)
    .where(eq(schema.lessonContents.lessonId, lessonId))
    .limit(1);
  await db.insert(schema.lessonContents).values({
    id: crypto.randomUUID(),
    lessonId,
    locale: 'en',
    version: (latest?.version ?? 0) + 1,
    content: {
      minutes: 5,
      recap: '',
      objectiveBlocks: [],
      intro: '',
      blocks: [],
      keyPoints: [],
      exercise: { title: '', steps: [], doneWhen: '', safety: [] },
      quiz: [],
    },
    trust: 'general_ai',
    status: 'published',
  });
}

export async function markLevelDone(
  db: Db,
  userId: string,
  categorySlug: string,
  level: number,
  options: {
    mode?: 'finished' | 'tested_out';
    at?: Date;
  } = {},
): Promise<Array<{ courseId: string; slug: string }>> {
  const mode = options.mode ?? 'tested_out';
  const at = options.at ?? new Date();
  const modules = await db
    .select({ id: schema.courses.id, slug: schema.courses.slug })
    .from(schema.courses)
    .where(
      and(
        eq(schema.courses.categorySlug, categorySlug),
        eq(schema.courses.level, level),
      ),
    );
  const marked: Array<{ courseId: string; slug: string }> = [];
  for (const courseModule of modules) {
    const moduleLessons = await db
      .select({ id: schema.lessons.id })
      .from(schema.lessons)
      .where(eq(schema.lessons.courseId, courseModule.id));
    if (moduleLessons.length === 0) continue;
    await ensurePublishedLesson(db, moduleLessons[0]!.id);
    if (mode === 'finished') {
      for (const lesson of moduleLessons) {
        await db
          .insert(schema.lessonProgress)
          .values({
            id: crypto.randomUUID(),
            userId,
            lessonId: lesson.id,
            status: 'completed',
            reachedBlocks: [0],
            completedAt: at,
            createdAt: at,
            updatedAt: at,
          })
          .onConflictDoUpdate({
            target: [
              schema.lessonProgress.userId,
              schema.lessonProgress.lessonId,
            ],
            set: { status: 'completed', completedAt: at, updatedAt: at },
          });
      }
    }
    await db.insert(schema.courseTests).values({
      id: crypto.randomUUID(),
      userId,
      courseId: courseModule.id,
      locale: 'en',
      questionRefs: { seed: 'senior-skills-test', questions: [] },
      score: 100,
      passed: true,
      createdAt: at,
      submittedAt: at,
    });
    marked.push({ courseId: courseModule.id, slug: courseModule.slug });
  }
  return marked;
}

export async function seedProject(
  db: Db,
  userId: string,
  input: {
    categorySlug?: string | null;
    title?: string;
    status?: schema.ProjectStatus;
    outcome?: string | null;
    completedAt?: Date | null;
  } = {},
): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.projects).values({
    id,
    userId,
    categorySlug:
      input.categorySlug === undefined ? 'automotive' : input.categorySlug,
    title: input.title ?? 'Replace a worn front brake pad',
    goal: 'Make the brakes stop safely again',
    kind: 'repair',
    status: input.status ?? 'completed',
    outcome: input.outcome === undefined ? 'solved' : input.outcome,
    completedAt: input.completedAt === undefined ? new Date() : input.completedAt,
  });
  return id;
}

export async function seedProjectEvent(
  db: Db,
  projectId: string,
  createdAt: Date,
  type = 'checkpoint',
): Promise<void> {
  await db.insert(schema.projectEvents).values({
    id: crypto.randomUUID(),
    projectId,
    type,
    data: {},
    createdAt,
  });
}

export function getPracticalTask(taskId: string): PracticalTask {
  const definition = listPracticalDefinitions().find(
    (entry) => entry.id === taskId,
  );
  if (!definition) throw new Error(`Missing practical definition ${taskId}`);
  return definition;
}

export function tasksForField(
  field: string,
  level?: number,
): PracticalTask[] {
  return listPracticalDefinitions().filter(
    (entry) =>
      entry.field === field && (level === undefined || entry.level === level),
  );
}

export function markingFor(
  taskId: string,
  result: 'met' | 'not_met' | 'cannot_see' = 'met',
): Array<{ index: number; result: 'met' | 'not_met' | 'cannot_see' }> {
  const definition = getPracticalTask(taskId);
  return definition.markingList.en.map((_, index) => ({ index, result }));
}

export async function seedApprovedSubmission(
  db: Db,
  learnerId: string,
  taskId: string,
  reviewerId: string,
  options: {
    decidedAt?: Date;
    notes?: string;
    uploadIds?: string[];
    feedback?: string | null;
  } = {},
): Promise<string> {
  await ensurePracticalTasks({ db });
  const markingList = await getTaskMarkingList(db, taskId);
  const marking = markingList.en.map((_, index) => ({
    index,
    result: 'met' as const,
  }));
  const id = crypto.randomUUID();
  const at = options.decidedAt ?? new Date();
  await db.insert(schema.practicalSubmissions).values({
    id,
    taskId,
    userId: learnerId,
    uploadIds: options.uploadIds ?? [],
    notes:
      options.notes ??
      'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V and DOT date 2319.',
    status: 'approved',
    reviewerId,
    feedback: options.feedback ?? null,
    projectId: null,
    ownWorkConfirmedAt: at,
    precheck: null,
    locale: 'en',
    decidedAt: at,
    createdAt: at,
    updatedAt: at,
  });
  await db.insert(schema.practicalReviews).values({
    id: crypto.randomUUID(),
    submissionId: id,
    reviewerId,
    decision: 'approved',
    marking,
    feedback: options.feedback ?? null,
    createdAt: at,
  });
  return id;
}
