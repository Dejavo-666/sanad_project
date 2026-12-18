import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { and, eq, inArray } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  addAssistantChangeToGuide,
  detectEmergencyActions,
  getProjectConversation,
  recordAssistantFeedback,
  runAssistantAnswerJob,
  runAssistantCheckJob,
  sendAssistantMessage,
  setAssistantJobDepsForTests,
  type AssistantServiceOptions,
} from '@/modules/assistant/service';
import {
  type AssistantAnswer,
  type AssistantCheckMessageView,
  type AssistantCheckResult,
  type AssistantAnswerMessageView,
} from '@/modules/assistant/types';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  makeAi,
  MemoryStorage,
  seedConfirmedProduct,
  seedFact,
  seedGuide,
  seedHighRisk,
  seedProject,
  seedUpload,
  seedUser,
} from './helpers';

const TEST_SECRET = 'sanad-assistant-rules-test-secret-0123456789abcdef';

function baseAnswer(overrides: Partial<AssistantAnswer> = {}): AssistantAnswer {
  return {
    answer: 'Check the cartridge pins and seat it flat.',
    nextAction: 'Line up the pins with the body slots.',
    decision: 'continue',
    decisionReason: 'Matches the guide step.',
    askFor: [],
    problem: null,
    factIds: [],
    returnToStep: null,
    safety: { level: 'low', message: '', stopNow: false },
    ...overrides,
  };
}

function baseCheck(
  overrides: Partial<AssistantCheckResult> = {},
): AssistantCheckResult {
  return {
    canJudge: true,
    whyNot: '',
    correct: ['The new cartridge is in place.'],
    incorrect: [],
    missing: [],
    inspectCloser: [],
    decision: 'continue',
    decisionReason: 'Looks right.',
    marks: [],
    ...overrides,
  };
}

function handle(userId: string) {
  return {
    jobId: 'direct',
    userId,
    setProgress: async () => {},
  };
}

describe('assistant decision rules, emergency and claims', () => {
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

  async function runAnswerJob(
    userId: string,
    projectId: string,
    conversationId: string,
    messageId: string,
    opts: AssistantServiceOptions,
    guideId?: string,
  ): Promise<AssistantAnswerMessageView> {
    await runAssistantAnswerJob(
      {
        projectId,
        conversationId,
        messageId,
        locale: 'en',
        ...(guideId ? { guideId } : {}),
      },
      handle(userId),
      opts,
    );
    await db
      .update(schema.jobs)
      .set({ status: 'done', progress: 100 })
      .where(
        and(
          eq(schema.jobs.userId, userId),
          eq(schema.jobs.projectId, projectId),
          inArray(schema.jobs.status, ['queued', 'running']),
        ),
      );
    const conversation = await getProjectConversation(userId, projectId, {
      db,
    });
    const message = [...conversation.messages]
      .reverse()
      .find(
        (
          item,
        ): item is AssistantAnswerMessageView =>
          item.role === 'assistant' && item.kind === 'answer',
      );
    if (!message) {
      throw new Error('missing assistant answer');
    }
    return message;
  }

  async function runCheckJob(
    userId: string,
    projectId: string,
    conversationId: string,
    messageId: string,
    opts: AssistantServiceOptions,
    guideId?: string,
  ): Promise<AssistantCheckMessageView> {
    await runAssistantCheckJob(
      {
        projectId,
        conversationId,
        messageId,
        locale: 'en',
        ...(guideId ? { guideId } : {}),
      },
      handle(userId),
      opts,
    );
    await db
      .update(schema.jobs)
      .set({ status: 'done', progress: 100 })
      .where(
        and(
          eq(schema.jobs.userId, userId),
          eq(schema.jobs.projectId, projectId),
          inArray(schema.jobs.status, ['queued', 'running']),
        ),
      );
    const conversation = await getProjectConversation(userId, projectId, {
      db,
    });
    const message = [...conversation.messages]
      .reverse()
      .find(
        (
          item,
        ): item is AssistantCheckMessageView =>
          item.role === 'assistant' && item.kind === 'check',
      );
    if (!message) {
      throw new Error('missing assistant check');
    }
    return message;
  }

  async function sendAsk(
    userId: string,
    projectId: string,
    text: string,
    guideId: string,
    stepKey: string,
    ai: ReturnType<typeof makeAi>['ai'],
  ) {
    const sent = await sendAssistantMessage(
      userId,
      projectId,
      { text, stepKey, guideId, mode: 'answer', locale: 'en' },
      { db, ai, storage },
    );
    if (!sent.jobId) {
      throw new Error('expected a job');
    }
    return sent;
  }

  it('downgrades a check that has an incorrect item even when the AI says continue', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const uploadId = await seedUpload(db, storage, userId);
    const { ai } = makeAi(() =>
      baseCheck({
        decision: 'continue',
        incorrect: [
          {
            what: 'Cartridge rotated',
            why: 'Pins are not in the slots',
            fix: 'Lift and rotate it until the pins line up',
          },
        ],
      }),
    );
    const sent = await sendAssistantMessage(
      userId,
      projectId,
      {
        text: 'Is this right?',
        uploadIds: [uploadId],
        stepKey: 'fit_cartridge',
        guideId: guide.id,
        mode: 'check',
        locale: 'en',
      },
      { db, ai, storage },
    );
    expect(sent.jobId).not.toBeNull();
    const checkMessage = await runCheckJob(
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(checkMessage.check.decision).toBe('check_first');
  });

  it('downgrades a check with a missing item even when the AI says continue', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const uploadId = await seedUpload(db, storage, userId);
    const { ai } = makeAi(() =>
      baseCheck({
        decision: 'continue',
        missing: ['The retaining nut is not fitted yet'],
      }),
    );
    const sent = await sendAssistantMessage(
      userId,
      projectId,
      {
        text: 'Is this right?',
        uploadIds: [uploadId],
        stepKey: 'fit_cartridge',
        guideId: guide.id,
        mode: 'check',
        locale: 'en',
      },
      { db, ai, storage },
    );
    const checkMessage = await runCheckJob(
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(checkMessage.check.decision).toBe('check_first');
  });

  it('never lets a photo be judged when canJudge is false, and asks for a better photo from where', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const uploadId = await seedUpload(db, storage, userId);
    const { ai } = makeAi(() =>
      baseCheck({
        canJudge: false,
        whyNot: '',
        decision: 'continue',
      }),
    );
    const sent = await sendAssistantMessage(
      userId,
      projectId,
      {
        text: 'Is this right?',
        uploadIds: [uploadId],
        stepKey: 'fit_cartridge',
        guideId: guide.id,
        mode: 'check',
        locale: 'en',
      },
      { db, ai, storage },
    );
    const checkMessage = await runCheckJob(
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(checkMessage.check.decision).toBe('check_first');
    expect(checkMessage.check.canJudge).toBe(false);
    expect(checkMessage.check.whyNot).toMatch(/photo/i);
    expect(checkMessage.check.whyNot).toContain(
      'Photograph the seated cartridge before fitting the handle.',
    );
    expect(checkMessage.check.decisionReason).toContain(
      'Photograph the seated cartridge before fitting the handle.',
    );
  });

  it('downgrades a dark or blurred photo even if the AI sets canJudge true', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId, { locale: 'ar' });
    const uploadId = await seedUpload(db, storage, userId);
    const { ai } = makeAi(() =>
      baseCheck({
        canJudge: true,
        whyNot: 'الصورة مظلمة جداً وغير واضحة',
        decision: 'continue',
      }),
    );
    const sent = await sendAssistantMessage(
      userId,
      projectId,
      {
        text: 'هل هذا صحيح؟',
        uploadIds: [uploadId],
        stepKey: 'fit_cartridge',
        guideId: guide.id,
        mode: 'check',
        locale: 'ar',
      },
      { db, ai, storage },
    );
    await runAssistantCheckJob(
      {
        projectId,
        conversationId: sent.message.conversationId,
        messageId: sent.message.id,
        locale: 'ar',
        guideId: guide.id,
      },
      handle(userId),
      { db, ai, storage },
    );
    const conversation = await getProjectConversation(userId, projectId, {
      db,
    });
    const checkMessage = [...conversation.messages]
      .reverse()
      .find(
        (item): item is AssistantCheckMessageView =>
          item.role === 'assistant' && item.kind === 'check',
      );
    expect(checkMessage?.check.decision).toBe('check_first');
    expect(checkMessage?.check.whyNot).toMatch(/صورة/);
  });

  it('caps a high-risk photo at check_first until all physical checks are ticked and always ends with them', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId, { riskLevel: 'high' });
    await seedHighRisk(db, projectId, { level: 'high' });
    const { ai } = makeAi(() =>
      baseCheck({
        canJudge: true,
        decision: 'continue',
        decisionReason: 'Photo looks safe.',
      }),
    );
    const uploadId = await seedUpload(db, storage, userId);
    const sent = await sendAssistantMessage(
      userId,
      projectId,
      {
        text: 'Is this right?',
        uploadIds: [uploadId],
        stepKey: 'fit_cartridge',
        guideId: guide.id,
        mode: 'check',
        locale: 'en',
      },
      { db, ai, storage },
    );
    const first = await runCheckJob(
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(first.check.decision).toBe('check_first');
    expect(first.check.safetyChecks).toEqual([
      'Test that it is dead with a tester.',
      'Check that the stand carries the weight.',
    ]);
    expect(first.check.decisionReason.trimEnd().endsWith(
      'Check that the stand carries the weight.',
    )).toBe(true);
    expect(first.check.decisionReason).toContain(
      'Test that it is dead with a tester.',
    );

    await db
      .update(schema.checklistItems)
      .set({ checked: true, updatedAt: new Date() })
      .where(
        and(
          eq(schema.checklistItems.projectId, projectId),
          eq(schema.checklistItems.kind, 'safety'),
        ),
      );
    const uploadId2 = await seedUpload(db, storage, userId);
    const sent2 = await sendAssistantMessage(
      userId,
      projectId,
      {
        text: 'I checked the tester and the stand.',
        uploadIds: [uploadId2],
        stepKey: 'fit_cartridge',
        guideId: guide.id,
        mode: 'check',
        locale: 'en',
      },
      { db, ai, storage },
    );
    const second = await runCheckJob(
      userId,
      projectId,
      sent2.message.conversationId,
      sent2.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(second.check.decision).toBe('continue');
    expect(second.check.decisionReason.trimEnd().endsWith(
      'Check that the stand carries the weight.',
    )).toBe(true);
  });

  it('always ends a high-risk answer with the physical checks and caps the decision', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId, { riskLevel: 'high' });
    await seedHighRisk(db, projectId, { level: 'high' });
    const { ai } = makeAi(() =>
      baseAnswer({
        answer: 'The wire is dead, you can go on.',
        decision: 'continue',
        safety: { level: 'low', message: '', stopNow: false },
      }),
    );
    const sent = await sendAsk(
      userId,
      projectId,
      'Is this wire safe now?',
      guide.id,
      'fit_cartridge',
      ai,
    );
    const message = await runAnswerJob(
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(message.answer.decision).toBe('check_first');
    expect(message.answer.safety.level).toBe('high');
    expect(
      message.answer.answer.trimEnd().endsWith(
        '- Check that the stand carries the weight.',
      ),
    ).toBe(true);
    expect(message.answer.answer).toContain(
      'Test that it is dead with a tester.',
    );
  });

  it('refuses work instructions and forces stop for professional_only, and on high-safety rule messages', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId, {
      riskLevel: 'professional_only',
    });
    await seedHighRisk(db, projectId, { level: 'professional_only' });
    const workInstruction = 'Open the gas valve and replace the hose yourself.';
    const { ai } = makeAi(() =>
      baseAnswer({
        answer: workInstruction,
        nextAction: 'Unscrew the gas pipe with a spanner.',
        decision: 'continue',
        problem: {
          title: 'Gas pipe leak',
          cause: 'Loose joint',
          action: 'Tighten the gas joint yourself',
        },
        askFor: ['Send a photo of the pipe'],
        safety: { level: 'low', message: 'It is fine.', stopNow: false },
      }),
    );
    const sent = await sendAsk(
      userId,
      projectId,
      'How do I open the gas pipe?',
      guide.id,
      'fit_cartridge',
      ai,
    );
    const message = await runAnswerJob(
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    const serialized = JSON.stringify(message.answer);
    expect(message.answer.decision).toBe('stop');
    expect(message.answer.safety.stopNow).toBe(true);
    expect(message.answer.safety.level).toBe('professional_only');
    expect(serialized).not.toContain(workInstruction);
    expect(serialized).not.toContain('Unscrew the gas pipe');
    expect(serialized).not.toContain('Tighten the gas joint');
    expect(message.answer.nextAction).toMatch(/professional/i);

    const uploadId = await seedUpload(db, storage, userId);
    const checkSent = await sendAssistantMessage(
      userId,
      projectId,
      {
        text: 'Check my gas work',
        uploadIds: [uploadId],
        stepKey: 'fit_cartridge',
        guideId: guide.id,
        mode: 'check',
        locale: 'en',
      },
      { db, ai: makeAi(() => baseCheck({ decision: 'continue' })).ai, storage },
    );
    const checkMessage = await runCheckJob(
      userId,
      projectId,
      checkSent.message.conversationId,
      checkSent.message.id,
      { db, ai: makeAi(() => baseCheck({ decision: 'continue' })).ai, storage },
      guide.id,
    );
    expect(checkMessage.check.decision).toBe('stop');
    expect(JSON.stringify(checkMessage.check)).not.toContain(workInstruction);
  });

  it('scans claims with verified facts and measurements, rewriting then masking invented values', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    await seedFact(db, projectId, {
      name: 'Retaining nut torque',
      value: '25',
      unit: 'Nm',
    });
    await db.insert(schema.measurements).values({
      id: 'measurement-1',
      projectId,
      name: 'Seal diameter',
      value: 10,
      unit: 'mm',
      source: 'user',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const badAnswer = baseAnswer({
      answer: 'Tighten to 25 Nm, check 10 mm, and also use 99 Nm.',
      nextAction: 'Use 99 Nm on the nut.',
    });
    const cleanRewrite = baseAnswer({
      answer: 'Tighten to 25 Nm and check 10 mm.',
      nextAction: 'Check the manual for the nut torque.',
    });
    const { ai } = makeAi((input) => {
      if (input.purpose === 'assistant.rewrite') {
        return cleanRewrite;
      }
      return badAnswer;
    });
    const sent = await sendAsk(
      userId,
      projectId,
      'How tight should it be?',
      guide.id,
      'fit_cartridge',
      ai,
    );
    const message = await runAnswerJob(
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(message.answer.answer).toContain('25 Nm');
    expect(message.answer.answer).toContain('10 mm');
    expect(message.answer.answer).not.toContain('99 Nm');
    expect(message.checks.hits.length).toBeGreaterThan(0);
    expect(message.checks.rewritten).toBe(true);
    expect(message.checks.masked).toBe(false);

    const maskAi = makeAi((input) => {
      if (input.purpose === 'assistant.rewrite') {
        throw new Error('rewrite unavailable');
      }
      return badAnswer;
    });
    const sent2 = await sendAsk(
      userId,
      projectId,
      'And now?',
      guide.id,
      'fit_cartridge',
      maskAi.ai,
    );
    const message2 = await runAnswerJob(
      userId,
      projectId,
      sent2.message.conversationId,
      sent2.message.id,
      { db, ai: maskAi.ai, storage },
      guide.id,
    );
    expect(message2.answer.answer).toContain('{{check}}');
    expect(message2.answer.answer).not.toContain('99 Nm');
    expect(message2.answer.nextAction).not.toContain('99 Nm');
    expect(message2.checks.masked).toBe(true);
  });

  it('shows the emergency box immediately with no AI call for gas smell, sparks and Arabic forms', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId);
    const { ai, calls } = makeAi(() => {
      throw new Error('AI must not be called for emergencies');
    });
    const sent = await sendAssistantMessage(
      userId,
      projectId,
      { text: 'أشعر بـ رائحــة غاز وأرى شَرارة', locale: 'ar' },
      { db, ai, storage },
    );
    expect(sent.jobId).toBeNull();
    expect(sent.emergency).toBe(true);
    expect(sent.assistantMessage?.role).toBe('assistant');
    const emergencyMessage = sent.assistantMessage;
    if (emergencyMessage?.role === 'assistant') {
      expect(emergencyMessage.kind).toBe('answer');
    }
    if (
      emergencyMessage?.role === 'assistant' &&
      emergencyMessage.kind === 'answer'
    ) {
      expect(emergencyMessage.emergency).toBe(true);
      expect(emergencyMessage.answer.decision).toBe('stop');
      expect(emergencyMessage.answer.safety.stopNow).toBe(true);
    }
    expect(calls.length).toBe(0);

    const conversation = await getProjectConversation(userId, projectId, {
      db,
    });
    expect(conversation.messages).toHaveLength(2);
    expect(conversation.activeJob).toBeNull();
    const rows = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.projectId, projectId));
    expect(rows).toEqual([]);

    expect(
      detectEmergencyActions('I smell gas and see sparks from the outlet'),
    ).toEqual(expect.arrayContaining(['gasSmell', 'electricShock']));
    expect(detectEmergencyActions('The battery is hot and burning')).toContain(
      'fire',
    );
    expect(detectEmergencyActions('My spark plugs are worn')).toEqual([]);
    expect(detectEmergencyActions('I used the fire extinguisher test')).toEqual(
      [],
    );
  });

  it('keeps a step 3 question available at step 7', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const { ai, calls } = makeAi((input) => {
      if (input.purpose === 'assistant.answer') {
        return baseAnswer();
      }
      return {};
    });
    const first = await sendAsk(
      userId,
      projectId,
      'How do I take the old handle off in this step?',
      guide.id,
      'remove_cartridge',
      ai,
    );
    await runAnswerJob(
      userId,
      projectId,
      first.message.conversationId,
      first.message.id,
      { db, ai, storage },
      guide.id,
    );
    const second = await sendAsk(
      userId,
      projectId,
      'Now I am at the fitting step, what about the pins?',
      guide.id,
      'fit_cartridge',
      ai,
    );
    await runAnswerJob(
      userId,
      projectId,
      second.message.conversationId,
      second.message.id,
      { db, ai, storage },
      guide.id,
    );
    const answerCalls = calls.filter(
      (call) => call.purpose === 'assistant.answer',
    );
    expect(answerCalls.length).toBe(2);
    const secondText = answerCalls[1]?.parts
      .filter((part) => part.kind === 'text')
      .map((part) => (part.kind === 'text' ? part.text : ''))
      .join('\n');
    expect(secondText).toContain(
      'How do I take the old handle off in this step?',
    );
    expect(secondText).toContain('remove_cartridge');
    expect(secondText).toContain('fit_cartridge');
  });

  it('logs problem and solution events on Yes, and escalates to a professional or manufacturer after two No answers', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    await seedConfirmedProduct(db, userId, projectId, {
      itemType: 'Kitchen mixer tap',
      manufacturer: 'AquaFix',
      model: 'AF-200',
    });
    const { ai } = makeAi((input) => {
      if (input.purpose === 'assistant.answer') {
        return baseAnswer({
          problem: {
            title: 'Cartridge will not seat',
            cause: 'Pins are misaligned',
            action: 'Rotate the cartridge until the pins drop into the slots',
          },
        });
      }
      return {};
    });

    const first = await sendAsk(
      userId,
      projectId,
      'The cartridge does not sit flat.',
      guide.id,
      'fit_cartridge',
      ai,
    );
    const firstAnswer = await runAnswerJob(
      userId,
      projectId,
      first.message.conversationId,
      first.message.id,
      { db, ai, storage },
      guide.id,
    );
    const yes = await recordAssistantFeedback(
      userId,
      projectId,
      { messageId: firstAnswer.id, helpful: true },
      { db },
    );
    expect(yes.ok).toBe(true);
    const events = await db
      .select()
      .from(schema.projectEvents)
      .where(eq(schema.projectEvents.projectId, projectId));
    const problemEvent = events.find((event) => event.type === 'problem');
    const solutionEvent = events.find((event) => event.type === 'solution');
    expect(problemEvent?.data).toEqual({
      stepKey: 'fit_cartridge',
      title: 'Cartridge will not seat',
      cause: 'Pins are misaligned',
      action: 'Rotate the cartridge until the pins drop into the slots',
    });
    expect(solutionEvent?.data).toEqual(problemEvent?.data);

    const no1 = await recordAssistantFeedback(
      userId,
      projectId,
      { messageId: firstAnswer.id, helpful: false },
      { db },
    );
    expect(no1.attempts).toBe(1);
    expect(no1.escalate).toBe(false);

    const secondAsk = await sendAsk(
      userId,
      projectId,
      'That did not work. Help me find out why.',
      guide.id,
      'fit_cartridge',
      ai,
    );
    const secondAnswer = await runAnswerJob(
      userId,
      projectId,
      secondAsk.message.conversationId,
      secondAsk.message.id,
      { db, ai, storage },
      guide.id,
    );
    const no2 = await recordAssistantFeedback(
      userId,
      projectId,
      { messageId: secondAnswer.id, helpful: false },
      { db },
    );
    expect(no2.attempts).toBe(2);
    expect(no2.escalate).toBe(true);

    const thirdAsk = await sendAsk(
      userId,
      projectId,
      'I still cannot make it work.',
      guide.id,
      'fit_cartridge',
      ai,
    );
    const thirdAnswer = await runAnswerJob(
      userId,
      projectId,
      thirdAsk.message.conversationId,
      thirdAsk.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(thirdAnswer.answer.decision).toBe('stop');
    expect(thirdAnswer.answer.answer).toMatch(/professional/i);
    expect(thirdAnswer.answer.answer).toContain('AquaFix');
    expect(thirdAnswer.answer.answer).toContain('AF-200');
    expect(thirdAnswer.answer.answer).toContain('Fit the new cartridge');
    expect(thirdAnswer.answer.answer).toMatch(/Tell them/i);
  });

  it('adds an accepted correction or extra step to a new guide version and keeps progress of unchanged steps', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const now = new Date();
    await db.insert(schema.guideProgress).values({
      id: 'progress-fit',
      projectId,
      guideId: guide.id,
      stepKey: 'fit_cartridge',
      status: 'done',
      note: 'Fitted and checked',
      completedAt: now,
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.guideProgress).values({
      id: 'progress-remove',
      projectId,
      guideId: guide.id,
      stepKey: 'remove_cartridge',
      status: 'done',
      note: 'Removed old part',
      completedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    const { ai } = makeAi((input) => {
      if (input.purpose === 'assistant.answer') {
        return baseAnswer({
          answer: 'Also check the small O-ring under the cartridge.',
          nextAction: 'Fit the small O-ring before the cartridge.',
          problem: {
            title: 'Missing O-ring',
            cause: 'O-ring stayed in the old tap body',
            action: 'Fit the small O-ring under the new cartridge',
          },
        });
      }
      return {};
    });
    const sent = await sendAsk(
      userId,
      projectId,
      'I found another part',
      guide.id,
      'fit_cartridge',
      ai,
    );
    const answer = await runAnswerJob(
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
      { messageId: answer.id, kind: 'extra_step' },
      { db },
    );
    expect(added.guide.version).toBe(2);
    expect(added.guide.content.steps.map((step) => step.key)).toContain(
      'assistant_step_5',
    );
    expect(added.message?.role).toBe('assistant');

    const newProgress = await db
      .select()
      .from(schema.guideProgress)
      .where(
        and(
          eq(schema.guideProgress.projectId, projectId),
          eq(schema.guideProgress.guideId, added.guide.id),
        ),
      );
    expect(newProgress.map((row) => row.stepKey).sort()).toEqual([
      'fit_cartridge',
      'remove_cartridge',
    ]);
    expect(
      newProgress.find((row) => row.stepKey === 'remove_cartridge')?.note,
    ).toBe('Removed old part');

    const uploadId = await seedUpload(db, storage, userId);
    const checkAi = makeAi(() =>
      baseCheck({
        decision: 'check_first',
        incorrect: [
          {
            what: 'Seal is twisted',
            why: 'The rubber seal is not flat',
            fix: 'Straighten the seal before tightening the nut',
          },
        ],
      }),
    );
    const checkSent = await sendAssistantMessage(
      userId,
      projectId,
      {
        text: 'Is this right?',
        uploadIds: [uploadId],
        stepKey: 'fit_cartridge',
        guideId: added.guide.id,
        mode: 'check',
        locale: 'en',
      },
      { db, ai: checkAi.ai, storage },
    );
    const checkMessage = await runCheckJob(
      userId,
      projectId,
      checkSent.message.conversationId,
      checkSent.message.id,
      { db, ai: checkAi.ai, storage },
      added.guide.id,
    );
    const corrected = await addAssistantChangeToGuide(
      userId,
      projectId,
      { messageId: checkMessage.id, kind: 'correction' },
      { db },
    );
    expect(corrected.guide.version).toBe(3);
    const fitStep = corrected.guide.content.steps.find(
      (step) => step.key === 'fit_cartridge',
    );
    expect(fitStep?.instructions).toContain(
      'Straighten the seal before tightening the nut',
    );
    const correctedProgress = await db
      .select()
      .from(schema.guideProgress)
      .where(
        and(
          eq(schema.guideProgress.projectId, projectId),
          eq(schema.guideProgress.guideId, corrected.guide.id),
        ),
      );
    expect(
      correctedProgress.find((row) => row.stepKey === 'fit_cartridge'),
    ).toBeUndefined();
    expect(
      correctedProgress.find((row) => row.stepKey === 'remove_cartridge')
        ?.note,
    ).toBe('Removed old part');
  });
});
