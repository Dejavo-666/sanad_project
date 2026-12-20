import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { and, eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import { getTaskMarkingList, ensurePracticalTasks } from '@/modules/skills/service';
import { createUpload } from '@/modules/uploads/service';
import { LocalStorage } from '@/server/storage';
import type { SessionUser } from '@/server/auth';
import { createMp4Fixture, createSmallJpeg } from '../../fixtures/uploads';

export const LEARNER_TYRE_NOTES =
  'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V: 205 mm wide, sidewall 55% of the width, radial, fits a 16-inch rim, load index 91, speed rating V. The DOT code ends 2319, so it was made in week 23 of 2019.';

export type SeededUser = {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'reviewer' | 'admin';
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
    options.email ?? `skills-${crypto.randomUUID().slice(0, 8)}@example.com`;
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
  return { id, name, email, role };
}

export function makeSkillsSessionUser(
  user: SeededUser,
  locale: 'en' | 'ar' = 'en',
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
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-skills-'));
  return { dir, storage: new LocalStorage(dir) };
}

export async function createEvidenceImages(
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
        data: await createSmallJpeg(90, 70, {
          r: 20 + index * 30,
          g: 80,
          b: 100,
        }),
        originalName: `tyre-evidence-${index + 1}.jpg`,
      },
      { db, storage },
    );
    ids.push(upload.id);
  }
  return ids;
}

export async function createEvidenceVideo(
  db: Db,
  storage: LocalStorage,
  userId: string,
): Promise<string> {
  const upload = await createUpload(
    {
      userId,
      data: createMp4Fixture(),
      originalName: 'tyre-evidence.mp4',
      durationS: 8,
    },
    { db, storage },
  );
  return upload.id;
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
  mode: 'finished' | 'tested_out' = 'tested_out',
): Promise<void> {
  const modules = await db
    .select({ id: schema.courses.id, slug: schema.courses.slug })
    .from(schema.courses)
    .where(
      and(
        eq(schema.courses.categorySlug, categorySlug),
        eq(schema.courses.level, level),
      ),
    );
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
            completedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: [
              schema.lessonProgress.userId,
              schema.lessonProgress.lessonId,
            ],
            set: { status: 'completed', completedAt: new Date() },
          });
      }
    }
    const now = new Date();
    await db.insert(schema.courseTests).values({
      id: crypto.randomUUID(),
      userId,
      courseId: courseModule.id,
      locale: 'en',
      questionRefs: { seed: 'skills-test', questions: [] },
      score: 100,
      passed: true,
      createdAt: now,
      submittedAt: now,
    });
  }
}

export async function seedSolvedProjects(
  db: Db,
  userId: string,
  categorySlug: string,
  count: number,
): Promise<void> {
  for (let index = 0; index < count; index += 1) {
    await db.insert(schema.projects).values({
      id: crypto.randomUUID(),
      userId,
      categorySlug,
      title: `Solved project ${index + 1}`,
      goal: 'Fix the fault',
      kind: 'repair',
      status: 'completed',
      outcome: 'solved',
      completedAt: new Date(),
    });
  }
}

export async function seedApprovedSubmission(
  db: Db,
  learnerId: string,
  taskId: string,
  reviewerId: string,
  options: { decidedAt?: Date } = {},
): Promise<string> {
  await ensurePracticalTasks({ db });
  const markingList = await getTaskMarkingList(db, taskId);
  const marking = markingList.en.map((_, index) => ({
    index,
    result: 'met',
  }));
  const id = crypto.randomUUID();
  const now = options.decidedAt ?? new Date();
  await db.insert(schema.practicalSubmissions).values({
    id,
    taskId,
    userId: learnerId,
    uploadIds: [],
    notes: LEARNER_TYRE_NOTES,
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
    submissionId: id,
    reviewerId,
    decision: 'approved',
    marking,
    feedback: null,
    createdAt: now,
  });
  return id;
}

export async function insertApprovedAchievementForTest(
  db: Db,
  userId: string,
  submissionId: string,
): Promise<void> {
  await db.insert(schema.achievements).values({
    id: crypto.randomUUID(),
    userId,
    kind: 'practical',
    refId: submissionId,
    publicCode: 'ABCDEFGH2345',
    data: {},
  });
}
