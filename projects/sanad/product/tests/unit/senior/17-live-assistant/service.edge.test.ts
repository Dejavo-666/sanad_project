import crypto from 'node:crypto';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { and, eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  addAssistantChangeToGuide,
  getProjectConversation,
  recordAssistantFeedback,
  sendAssistantMessage,
  setAssistantJobDepsForTests,
} from '@/modules/assistant/service';
import { saveGuideVersion } from '@/modules/guides/service';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  loadGuideFixture,
  MemoryStorage,
  makeAi,
  seedGuide,
  seedProject,
  seedUpload,
  seedUser,
} from '../../assistant/helpers';
import {
  baseAnswer,
  baseCheck,
  runAnswerJob,
  runCheckJob,
  sendAsk,
  sendCheck,
} from './helpers';

const TEST_SECRET = 'sanad-assistant-senior-service-secret-0123456789ab';

describe('senior assistant service edge cases', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
  let db: Db;
  let storage: MemoryStorage;

  beforeAll(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    db = await createTestDb();
  });

  beforeEach(async () => {
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    setAssistantJobDepsForTests(null);
    await db.delete(schema.user);
    storage = new MemoryStorage();
  });

  afterEach(() => {
    setAssistantJobDepsForTests(null);
    clearScripts();
    clearJobsRegistryForTests();
    resetAiForTests();
  });

  afterAll(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  async function seedAnswerMessage(
    userId: string,
    projectId: string,
    guideId: string,
    stepKey = 'fit_cartridge',
  ) {
    const { ai } = makeAi((input) => {
      if (input.purpose === 'assistant.answer') {
        return baseAnswer({
          problem: {
            title: 'Cartridge will not seat',
            cause: 'Pins are misaligned',
            action: 'Rotate the cartridge',
          },
          nextAction: 'Rotate the cartridge.',
        });
      }
      return {};
    });
    const sent = await sendAsk(
      db,
      storage,
      userId,
      projectId,
      'The cartridge does not sit flat.',
      guideId,
      stepKey,
      ai,
    );
    return runAnswerJob(
      db,
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guideId,
    );
  }

  it('answers 404 when another user reads, asks, gives feedback or adds to the guide on a project', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const projectA = await seedProject(db, userA);
    const guideA = await seedGuide(db, projectA);
    const answer = await seedAnswerMessage(userA, projectA, guideA.id);
    const { ai } = makeAi(() => baseAnswer());

    const settled = await Promise.allSettled([
      getProjectConversation(userB, projectA, { db }),
      sendAssistantMessage(
        userB,
        projectA,
        { text: 'Show me anything', locale: 'en' },
        { db, ai, storage },
      ),
      recordAssistantFeedback(
        userB,
        projectA,
        { messageId: answer.id, helpful: true },
        { db },
      ),
      addAssistantChangeToGuide(
        userB,
        projectA,
        { messageId: answer.id, kind: 'extra_step' },
        { db },
      ),
    ]);
    for (const result of settled) {
      expect(result.status).toBe('rejected');
      if (result.status === 'rejected') {
        expect(result.reason).toMatchObject({ code: 'not_found', status: 404 });
      }
    }
    const guideRows = await db
      .select()
      .from(schema.guides)
      .where(eq(schema.guides.projectId, projectA));
    expect(guideRows).toHaveLength(1);
  });

  it('does not accept another project message id even on the caller own project', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const projectA = await seedProject(db, userA);
    const projectB = await seedProject(db, userB);
    const guideA = await seedGuide(db, projectA);
    await seedGuide(db, projectB);
    await getProjectConversation(userB, projectB, { db });
    const answer = await seedAnswerMessage(userA, projectA, guideA.id);

    await expect(
      recordAssistantFeedback(
        userB,
        projectB,
        { messageId: answer.id, helpful: true },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      addAssistantChangeToGuide(
        userB,
        projectB,
        { messageId: answer.id, kind: 'extra_step' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('refuses an upload owned by another user and attaches nothing', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const projectA = await seedProject(db, userA);
    const otherUploadId = await seedUpload(db, storage, userB);
    const { ai } = makeAi(() => baseAnswer());
    await expect(
      sendAssistantMessage(
        userA,
        projectA,
        {
          text: 'Is this right?',
          uploadIds: [otherUploadId],
          mode: 'answer',
          locale: 'en',
        },
        { db, ai, storage },
      ),
    ).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
      details: { detail: 'upload_not_found' },
    });
    const links = await db
      .select()
      .from(schema.projectUploads)
      .where(eq(schema.projectUploads.projectId, projectA));
    expect(links).toEqual([]);
    const messages = await db.select().from(schema.messages);
    expect(messages).toEqual([]);
  });

  it('rejects empty, too long, too many file and no-photo check messages', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const { ai } = makeAi(() => baseAnswer());
    const documentId = await seedUpload(db, storage, userId, {
      kind: 'document',
    });
    await expect(
      sendAssistantMessage(
        userId,
        projectId,
        { text: '   ', locale: 'en' },
        { db, ai, storage },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'empty_message' },
    });
    await expect(
      sendAssistantMessage(
        userId,
        projectId,
        { text: 'x'.repeat(4001), locale: 'en' },
        { db, ai, storage },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'message_too_long' },
    });
    await expect(
      sendAssistantMessage(
        userId,
        projectId,
        {
          text: 'Check this',
          uploadIds: Array.from({ length: 7 }, (_, i) => `upload-${i}`),
          locale: 'en',
        },
        { db, ai, storage },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'too_many_files' },
    });
    await expect(
      sendAssistantMessage(
        userId,
        projectId,
        { text: 'Check this', mode: 'check', locale: 'en' },
        { db, ai, storage },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'photo_required' },
    });
    await expect(
      sendAssistantMessage(
        userId,
        projectId,
        {
          text: 'Check this',
          mode: 'check',
          uploadIds: [documentId],
          locale: 'en',
        },
        { db, ai, storage },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'photo_required' },
    });
  });

  it('starts only one answer when two asks arrive together on the same project', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const { ai } = makeAi(() => baseAnswer());
    const settled = await Promise.allSettled([
      sendAssistantMessage(
        userId,
        projectId,
        {
          text: 'What should I check now?',
          stepKey: 'fit_cartridge',
          guideId: guide.id,
          mode: 'answer',
          locale: 'en',
        },
        { db, ai, storage },
      ),
      sendAssistantMessage(
        userId,
        projectId,
        {
          text: 'What should I do next?',
          stepKey: 'fit_cartridge',
          guideId: guide.id,
          mode: 'answer',
          locale: 'en',
        },
        { db, ai, storage },
      ),
    ]);
    expect(settled.filter((item) => item.status === 'fulfilled')).toHaveLength(
      1,
    );
    const rejected = settled.find((item) => item.status === 'rejected');
    expect(rejected && rejected.status === 'rejected' ? rejected.reason : null)
      .toMatchObject({ code: 'conflict', status: 409 });
    const conversation = await getProjectConversation(userId, projectId, {
      db,
    });
    expect(conversation.messages).toHaveLength(1);
    const jobRows = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.projectId, projectId));
    expect(jobRows).toHaveLength(1);
  });

  it('creates only one conversation when two calls open it at the same time', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const [first, second] = await Promise.all([
      getProjectConversation(userId, projectId, { db }),
      getProjectConversation(userId, projectId, { db }),
    ]);
    expect(second.id).toBe(first.id);
    const rows = await db
      .select()
      .from(schema.conversations)
      .where(eq(schema.conversations.projectId, projectId));
    expect(rows).toHaveLength(1);
  });

  it('does not add a second guide version when the same message is added twice in a row', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const answer = await seedAnswerMessage(userId, projectId, guide.id);
    const first = await addAssistantChangeToGuide(
      userId,
      projectId,
      { messageId: answer.id, kind: 'extra_step' },
      { db },
    );
    const second = await addAssistantChangeToGuide(
      userId,
      projectId,
      { messageId: answer.id, kind: 'extra_step' },
      { db },
    );
    expect(first.alreadyAdded).toBe(false);
    expect(second.alreadyAdded).toBe(true);
    expect(second.guideId).toBe(first.guideId);
    expect(second.version).toBe(first.version);
    const rows = await db
      .select()
      .from(schema.guides)
      .where(eq(schema.guides.projectId, projectId));
    expect(rows).toHaveLength(2);
  });

  it('adds a message to the guide only once when two add requests arrive together', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const answer = await seedAnswerMessage(userId, projectId, guide.id);
    const settled = await Promise.allSettled([
      addAssistantChangeToGuide(
        userId,
        projectId,
        { messageId: answer.id, kind: 'extra_step' },
        { db },
      ),
      addAssistantChangeToGuide(
        userId,
        projectId,
        { messageId: answer.id, kind: 'extra_step' },
        { db },
      ),
    ]);
    expect(settled.map((item) => item.status)).toEqual([
      'fulfilled',
      'fulfilled',
    ]);
    const rows = await db
      .select()
      .from(schema.guides)
      .where(eq(schema.guides.projectId, projectId));
    expect(rows.map((row) => row.version).sort()).toEqual([1, 2]);
    if (
      settled[0].status === 'fulfilled' &&
      settled[1].status === 'fulfilled'
    ) {
      expect(settled[0].value.guideId).toBe(settled[1].value.guideId);
      expect(
        [settled[0].value, settled[1].value].filter(
          (item) => item.alreadyAdded,
        ),
      ).toHaveLength(1);
    }
  });

  it('logs one problem and one solution event when the same Yes feedback is sent twice', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const answer = await seedAnswerMessage(userId, projectId, guide.id);
    await recordAssistantFeedback(
      userId,
      projectId,
      { messageId: answer.id, helpful: true },
      { db },
    );
    await recordAssistantFeedback(
      userId,
      projectId,
      { messageId: answer.id, helpful: true },
      { db },
    );
    const events = await db
      .select()
      .from(schema.projectEvents)
      .where(eq(schema.projectEvents.projectId, projectId));
    expect(events.filter((event) => event.type === 'problem')).toHaveLength(1);
    expect(events.filter((event) => event.type === 'solution')).toHaveLength(1);
  });

  it('logs check feedback events with the required problem and solution data shape', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const uploadId = await seedUpload(db, storage, userId);
    const { ai } = makeAi(() =>
      baseCheck({
        decision: 'check_first',
        incorrect: [
          {
            what: 'Seal is twisted',
            why: 'The rubber seal is not flat',
            fix: 'Straighten the seal',
          },
        ],
      }),
    );
    const sent = await sendCheck(
      db,
      storage,
      userId,
      projectId,
      {
        uploadIds: [uploadId],
        guideId: guide.id,
        stepKey: 'fit_cartridge',
      },
      ai,
    );
    const check = await runCheckJob(
      db,
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    const result = await recordAssistantFeedback(
      userId,
      projectId,
      { messageId: check.id, helpful: true },
      { db },
    );
    expect(result.ok).toBe(true);
    const events = await db
      .select()
      .from(schema.projectEvents)
      .where(eq(schema.projectEvents.projectId, projectId));
    const expected = {
      stepKey: 'fit_cartridge',
      title: 'Seal is twisted',
      cause: 'The rubber seal is not flat',
      action: 'Straighten the seal',
    };
    expect(events.find((event) => event.type === 'problem')?.data).toEqual(
      expected,
    );
    expect(events.find((event) => event.type === 'solution')?.data).toEqual(
      expected,
    );
  });

  it('adds a correction to the guide from a check that reports only missing items', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const uploadId = await seedUpload(db, storage, userId);
    const { ai } = makeAi(() =>
      baseCheck({
        decision: 'check_first',
        decisionReason: 'The retaining nut is not fitted yet.',
        missing: ['The retaining nut is not fitted yet'],
      }),
    );
    const sent = await sendCheck(
      db,
      storage,
      userId,
      projectId,
      {
        uploadIds: [uploadId],
        guideId: guide.id,
        stepKey: 'fit_cartridge',
      },
      ai,
    );
    const check = await runCheckJob(
      db,
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    const added = await addAssistantChangeToGuide(
      userId,
      projectId,
      { messageId: check.id, kind: 'correction' },
      { db },
    );
    expect(added.version).toBe(2);
    expect(added.change?.kind).toBe('correction');
    expect(added.change?.instructions.length ?? 0).toBeGreaterThan(0);
  });

  it('keeps progress and checklist ticks only for unchanged steps, tools and materials', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const oldGuide = await seedGuide(db, projectId);
    const modified = structuredClone(loadGuideFixture('plumbing.en.json'));
    expect(modified.steps.length).toBeGreaterThan(1);
    const unchangedStep = modified.steps[0]!;
    const changedStep = modified.steps[1]!;
    expect(modified.tools.length).toBeGreaterThan(1);
    const changedTool = modified.tools[0]!;
    const unchangedTool = modified.tools[1]!;
    expect(modified.materials.length).toBeGreaterThan(0);
    const unchangedMaterial = modified.materials[0]!;
    changedStep.instructions.push('A new instruction added by the assistant.');
    changedTool.name = `${changedTool.name} (updated)`;

    const now = new Date();
    await db.insert(schema.guideProgress).values([
      {
        id: crypto.randomUUID(),
        projectId,
        guideId: oldGuide.id,
        stepKey: unchangedStep.key,
        status: 'done',
        note: 'Kept progress',
        completedAt: now,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: crypto.randomUUID(),
        projectId,
        guideId: oldGuide.id,
        stepKey: changedStep.key,
        status: 'done',
        note: 'Dropped progress',
        completedAt: now,
        createdAt: now,
        updatedAt: now,
      },
    ]);
    await db.insert(schema.checklistItems).values([
      {
        id: crypto.randomUUID(),
        projectId,
        guideId: oldGuide.id,
        kind: 'tool',
        itemKey: changedTool.key,
        checked: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: crypto.randomUUID(),
        projectId,
        guideId: oldGuide.id,
        kind: 'tool',
        itemKey: unchangedTool.key,
        checked: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: crypto.randomUUID(),
        projectId,
        guideId: oldGuide.id,
        kind: 'material',
        itemKey: unchangedMaterial.key,
        checked: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: crypto.randomUUID(),
        projectId,
        guideId: oldGuide.id,
        kind: 'inspection',
        itemKey: unchangedStep.key,
        checked: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: crypto.randomUUID(),
        projectId,
        guideId: oldGuide.id,
        kind: 'inspection',
        itemKey: changedStep.key,
        checked: true,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    const saved = await saveGuideVersion(projectId, modified, 'keep progress', {
      db,
      locale: 'en',
      riskLevel: 'low',
      checks: {},
      keepProgress: true,
    });
    const progress = await db
      .select()
      .from(schema.guideProgress)
      .where(
        and(
          eq(schema.guideProgress.projectId, projectId),
          eq(schema.guideProgress.guideId, saved.id),
        ),
      );
    expect(progress.map((row) => row.stepKey)).toEqual([unchangedStep.key]);
    expect(progress[0]?.note).toBe('Kept progress');

    const checklist = await db
      .select()
      .from(schema.checklistItems)
      .where(
        and(
          eq(schema.checklistItems.projectId, projectId),
          eq(schema.checklistItems.guideId, saved.id),
        ),
      );
    const kept = new Set(
      checklist.map((row) => `${row.kind}:${row.itemKey}:${row.checked}`),
    );
    expect(kept.has(`tool:${unchangedTool.key}:true`)).toBe(true);
    expect(kept.has(`tool:${changedTool.key}:true`)).toBe(false);
    expect(kept.has(`material:${unchangedMaterial.key}:true`)).toBe(true);
    expect(kept.has(`inspection:${unchangedStep.key}:true`)).toBe(true);
    expect(kept.has(`inspection:${changedStep.key}:true`)).toBe(false);
  });

  it('keeps the project active guide id pointing at the guide added from a message', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const answer = await seedAnswerMessage(userId, projectId, guide.id);
    const added = await addAssistantChangeToGuide(
      userId,
      projectId,
      { messageId: answer.id, kind: 'extra_step' },
      { db },
    );
    const [projectRow] = await db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.id, projectId));
    expect(projectRow?.activeGuideId).toBe(added.guideId);
    const events = await db
      .select()
      .from(schema.projectEvents)
      .where(eq(schema.projectEvents.projectId, projectId));
    expect(
      events.some((event) => event.type === 'guide_created'),
    ).toBe(true);
  });
});
