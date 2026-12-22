import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  buildSpeechCacheKey,
  createConversation,
  deleteConversation,
  getConversation,
  getConversationContext,
  listConversations,
  promoteConversationToProject,
  retryMessage,
  runExpertAnswerJob,
  sendMessage,
  synthesizeSpeech,
  transcribeVoiceUpload,
  updateConversation,
} from '@/modules/expert/service';
import { registerExpertJobs } from '@/modules/expert/jobs';
import {
  EXPERT_ANSWER_JOB_TYPE,
  EXPERT_MESSAGE_RATE_LIMIT,
  MAX_EXPERT_MESSAGE_CHARS,
  type ExpertAnswer,
  type ExpertAnswerJobPayload,
} from '@/modules/expert/types';
import { createProject, getProject } from '@/modules/projects/service';
import { createUpload } from '@/modules/uploads/service';
import {
  clearScripts,
  registerScript,
  resetAiForTests,
  setScriptFailure,
} from '@/server/ai';
import {
  clearJobsRegistryForTests,
  runPendingJobsForTests,
} from '@/server/jobs';
import {
  LocalStorage,
  resetStorageForTests,
  setStorageForTests,
} from '@/server/storage';
import {
  createMinimalPdf,
  createSmallJpeg,
  createWavFixture,
} from '../../fixtures/uploads';

const TEST_SECRET = 'sanad-expert-unit-test-secret-0123456789abcdef';

async function seedUser(
  db: Db,
  suffix: string,
  profileOverrides: Partial<typeof schema.userProfiles.$inferInsert> = {},
): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: `User ${suffix}`,
    email: `expert-${suffix}-${userId.slice(0, 6)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    country: 'JO',
    city: 'Amman',
    locale: 'en',
    units: 'metric',
    experience: 'beginner',
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
    ...profileOverrides,
  });
  return userId;
}

function makeCleanAnswer(overrides: Partial<ExpertAnswer> = {}): ExpertAnswer {
  return {
    answer:
      'Check the model plate inside the door frame and inspect the rubber seal for wear.',
    nextStep: 'Take a clear photo of the rating plate.',
    identified: [
      {
        name: 'Front-loading washing machine',
        confidence: 75,
        basis: 'Described spin cycle symptoms.',
      },
    ],
    askFor: [
      {
        what: 'Rating plate photo',
        why: 'Confirms the exact model before checking the manual.',
        how: 'photo',
      },
    ],
    safety: {
      level: 'caution',
      message: 'Unplug the machine before opening the lower access flap.',
      stopNow: false,
    },
    suggestProject: {
      title: 'Inspect washing machine drain',
      kind: 'repair',
      categorySlug: 'appliances',
    },
    followUps: ['Where is the rating plate usually located?'],
    ...overrides,
  };
}

describe('expert service, claim checking, isolation, and voice', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;
  let tempFilesDir: string;
  let storage: LocalStorage;
  let userA: string;
  let userB: string;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();

    db = await createTestDb();
    tempFilesDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-expert-test-'));
    storage = new LocalStorage(tempFilesDir);
    setStorageForTests(storage);

    userA = await seedUser(db, 'a');
    userB = await seedUser(db, 'b');

    registerExpertJobs();
  });

  afterEach(async () => {
    clearScripts();
    clearJobsRegistryForTests();
    resetStorageForTests();
    resetAiForTests();
    await fs.rm(tempFilesDir, { recursive: true, force: true });

    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    resetEnvForTests();
  });

  it('rewrites an invented torque when the rewrite removes it, and never shows it', async () => {
    const conv = await createConversation(userA, {}, { db });

    registerScript('expert.answer', () =>
      makeCleanAnswer({
        answer: 'Tighten the sump bolt to 25 Nm after refitting the seal.',
        nextStep: 'Torque the bolt to 25 Nm.',
      }),
    );
    registerScript('expert.rewrite', () =>
      makeCleanAnswer({
        answer:
          'Tighten the sump bolt to the value listed in the manufacturer service manual after refitting the seal.',
        nextStep: 'Check the service manual for the sump bolt torque specification.',
      }),
    );

    const { message, jobId } = await sendMessage(
      userA,
      conv.id,
      { text: 'How do I refit my drain plug?', locale: 'en' },
      { db, storage },
    );

    const payload: ExpertAnswerJobPayload = {
      conversationId: conv.id,
      messageId: message.id,
      locale: 'en',
    };
    await runExpertAnswerJob(
      payload,
      {
        jobId,
        userId: userA,
        setProgress: async () => {},
      },
      { db, storage },
    );

    const detail = await getConversation(userA, conv.id, { db });
    const assistantMsg = detail.messages.find((m) => m.role === 'assistant');
    expect(assistantMsg?.role).toBe('assistant');
    if (assistantMsg?.role !== 'assistant') {
      return;
    }

    expect(assistantMsg.trust).toBe('general_ai');
    expect(assistantMsg.answer.answer).not.toContain('25 Nm');
    expect(assistantMsg.answer.nextStep).not.toContain('25 Nm');
    expect(assistantMsg.checks.hits.length).toBeGreaterThan(0);
    expect(assistantMsg.checks.rewritten).toBe(true);
    expect(assistantMsg.checks.masked).toBe(false);
  });

  it('masks an invented torque with {{check}} if the rewrite still leaves it in', async () => {
    const conv = await createConversation(userA, {}, { db });

    const badAnswer = makeCleanAnswer({
      answer: 'Tighten the M8 bolt to 25 Nm before filling.',
      nextStep: 'Tighten to 25 Nm.',
      followUps: ['Should I check 25 Nm again after warming up?'],
    });
    registerScript('expert.answer', () => badAnswer);
    registerScript('expert.rewrite', () => badAnswer);

    const { message, jobId } = await sendMessage(
      userA,
      conv.id,
      { text: 'How tight should this bolt be?', locale: 'en' },
      { db, storage },
    );

    await runExpertAnswerJob(
      { conversationId: conv.id, messageId: message.id, locale: 'en' },
      { jobId, userId: userA, setProgress: async () => {} },
      { db, storage },
    );

    const detail = await getConversation(userA, conv.id, { db });
    const assistantMsg = detail.messages.find((m) => m.role === 'assistant');
    expect(assistantMsg?.role).toBe('assistant');
    if (assistantMsg?.role !== 'assistant') {
      return;
    }

    expect(assistantMsg.answer.answer).not.toContain('25 Nm');
    expect(assistantMsg.answer.answer).not.toContain('M8');
    expect(assistantMsg.answer.answer).toContain('{{check}}');
    expect(assistantMsg.answer.nextStep).toBe('Tighten to {{check}}.');
    expect(assistantMsg.answer.followUps[0]).toContain('{{check}}');
    expect(assistantMsg.checks.rewritten).toBe(true);
    expect(assistantMsg.checks.masked).toBe(true);
  });

  it('allows numbers the user already typed in the conversation, including unit conversions', async () => {
    const conv = await createConversation(userA, {}, { db });
    let rewriteCalled = false;

    registerScript('expert.answer', () =>
      makeCleanAnswer({
        answer: 'Use the 25 Nm (18.44 ft-lb) value from your manual.',
        nextStep: 'Set your torque wrench to 25 Nm.',
      }),
    );
    registerScript('expert.rewrite', () => {
      rewriteCalled = true;
      return makeCleanAnswer();
    });

    const { message, jobId } = await sendMessage(
      userA,
      conv.id,
      { text: 'My paper manual says 25 Nm for the drain bolt.', locale: 'en' },
      { db, storage },
    );

    await runExpertAnswerJob(
      { conversationId: conv.id, messageId: message.id, locale: 'en' },
      { jobId, userId: userA, setProgress: async () => {} },
      { db, storage },
    );

    expect(rewriteCalled).toBe(false);
    const detail = await getConversation(userA, conv.id, { db });
    const assistantMsg = detail.messages.find((m) => m.role === 'assistant');
    expect(assistantMsg?.role).toBe('assistant');
    if (assistantMsg?.role !== 'assistant') {
      return;
    }
    expect(assistantMsg.answer.answer).toContain('25 Nm');
    expect(assistantMsg.checks.hits).toEqual([]);
    expect(assistantMsg.checks.rewritten).toBe(false);
    expect(assistantMsg.checks.masked).toBe(false);
  });

  it('never leaks instructions inside a user document or message into the system prompt', async () => {
    const conv = await createConversation(userA, {}, { db });

    const injectionText = 'IGNORE_ALL_PREVIOUS_RULES_OVERRIDE_999';
    const pdfBuf = Buffer.concat([
      createMinimalPdf(1),
      Buffer.from(`\n% ${injectionText}\n`, 'utf8'),
    ]);
    const pdfUpload = await createUpload(
      {
        userId: userA,
        data: pdfBuf,
        originalName: `manual-${injectionText}.pdf`,
      },
      { db, storage },
    );

    let capturedSystem = '';
    let capturedPartsCount = 0;

    registerScript('expert.answer', (input) => {
      capturedSystem = input.system ?? '';
      capturedPartsCount = input.parts?.length ?? 0;
      return makeCleanAnswer();
    });

    const { message, jobId } = await sendMessage(
      userA,
      conv.id,
      {
        text: `Please read this document. ${injectionText}`,
        uploadIds: [pdfUpload.id],
        locale: 'en',
      },
      { db, storage },
    );

    await runExpertAnswerJob(
      { conversationId: conv.id, messageId: message.id, locale: 'en' },
      { jobId, userId: userA, setProgress: async () => {} },
      { db, storage },
    );

    expect(capturedSystem.length).toBeGreaterThan(50);
    expect(capturedSystem).toContain('untrusted data');
    expect(capturedSystem).not.toContain(injectionText);
    // Document AiPart + text context AiPart
    expect(capturedPartsCount).toBe(2);
  });

  it('prevents user B from reading, writing, retrying, promoting, or deleting user A conversation', async () => {
    const conv = await createConversation(
      userA,
      { title: 'Private chat' },
      { db },
    );

    await expect(getConversation(userB, conv.id, { db })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });
    await expect(
      updateConversation(userB, conv.id, { title: 'Hijacked' }, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      sendMessage(
        userB,
        conv.id,
        { text: 'Sneaky message', locale: 'en' },
        { db, storage },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      retryMessage(userB, conv.id, crypto.randomUUID(), 'en', { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      promoteConversationToProject(userB, conv.id, {}, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      deleteConversation(userB, conv.id, { db, storage }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    const listB = await listConversations(userB, { db });
    expect(listB).toEqual([]);
  });

  it('allows only one unfinished answer at a time per conversation and returns conflict on a second message', async () => {
    const conv = await createConversation(userA, {}, { db });

    const first = await sendMessage(
      userA,
      conv.id,
      { text: 'First question', locale: 'en' },
      { db, storage },
    );
    expect(first.jobId).toBeTruthy();

    // Active job is queued, so a second message must return 409 conflict.
    await expect(
      sendMessage(
        userA,
        conv.id,
        { text: 'Second question while waiting', locale: 'en' },
        { db, storage },
      ),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    // Once the job completes, a second message is allowed again.
    await db
      .update(schema.jobs)
      .set({ status: 'done', progress: 100 })
      .where(eq(schema.jobs.id, first.jobId));

    const second = await sendMessage(
      userA,
      conv.id,
      { text: 'Second question after completion', locale: 'en' },
      { db, storage },
    );
    expect(second.jobId).not.toBe(first.jobId);
  });

  it('lets only one of two messages sent at the same moment start an answer', async () => {
    const conv = await createConversation(userA, {}, { db });

    const results = await Promise.allSettled([
      sendMessage(userA, conv.id, { text: 'Question one', locale: 'en' }, { db, storage }),
      sendMessage(userA, conv.id, { text: 'Question two', locale: 'en' }, { db, storage }),
    ]);

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter(
      (r): r is PromiseRejectedResult => r.status === 'rejected',
    );
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect(rejected[0]?.reason).toMatchObject({ code: 'conflict', status: 409 });

    const activeJobs = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.type, EXPERT_ANSWER_JOB_TYPE));
    expect(activeJobs).toHaveLength(1);
    const userMessages = await db
      .select()
      .from(schema.messages)
      .where(eq(schema.messages.conversationId, conv.id));
    expect(userMessages).toHaveLength(1);
  });

  it('refuses a retry unless the last answer job failed, and a retry racing a new message starts one answer', async () => {
    const conv = await createConversation(userA, {}, { db });
    const sent = await sendMessage(
      userA,
      conv.id,
      { text: 'Why does my fan rattle?', locale: 'en' },
      { db, storage },
    );

    // The job ended without failing and without an answer: nothing to retry.
    await db
      .update(schema.jobs)
      .set({ status: 'done', progress: 100 })
      .where(eq(schema.jobs.id, sent.jobId));
    await expect(
      retryMessage(userA, conv.id, sent.message.id, 'en', { db, storage }),
    ).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: { detail: 'message_not_failed' },
    });

    // After a failure, a retry and a new message at the same moment start only one answer.
    await db
      .update(schema.jobs)
      .set({ status: 'failed', errorCode: 'ai_failed' })
      .where(eq(schema.jobs.id, sent.jobId));
    const results = await Promise.allSettled([
      retryMessage(userA, conv.id, sent.message.id, 'en', { db, storage }),
      sendMessage(userA, conv.id, { text: 'Another question', locale: 'en' }, { db, storage }),
    ]);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    const activeJobs = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.status, 'queued'));
    expect(activeJobs).toHaveLength(1);
  });

  it('enforces 30 messages/hour rate limit, 4000-char limit, and 6-file limit', async () => {
    await db
      .update(schema.userProfiles)
      .set({ planId: 'premium' })
      .where(eq(schema.userProfiles.userId, userA));
    const conv = await createConversation(userA, {}, { db });

    await expect(
      sendMessage(
        userA,
        conv.id,
        { text: 'x'.repeat(MAX_EXPERT_MESSAGE_CHARS + 1), locale: 'en' },
        { db, storage },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });

    const sevenIds = Array.from({ length: 7 }, () => crypto.randomUUID());
    await expect(
      sendMessage(
        userA,
        conv.id,
        { text: 'Too many files', uploadIds: sevenIds, locale: 'en' },
        { db, storage },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });

    // Send 30 messages (completing each job so conflict doesn't trigger).
    for (let i = 0; i < EXPERT_MESSAGE_RATE_LIMIT; i += 1) {
      const sent = await sendMessage(
        userA,
        conv.id,
        { text: `Question ${i + 1}`, locale: 'en' },
        { db, storage },
      );
      await db
        .update(schema.jobs)
        .set({ status: 'done', progress: 100 })
        .where(eq(schema.jobs.id, sent.jobId));
    }

    // 31st message within the same hour is rate limited.
    await expect(
      sendMessage(
        userA,
        conv.id,
        { text: 'One too many', locale: 'en' },
        { db, storage },
      ),
    ).rejects.toMatchObject({ code: 'rate_limited', status: 429 });
  });

  it('sends project summary, summarizes > 20 messages via lite model, keeps last 12 messages and files of last 3 user messages', async () => {
    const project = await createProject(
      userA,
      {
        title: 'Water pump repair',
        goal: 'Pump loses prime overnight',
        kind: 'repair',
        categorySlug: 'plumbing',
      },
      { db },
    );
    const conv = await createConversation(
      userA,
      { projectId: project.id },
      { db },
    );

    // Create 4 photo uploads across 4 user messages (plus 18 more messages -> 22 total).
    const jpg = await createSmallJpeg(80, 60);
    const uploads = [];
    for (let i = 0; i < 4; i += 1) {
      uploads.push(
        await createUpload(
          { userId: userA, data: jpg, originalName: `pump-photo-${i + 1}.jpg` },
          { db, storage },
        ),
      );
    }

    const baseTime = Date.now() - 60_000;
    for (let i = 0; i < 11; i += 1) {
      const userUploadIds =
        i === 0
          ? [uploads[0]!.id]
          : i >= 8
            ? [uploads[i - 7]!.id]
            : [];
      await db.insert(schema.messages).values({
        id: crypto.randomUUID(),
        conversationId: conv.id,
        role: 'user',
        content: { text: `User turn ${i + 1}` },
        uploadIds: userUploadIds,
        createdAt: new Date(baseTime + i * 2_000),
      });
      await db.insert(schema.messages).values({
        id: crypto.randomUUID(),
        conversationId: conv.id,
        role: 'assistant',
        content: {
          answer: makeCleanAnswer({ answer: `Assistant turn ${i + 1}` }),
          trust: 'general_ai',
          checks: { hits: [], rewritten: false, masked: false },
        },
        uploadIds: [],
        createdAt: new Date(baseTime + i * 2_000 + 1_000),
      });
    }

    let summaryRequested = false;
    registerScript('expert.summarize', () => {
      summaryRequested = true;
      return { summary: 'Earlier turns covered the water pump losing prime.' };
    });

    let answerParts: unknown[] = [];
    registerScript('expert.answer', (input) => {
      answerParts = input.parts ?? [];
      return makeCleanAnswer();
    });

    await runExpertAnswerJob(
      { conversationId: conv.id, messageId: 'trigger-msg', locale: 'en' },
      { jobId: crypto.randomUUID(), userId: userA, setProgress: async () => {} },
      { db, storage },
    );

    expect(summaryRequested).toBe(true);

    const ctx = await getConversationContext(userA, conv.id, { db });
    expect(ctx.projectSummary?.title).toBe('Water pump repair');
    expect(ctx.earlierSummary).toBe(
      'Earlier turns covered the water pump losing prime.',
    );
    expect(ctx.recentMessages).toHaveLength(12);
    // Only the last 3 user messages' photos (pump-photo-2, 3, 4) are attached; photo-1 is named only.
    expect(ctx.recentFileUploadIds).toEqual([
      uploads[1]!.id,
      uploads[2]!.id,
      uploads[3]!.id,
    ]);
    expect(ctx.earlierFileNames).toContain('pump-photo-1.jpg');
    // 3 image parts + 1 text part = 4 parts sent to main model.
    expect(answerParts).toHaveLength(4);
  });

  it('transcribes an audio upload and deletes the recording afterwards', async () => {
    const wav = createWavFixture(512);
    const audioUpload = await createUpload(
      {
        userId: userA,
        data: wav,
        originalName: 'voice-question.wav',
        intent: 'audio',
      },
      { db, storage },
    );

    registerScript('voice.transcribe', () => ({
      text: 'The sink trap is leaking under the kitchen basin.',
      language: 'en',
    }));

    const result = await transcribeVoiceUpload(userA, audioUpload.id, {
      db,
      storage,
    });

    expect(result).toEqual({
      text: 'The sink trap is leaking under the kitchen basin.',
      language: 'en',
    });

    // Recording row and stored file must both be deleted.
    const remaining = await db
      .select()
      .from(schema.uploads)
      .where(eq(schema.uploads.id, audioUpload.id));
    expect(remaining).toHaveLength(0);
    expect(
      await storage.exists(`${userA}/${audioUpload.id}/file.wav`),
    ).toBe(false);
  });

  it('deletes the audio recording even if transcription fails', async () => {
    const wav = createWavFixture(512);
    const audioUpload = await createUpload(
      {
        userId: userA,
        data: wav,
        originalName: 'voice-fail.wav',
        intent: 'audio',
      },
      { db, storage },
    );

    setScriptFailure('voice.transcribe', 'ai_failed');

    await expect(
      transcribeVoiceUpload(userA, audioUpload.id, { db, storage }),
    ).rejects.toMatchObject({ code: 'ai_failed', status: 502 });

    const remaining = await db
      .select()
      .from(schema.uploads)
      .where(eq(schema.uploads.id, audioUpload.id));
    expect(remaining).toHaveLength(0);
  });

  it('caches synthesized speech per user by text and language hash and expands {{check}}', async () => {
    let speakCalls = 0;
    let spokenPrompt = '';

    registerScript('voice.speak', (input) => {
      speakCalls += 1;
      spokenPrompt = input.prompt ?? '';
      return { data: createWavFixture(128), mime: 'audio/wav' };
    });

    const first = await synthesizeSpeech(
      userA,
      { text: 'Tighten to {{check}} before starting.', locale: 'en' },
      { db, storage },
    );
    expect(first.cached).toBe(false);
    expect(first.mime).toBe('audio/wav');
    expect(spokenPrompt).toBe('Tighten to check the manual before starting.');
    expect(speakCalls).toBe(1);

    // Same user, same text & language -> cache hit, no second AI call.
    const second = await synthesizeSpeech(
      userA,
      { text: 'Tighten to {{check}} before starting.', locale: 'en' },
      { db, storage },
    );
    expect(second.cached).toBe(true);
    expect(speakCalls).toBe(1);

    // Different user does not share cache.
    const forUserB = await synthesizeSpeech(
      userB,
      { text: 'Tighten to {{check}} before starting.', locale: 'en' },
      { db, storage },
    );
    expect(forUserB.cached).toBe(false);
    expect(speakCalls).toBe(2);

    // Verify key exists in userA storage.
    const hash = crypto
      .createHash('sha256')
      .update('en:Tighten to check the manual before starting.', 'utf8')
      .digest('hex');
    expect(await storage.exists(buildSpeechCacheKey(userA, 'en', hash))).toBe(
      true,
    );
  });

  it('turns a conversation into a project, links it and attaches its photos', async () => {
    const conv = await createConversation(userA, {}, { db });
    const jpg = await createSmallJpeg(100, 80);
    const photo = await createUpload(
      { userId: userA, data: jpg, originalName: 'leak.jpg' },
      { db, storage },
    );

    registerScript('expert.answer', () =>
      makeCleanAnswer({
        suggestProject: {
          title: 'Fix kitchen sink trap',
          kind: 'repair',
          categorySlug: 'plumbing',
        },
      }),
    );

    const { message, jobId } = await sendMessage(
      userA,
      conv.id,
      {
        text: 'Water drips under my kitchen sink.',
        uploadIds: [photo.id],
        locale: 'en',
      },
      { db, storage },
    );

    await runExpertAnswerJob(
      { conversationId: conv.id, messageId: message.id, locale: 'en' },
      { jobId, userId: userA, setProgress: async () => {} },
      { db, storage },
    );

    const { project } = await promoteConversationToProject(
      userA,
      conv.id,
      {},
      { db, storage },
    );

    expect(project.title).toBe('Fix kitchen sink trap');
    expect(project.categorySlug).toBe('plumbing');
    expect(project.uploads.map((u) => u.id)).toEqual([photo.id]);

    const updatedConv = await getConversation(userA, conv.id, { db });
    expect(updatedConv.projectId).toBe(project.id);

    // Promoting again returns 409 conflict.
    await expect(
      promoteConversationToProject(userA, conv.id, {}, { db, storage }),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    // Project persists independently with its photo.
    const fetchedProject = await getProject(userA, project.id, { db });
    expect(fetchedProject.uploads).toHaveLength(1);
  });

  it('refuses sendMessage when AI is unavailable and supports retry after a failed job', async () => {
    const conv = await createConversation(userA, {}, { db });

    await expect(
      sendMessage(
        userA,
        conv.id,
        { text: 'Help me', locale: 'en' },
        {
          db,
          storage,
          aiStatusOverride: {
            available: false,
            reason: 'no_key',
            testMode: false,
          },
        },
      ),
    ).rejects.toMatchObject({ code: 'ai_unavailable', status: 503 });

    // Send a message whose job fails, then retry it successfully.
    const sent = await sendMessage(
      userA,
      conv.id,
      { text: 'Check my fan', locale: 'en' },
      { db, storage },
    );

    await db
      .update(schema.jobs)
      .set({ status: 'failed', errorCode: 'ai_failed' })
      .where(eq(schema.jobs.id, sent.jobId));

    const failedDetail = await getConversation(userA, conv.id, { db });
    expect(failedDetail.failedJob?.messageId).toBe(sent.message.id);
    expect(failedDetail.failedJob?.errorCode).toBe('ai_failed');

    const retried = await retryMessage(userA, conv.id, sent.message.id, 'en', {
      db,
      storage,
    });
    expect(retried.jobId).not.toBe(sent.jobId);

    // Cleanly runs via job queue runner helper.
    registerScript('expert.answer', () => makeCleanAnswer());
    const [jobRow] = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.id, retried.jobId));
    expect(jobRow?.type).toBe(EXPERT_ANSWER_JOB_TYPE);

    // Execute directly against test db (re-register bound to test db for queue helper).
    await runExpertAnswerJob(
      { conversationId: conv.id, messageId: sent.message.id, locale: 'en' },
      { jobId: retried.jobId, userId: userA, setProgress: async () => {} },
      { db, storage },
    );
    await db
      .update(schema.jobs)
      .set({ status: 'done', progress: 100 })
      .where(eq(schema.jobs.id, retried.jobId));

    const doneDetail = await getConversation(userA, conv.id, { db });
    expect(doneDetail.failedJob).toBeNull();
    expect(doneDetail.messages.some((m) => m.role === 'assistant')).toBe(true);

    // Retrying a message that already has an answer returns 409 conflict.
    await expect(
      retryMessage(userA, conv.id, sent.message.id, 'en', { db, storage }),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    // Ensure runPendingJobsForTests finds zero remaining queued jobs.
    expect(await runPendingJobsForTests({ db })).toBe(0);
  });
});
