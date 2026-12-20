import crypto from 'node:crypto';
import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  decideSubmission,
  getLearnerSubmission,
  getReviewSubmission,
  parseStoredPrecheck,
  runSkillsPrecheckJob,
  submitPractical,
} from '@/modules/skills/service';
import type { SkillsPrecheck } from '@/modules/skills/types';
import {
  clearScripts,
  createAi,
  registerScript,
  setScriptFailure,
} from '@/server/ai';
import { UNTRUSTED_CONTENT_RULE } from '@/server/ai/prompts';
import {
  createRealImages,
  createTestStorage,
  markingFor,
  restoreEnv,
  saveEnv,
  seedSkillsUser,
  setupScriptedEnv,
  tasksForField,
  type SavedEnv,
} from './helpers';

type CapturedInput = {
  system?: string;
  parts?: Array<{ kind: string; text?: string }>;
};

const PRECHECK_FIXTURE = JSON.parse(
  fsSync.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'ai', 'skills.precheck.json'),
    'utf8',
  ),
) as SkillsPrecheck;

const NOTES =
  'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V: 205 mm wide, sidewall 55% of the width, radial, fits a 16-inch rim, load index 91, speed rating V. The DOT code ends 2319, so it was made in week 23 of 2019.';

const ARABIC_NOTES =
  'الإطار الأمامي الأيسر في سيارتي هيونداي إلنترا موديل 2016، وهي مركونة على أرض مستوية وفرامل اليد مشدودة. المقاس 205/55 R16 91V وآخر أربعة أرقام من رمز DOT هي 2319.';

describe('senior skills pre-check AI edge cases', () => {
  let db: Db;
  let storageDir: string;
  let storage: Awaited<ReturnType<typeof createTestStorage>>['storage'];
  let saved: SavedEnv;
  const automotive = tasksForField('automotive');

  beforeAll(async () => {
    saved = setupScriptedEnv();
    db = await createTestDb();
    const info = await createTestStorage();
    storageDir = info.dir;
    storage = info.storage;
  });

  afterAll(async () => {
    clearScripts();
    restoreEnv(saved);
    await fs.rm(storageDir, { recursive: true, force: true });
  });

  async function submitWithRealImages(
    userId: string,
    taskId: string,
    options: { locale?: 'en' | 'ar'; notes?: string } = {},
  ) {
    const uploadIds = await createRealImages(db, storage, userId, 2);
    return submitPractical(
      userId,
      taskId,
      {
        uploadIds,
        notes: options.notes ?? NOTES,
        ownWorkConfirmed: true,
        locale: options.locale ?? 'en',
      },
      { db },
    );
  }

  async function readPrecheck(submissionId: string): Promise<unknown> {
    const [row] = await db
      .select({ precheck: schema.practicalSubmissions.precheck })
      .from(schema.practicalSubmissions)
      .where(eq(schema.practicalSubmissions.id, submissionId));
    return row?.precheck ?? null;
  }

  it('falls back to no pre-check for malformed, empty, refusal or wrong-typed AI answers and still lets a reviewer decide', async () => {
    clearScripts();
    const learner = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const badAnswers: unknown[] = [
      'this is not json at all',
      'I cannot help with that request.',
      '',
      '{}',
      '[]',
      { ...PRECHECK_FIXTURE, summary: '' },
      { ...PRECHECK_FIXTURE, summary: 42 },
      { ...PRECHECK_FIXTURE, markingPoints: 'none' },
      { ...PRECHECK_FIXTURE, visibleEvidence: [1, null] },
    ];
    const tasks = automotive.slice(0, badAnswers.length + 1);
    const ai = createAi({ db });
    const handle = {
      jobId: crypto.randomUUID(),
      userId: learner.id,
      setProgress: async () => undefined,
    };
    for (let index = 0; index < badAnswers.length; index += 1) {
      const submission = await submitWithRealImages(
        learner.id,
        tasks[index]!.id,
      );
      registerScript('skills.precheck', () => badAnswers[index]);
      const result = await runSkillsPrecheckJob(
        { submissionId: submission.id },
        handle,
        { db, storage, ai },
      );
      expect(result.available, `variant ${index}`).toBe(false);
      expect(await readPrecheck(submission.id), `variant ${index}`).toBeNull();
      const review = await getReviewSubmission(submission.id, { db });
      expect(review.precheck).toBeNull();
    }
    const fallbackSubmission = await submitWithRealImages(
      learner.id,
      tasks[badAnswers.length]!.id,
    );
    setScriptFailure('skills.precheck', new Error('timeout'));
    const timedOut = await runSkillsPrecheckJob(
      { submissionId: fallbackSubmission.id },
      handle,
      { db, storage, ai },
    );
    expect(timedOut.available).toBe(false);
    expect(await readPrecheck(fallbackSubmission.id)).toBeNull();
    const decided = await decideSubmission(
      reviewer.id,
      fallbackSubmission.id,
      {
        decision: 'approved',
        marking: markingFor(tasks[badAnswers.length]!.id),
      },
      { db },
    );
    expect(decided.status).toBe('approved');
  });

  it('stores a schema-valid answer, strips extra fields and keeps the pre-check private to the reviewer', async () => {
    clearScripts();
    const learner = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const task = automotive[0]!;
    const submission = await submitWithRealImages(learner.id, task.id);
    registerScript('skills.precheck', () => ({
      ...PRECHECK_FIXTURE,
      extraField: 'must not be stored',
      markingPoints: PRECHECK_FIXTURE.markingPoints.map((point) => ({
        ...point,
        extraPoint: true,
      })),
    }));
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
    expect(result.available).toBe(true);
    const stored = (await readPrecheck(submission.id)) as Record<string, unknown>;
    expect(stored.summary).toContain('205/55 R16 91V');
    expect(stored).not.toHaveProperty('extraField');
    expect(
      (stored.markingPoints as Array<Record<string, unknown>>)[0],
    ).not.toHaveProperty('extraPoint');

    const review = await getReviewSubmission(submission.id, { db });
    expect(review.precheck?.summary).toContain('2319');
    expect(JSON.stringify(review.precheck)).toContain('front-left wheel');
    const learnerView = await getLearnerSubmission(learner.id, submission.id, { db });
    expect('precheck' in learnerView).toBe(false);
    expect(JSON.stringify(learnerView)).not.toContain('The close-up shows the sidewall');
  });

  it('returns no pre-check without calling the AI when no AI key is available', async () => {
    clearScripts();
    const learner = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const task = automotive[2]!;
    const submission = await submitWithRealImages(learner.id, task.id);
    const scriptedEnv = saveEnv();
    try {
      process.env.AI_PROVIDER = 'gemini';
      delete process.env.GEMINI_API_KEY;
      resetEnvForTests();
      registerScript('skills.precheck', () => {
        throw new Error('AI should not be called when unavailable.');
      });
      const result = await runSkillsPrecheckJob(
        { submissionId: submission.id },
        {
          jobId: crypto.randomUUID(),
          userId: learner.id,
          setProgress: async () => undefined,
        },
        { db, storage },
      );
      expect(result.available).toBe(false);
      expect(await readPrecheck(submission.id)).toBeNull();
      const calls = await db
        .select({ id: schema.aiCalls.id })
        .from(schema.aiCalls)
        .where(eq(schema.aiCalls.userId, learner.id));
      expect(calls).toHaveLength(0);
      const decided = await decideSubmission(
        reviewer.id,
        submission.id,
        { decision: 'returned', feedback: 'The photo is blurred, retake it closer.' },
        { db },
      );
      expect(decided.status).toBe('returned');
    } finally {
      restoreEnv(scriptedEnv);
    }
  });

  it('skips a submission already decided and discards the pre-check if a decision arrives during the AI call', async () => {
    clearScripts();
    const learner = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const already = await submitWithRealImages(learner.id, automotive[3]!.id);
    await decideSubmission(
      reviewer.id,
      already.id,
      {
        decision: 'returned',
        feedback: 'The sidewall is too far away to read the DOT date code.',
      },
      { db },
    );
    let calls = 0;
    registerScript('skills.precheck', () => {
      calls += 1;
      return PRECHECK_FIXTURE;
    });
    const ai = createAi({ db });
    const handle = {
      jobId: crypto.randomUUID(),
      userId: learner.id,
      setProgress: async () => undefined,
    };
    const skipped = await runSkillsPrecheckJob(
      { submissionId: already.id },
      handle,
      { db, storage, ai },
    );
    expect(skipped.available).toBe(false);
    expect(calls).toBe(0);
    expect(await readPrecheck(already.id)).toBeNull();

    const racing = await submitWithRealImages(learner.id, automotive[4]!.id);
    const racingSubmissionId = racing.id;
    registerScript('skills.precheck', async () => {
      calls += 1;
      await decideSubmission(
        reviewer.id,
        racingSubmissionId,
        {
          decision: 'returned',
          feedback: 'The DOT code is cut off at the right edge of the photo.',
        },
        { db },
      );
      return PRECHECK_FIXTURE;
    });
    const discarded = await runSkillsPrecheckJob(
      { submissionId: racing.id },
      handle,
      { db, storage, ai },
    );
    expect(discarded.available).toBe(false);
    expect(calls).toBe(1);
    expect(await readPrecheck(racing.id)).toBeNull();
    expect((await getReviewSubmission(racing.id, { db })).status).toBe('returned');
  });

  it('gives the AI the shared safety line, the adult learner guidance and the Arabic task, markings and notes', async () => {
    clearScripts();
    const learner = await seedSkillsUser(db, { locale: 'ar' });
    const task = automotive[0]!;
    const submission = await submitWithRealImages(learner.id, task.id, {
      locale: 'ar',
      notes: ARABIC_NOTES,
    });
    const capture: { value: CapturedInput | null } = { value: null };
    registerScript('skills.precheck', (input) => {
      capture.value = input as unknown as CapturedInput;
      return PRECHECK_FIXTURE;
    });
    const result = await runSkillsPrecheckJob(
      { submissionId: submission.id },
      {
        jobId: crypto.randomUUID(),
        userId: learner.id,
        setProgress: async () => undefined,
      },
      { db, storage, ai: createAi({ db }) },
    );
    expect(result.available).toBe(true);
    const captured = capture.value;
    if (!captured) throw new Error('The AI input was not captured.');
    const system = captured.system ?? '';
    expect(system).toContain(UNTRUSTED_CONTENT_RULE);
    expect(system.toLowerCase()).toContain('capable adult');
    expect(system.toLowerCase()).toContain('axle stand');
    expect(system.toLowerCase()).toContain('modern standard arabic');
    expect(system.toLowerCase()).not.toContain('ask an adult');
    const parts = captured.parts ?? [];
    const imageParts = parts.filter((part) => part.kind === 'image');
    expect(imageParts).toHaveLength(2);
    const text = parts
      .filter((part) => part.kind === 'text')
      .map((part) => part.text ?? '')
      .join('\n');
    expect(text).toContain('Locale: ar');
    expect(text).toContain(task.title.ar);
    expect(text).toContain(task.markingList.ar[0]!);
    expect(text).toContain(ARABIC_NOTES);
  });

  it('parses stored pre-checks strictly and ignores invalid stored shapes', () => {
    expect(parseStoredPrecheck(null)).toBeNull();
    expect(parseStoredPrecheck(undefined)).toBeNull();
    expect(parseStoredPrecheck({})).toBeNull();
    expect(parseStoredPrecheck('text')).toBeNull();
    expect(
      parseStoredPrecheck({ ...PRECHECK_FIXTURE, doubts: 'not an array' }),
    ).toBeNull();
    expect(
      parseStoredPrecheck({
        ...PRECHECK_FIXTURE,
        markingPoints: [{ index: 'zero', visible: 'yes', note: 1 }],
      }),
    ).toBeNull();
    const parsed = parseStoredPrecheck(PRECHECK_FIXTURE);
    expect(parsed?.summary).toBe(PRECHECK_FIXTURE.summary);
    expect(parsed?.hazards).toEqual([]);
  });
});
