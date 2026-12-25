import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { and, eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { createPracticalSubmissionsGetRoute } from '@/modules/skills/http';
import { listPracticalDefinitions } from '@/modules/skills/practical-definitions';
import {
  decideSubmission,
  getLearnerSubmission,
  getReviewSubmission,
  runSkillsPrecheckJob,
  submitPractical,
} from '@/modules/skills/service';
import { getSkillsPrecheckRateLimitKey } from '@/modules/skills/service-precheck';
import {
  SKILLS_PRECHECK_RATE_LIMIT,
  SKILLS_PRECHECK_RATE_WINDOW_SECONDS,
} from '@/modules/skills/types';
import { createAi, clearScripts, setScriptFailure } from '@/server/ai';
import { LocalStorage } from '@/server/storage';
import {
  LEARNER_TYRE_NOTES,
  createEvidenceImages,
  createEvidenceVideo,
  createTestStorage,
  makeSkillsSessionUser,
  seedSkillsUser,
  type SeededUser,
} from './helpers';

const ORIGIN = 'http://localhost:3000';
const TASK_ID = 'auto-l1-basics-tyre-sidewall-record';

describe('practical submissions, validation, rate limits and pre-check', () => {
  const originalEnv = {
    APP_URL: process.env.APP_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
  let db: Db;
  let storageDir: string;
  let storage: LocalStorage;
  let learner: SeededUser;
  let otherLearner: SeededUser;
  let reviewer: SeededUser;

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET =
      'sanad-skills-unit-test-secret-0123456789abcdef';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    clearScripts();
    db = await createTestDb();
    const storageInfo = await createTestStorage();
    storageDir = storageInfo.dir;
    storage = storageInfo.storage;
    learner = await seedSkillsUser(db, { email: 'learner@example.com' });
    otherLearner = await seedSkillsUser(db, {
      email: 'other-learner@example.com',
    });
    reviewer = await seedSkillsUser(db, {
      email: 'reviewer@example.com',
      role: 'reviewer',
    });
  });

  afterEach(async () => {
    clearScripts();
    const fs = await import('node:fs/promises');
    await fs.rm(storageDir, { recursive: true, force: true });
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  it('seeds all practical tasks from practicals.json idempotently', async () => {
    const definitions = listPracticalDefinitions();
    expect(definitions.length).toBeGreaterThanOrEqual(20);
    await import('@/modules/skills/service').then((mod) =>
      mod.ensurePracticalTasks({ db }),
    );
    await import('@/modules/skills/service').then((mod) =>
      mod.ensurePracticalTasks({ db }),
    );
    const rows = await db.select().from(schema.practicalTasks);
    expect(rows.length).toBe(definitions.length);
    const first = definitions.find((entry) => entry.id === TASK_ID)!;
    const row = rows.find((entry) => entry.id === TASK_ID);
    expect(row?.title).toEqual(first.title);
    expect(row?.instructions).toEqual(first.instructions);
    expect(row?.rubric).toEqual(first.markingList);
  });

  it('validates evidence, notes, declaration, ownership and project link', async () => {
    const images = await createEvidenceImages(db, storage, learner.id, 2);
    const oneImage = await createEvidenceImages(db, storage, learner.id, 1);
    const otherImages = await createEvidenceImages(
      db,
      storage,
      otherLearner.id,
      2,
    );
    const video = await createEvidenceVideo(db, storage, otherLearner.id);
    const ownVideo = await createEvidenceVideo(db, storage, learner.id);
    const otherProjectId = (
      await db
        .insert(schema.projects)
        .values({
          id: crypto.randomUUID(),
          userId: otherLearner.id,
          title: 'Other user project',
          categorySlug: 'automotive',
        })
        .returning({ id: schema.projects.id })
    )[0]!.id;

    await expect(
      submitPractical(
        learner.id,
        TASK_ID,
        {
          uploadIds: images,
          notes: '   ',
          ownWorkConfirmed: true,
        },
        { db },
      ),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      submitPractical(
        learner.id,
        TASK_ID,
        {
          uploadIds: images,
          notes: LEARNER_TYRE_NOTES,
          ownWorkConfirmed: false,
        },
        { db },
      ),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      submitPractical(
        learner.id,
        TASK_ID,
        {
          uploadIds: oneImage,
          notes: LEARNER_TYRE_NOTES,
          ownWorkConfirmed: true,
        },
        { db },
      ),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      submitPractical(
        learner.id,
        TASK_ID,
        {
          uploadIds: [images[0]!, images[0]!],
          notes: LEARNER_TYRE_NOTES,
          ownWorkConfirmed: true,
        },
        { db },
      ),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      submitPractical(
        learner.id,
        TASK_ID,
        {
          uploadIds: [images[0]!, ownVideo],
          notes: LEARNER_TYRE_NOTES,
          ownWorkConfirmed: true,
        },
        { db },
      ),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      submitPractical(
        learner.id,
        TASK_ID,
        {
          uploadIds: otherImages,
          notes: LEARNER_TYRE_NOTES,
          ownWorkConfirmed: true,
        },
        { db },
      ),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      submitPractical(
        learner.id,
        TASK_ID,
        {
          uploadIds: images,
          notes: LEARNER_TYRE_NOTES,
          projectId: otherProjectId,
          ownWorkConfirmed: true,
        },
        { db },
      ),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      submitPractical(
        learner.id,
        'missing-task-id',
        {
          uploadIds: images,
          notes: LEARNER_TYRE_NOTES,
          ownWorkConfirmed: true,
        },
        { db },
      ),
    ).rejects.toMatchObject({ status: 404 });

    const videoSubmission = await submitPractical(
      otherLearner.id,
      TASK_ID,
      {
        uploadIds: [video],
        notes:
          'Short walk-around video of the front-left wheel on my 2016 Hyundai Elantra. The sidewall shows 205/55 R16 91V and the DOT code ends 2319.',
        ownWorkConfirmed: true,
        locale: 'ar',
      },
      { db },
    );
    expect(videoSubmission.status).toBe('submitted');
    expect(videoSubmission.locale).toBe('ar');
    expect(videoSubmission.uploadIds).toEqual([video]);

    const valid = await submitPractical(
      learner.id,
      TASK_ID,
      {
        uploadIds: images,
        notes:
          'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V: 205 mm wide, sidewall 55% of the width, radial, fits a 16-inch rim, load index 91, speed rating V. The DOT code ends 2319, so it was made in week 23 of 2019.',
        ownWorkConfirmed: true,
      },
      { db },
    );
    expect(valid.status).toBe('submitted');
    expect(valid.uploadIds).toEqual(images);
    expect(valid.projectId).toBeNull();
    expect(valid.ownWorkConfirmedAt).toBeTruthy();
    expect('precheck' in valid).toBe(false);
    const [row] = await db
      .select()
      .from(schema.practicalSubmissions)
      .where(eq(schema.practicalSubmissions.id, valid.id));
    expect(row?.ownWorkConfirmedAt).toBeInstanceOf(Date);
    expect(row?.locale).toBe('en');
  });

  it('limits submissions to 10 per user per day with the skills-submit key', async () => {
    const images = await createEvidenceImages(db, storage, learner.id, 2);
    const automotive = listPracticalDefinitions().filter(
      (entry) => entry.field === 'automotive',
    );
    expect(automotive.length).toBeGreaterThanOrEqual(11);
    for (const task of automotive.slice(0, 10)) {
      const result = await submitPractical(
        learner.id,
        task.id,
        {
          uploadIds: images,
          notes: LEARNER_TYRE_NOTES,
          ownWorkConfirmed: true,
        },
        { db },
      );
      expect(result.status).toBe('submitted');
    }
    await expect(
      submitPractical(
        learner.id,
        automotive[10]!.id,
        {
          uploadIds: images,
          notes: LEARNER_TYRE_NOTES,
          ownWorkConfirmed: true,
        },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'rate_limited', status: 429 });
    const [row] = await db
      .select()
      .from(schema.rateLimits)
      .where(
        eq(schema.rateLimits.key, `skills-submit:${learner.id}`),
      );
    expect(row).toBeDefined();
    expect(row?.count).toBeGreaterThanOrEqual(10);
  });

  it('refuses a second open submission, allows resubmission after return or withdrawal, and refuses after approval', async () => {
    const images = await createEvidenceImages(db, storage, learner.id, 2);
    const payload = {
      uploadIds: images,
      notes: LEARNER_TYRE_NOTES,
      ownWorkConfirmed: true,
    };
    const first = await submitPractical(learner.id, TASK_ID, payload, { db });
    await expect(
      submitPractical(learner.id, TASK_ID, payload, { db }),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    await decideSubmission(
      reviewer.id,
      first.id,
      {
        decision: 'returned',
        feedback:
          'The date code is cut off at the right edge of the close-up. Retake it so all four digits can be read.',
      },
      { db },
    );
    const second = await submitPractical(learner.id, TASK_ID, payload, { db });
    expect(second.id).not.toBe(first.id);

    const marking = listPracticalDefinitions()
      .find((entry) => entry.id === TASK_ID)!
      .markingList.en.map((_, index) => ({ index, result: 'met' as const }));
    await decideSubmission(
      reviewer.id,
      second.id,
      {
        decision: 'approved',
        marking,
        feedback: null,
      },
      { db },
    );
    await expect(
      submitPractical(learner.id, TASK_ID, payload, { db }),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });
  });

  it('guards two simultaneous submissions with the partial unique index', async () => {
    const images = await createEvidenceImages(db, storage, learner.id, 2);
    const payload = {
      uploadIds: images,
      notes: LEARNER_TYRE_NOTES,
      ownWorkConfirmed: true,
    };
    const results = await Promise.allSettled([
      submitPractical(learner.id, TASK_ID, payload, { db }),
      submitPractical(learner.id, TASK_ID, payload, { db }),
    ]);
    const fulfilled = results.filter((entry) => entry.status === 'fulfilled');
    const rejected = results.filter((entry) => entry.status === 'rejected');
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    const reason = (rejected[0] as PromiseRejectedResult).reason as {
      status?: number;
      code?: string;
    };
    expect(reason.status).toBe(409);
    expect(reason.code).toBe('conflict');
    const rows = await db
      .select()
      .from(schema.practicalSubmissions)
      .where(
        and(
          eq(schema.practicalSubmissions.userId, learner.id),
          eq(schema.practicalSubmissions.taskId, TASK_ID),
        ),
      );
    expect(rows).toHaveLength(1);
  });

  it('runs the AI pre-check job, stores a concrete pre-check for reviewers, and hides it from the learner and APIs', async () => {
    const images = await createEvidenceImages(db, storage, learner.id, 2);
    const submission = await submitPractical(
      learner.id,
      TASK_ID,
      {
        uploadIds: images,
        notes:
          'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V: 205 mm wide, sidewall 55% of the width, radial, fits a 16-inch rim, load index 91, speed rating V. The DOT code ends 2319, so it was made in week 23 of 2019.',
        ownWorkConfirmed: true,
      },
      { db },
    );
    const jobs = await db
      .select()
      .from(schema.jobs)
      .where(
        and(
          eq(schema.jobs.userId, learner.id),
          eq(schema.jobs.type, 'skills.precheck'),
        ),
      );
    expect(jobs).toHaveLength(1);
    expect(jobs[0]?.status).toBe('queued');

    const ai = createAi({ db });
    const handle = {
      jobId: jobs[0]!.id,
      userId: learner.id,
      setProgress: async () => undefined,
    };
    const result = await runSkillsPrecheckJob(
      { submissionId: submission.id },
      handle,
      { db, storage, ai },
    );
    expect(result.available).toBe(true);
    const [row] = await db
      .select({ precheck: schema.practicalSubmissions.precheck })
      .from(schema.practicalSubmissions)
      .where(eq(schema.practicalSubmissions.id, submission.id));
    const precheckText = JSON.stringify(row?.precheck);
    expect(precheckText).toContain('205/55 R16 91V');
    expect(precheckText).toContain('2319');
    expect(precheckText.toLowerCase()).toContain('front-left wheel');

    const learnerView = await getLearnerSubmission(
      learner.id,
      submission.id,
      { db },
    );
    expect('precheck' in learnerView).toBe(false);
    expect(JSON.stringify(learnerView)).not.toContain('precheck');

    const reviewView = await getReviewSubmission(submission.id, { db });
    expect(reviewView.precheck?.summary).toContain('2319');

    const getRoute = createPracticalSubmissionsGetRoute({
      db,
      getSession: async () => makeSkillsSessionUser(learner),
    });
    const response = await getRoute(
      new Request(
        `${ORIGIN}/api/practical/${TASK_ID}/submissions?submissionId=${submission.id}`,
      ),
      { params: Promise.resolve({ id: TASK_ID }) },
    );
    expect(response.status).toBe(200);
    const bodyText = await response.text();
    expect(bodyText).not.toContain('"precheck"');
    expect(bodyText).not.toContain('front-left wheel');
  });

  it('leaves the pre-check out over the hourly limit, without a failed job', async () => {
    const images = await createEvidenceImages(db, storage, learner.id, 2);
    const submission = await submitPractical(
      learner.id,
      TASK_ID,
      { uploadIds: images, notes: LEARNER_TYRE_NOTES, ownWorkConfirmed: true },
      { db },
    );
    const windowMs = SKILLS_PRECHECK_RATE_WINDOW_SECONDS * 1000;
    const start = Math.floor(Date.now() / windowMs) * windowMs;
    for (const windowStart of [start, start + windowMs]) {
      await db.insert(schema.rateLimits).values({
        key: getSkillsPrecheckRateLimitKey(learner.id),
        windowStart: new Date(windowStart),
        count: SKILLS_PRECHECK_RATE_LIMIT,
      });
    }
    await expect(
      runSkillsPrecheckJob(
        { submissionId: submission.id },
        {
          jobId: crypto.randomUUID(),
          userId: learner.id,
          setProgress: async () => undefined,
        },
        { db, storage, ai: createAi({ db }) },
      ),
    ).resolves.toEqual({ available: false, submissionId: submission.id });
  });

  it('lets the reviewer decide when the AI pre-check fails', async () => {
    const images = await createEvidenceImages(db, storage, learner.id, 2);
    const submission = await submitPractical(
      learner.id,
      TASK_ID,
      {
        uploadIds: images,
        notes: LEARNER_TYRE_NOTES,
        ownWorkConfirmed: true,
      },
      { db },
    );
    setScriptFailure('skills.precheck', 'ai_failed');
    const ai = createAi({ db });
    const result = await runSkillsPrecheckJob(
      { submissionId: submission.id },
      {
        jobId: crypto.randomUUID(),
        userId: learner.id,
        setProgress: async () => undefined,
      },
      { db, storage, ai },
    );
    expect(result.available).toBe(false);
    const [row] = await db
      .select({ precheck: schema.practicalSubmissions.precheck })
      .from(schema.practicalSubmissions)
      .where(eq(schema.practicalSubmissions.id, submission.id));
    expect(row?.precheck).toBeNull();
    const reviewView = await getReviewSubmission(submission.id, { db });
    expect(reviewView.precheck).toBeNull();
    const marking = listPracticalDefinitions()
      .find((entry) => entry.id === TASK_ID)!
      .markingList.en.map((_, index) => ({ index, result: 'met' as const }));
    const decided = await decideSubmission(
      reviewer.id,
      submission.id,
      { decision: 'approved', marking },
      { db },
    );
    expect(decided.status).toBe('approved');
  });
});
