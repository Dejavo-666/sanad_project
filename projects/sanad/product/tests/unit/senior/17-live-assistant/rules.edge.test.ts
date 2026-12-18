import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  recordAssistantFeedback,
  setAssistantJobDepsForTests,
} from '@/modules/assistant/service';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  MemoryStorage,
  makeAi,
  seedFact,
  seedGuide,
  seedHighRisk,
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

const TEST_SECRET = 'sanad-assistant-senior-rules-secret-0123456789abcd';

describe('senior assistant decision, safety and claim rules', () => {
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

  it('stops and removes work instructions when the AI itself marks safety professional_only', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const workInstruction = 'Open the gas valve and replace the hose yourself.';
    const { ai } = makeAi(() =>
      baseAnswer({
        answer: workInstruction,
        nextAction: 'Unscrew the gas valve with a spanner.',
        decision: 'continue',
        problem: {
          title: 'Gas leak',
          cause: 'Loose joint',
          action: 'Tighten the gas joint yourself',
        },
        safety: {
          level: 'professional_only',
          message: 'This job needs a qualified professional.',
          stopNow: false,
        },
      }),
    );
    const sent = await sendAsk(
      db,
      storage,
      userId,
      projectId,
      'What should I check now?',
      guide.id,
      'fit_cartridge',
      ai,
    );
    const message = await runAnswerJob(
      db,
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(message.answer.safety.level).toBe('professional_only');
    expect(message.answer.safety.stopNow).toBe(true);
    expect(message.answer.decision).toBe('stop');
    const serialized = JSON.stringify(message.answer);
    expect(serialized).not.toContain(workInstruction);
    expect(serialized).not.toContain('Unscrew the gas valve');
    expect(serialized).not.toContain('Tighten the gas joint');
  });

  it('never lets a claim rewrite lower a stop or high safety level back to continue and low', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const { ai } = makeAi((input) => {
      if (input.purpose === 'assistant.answer') {
        return baseAnswer({
          answer: 'Tighten the nut to 99 Nm and go on.',
          nextAction: 'Go on.',
          decision: 'stop',
          decisionReason: 'Stop: this is dangerous.',
          safety: { level: 'high', message: 'Stop now.', stopNow: true },
        });
      }
      if (input.purpose === 'assistant.rewrite') {
        return baseAnswer({
          answer: 'Tighten the nut to the value in the manual and go on.',
          nextAction: 'Go on.',
          decision: 'continue',
          decisionReason: 'All clear.',
          safety: { level: 'low', message: '', stopNow: false },
        });
      }
      return {};
    });
    const sent = await sendAsk(
      db,
      storage,
      userId,
      projectId,
      'What should I check now?',
      guide.id,
      'fit_cartridge',
      ai,
    );
    const message = await runAnswerJob(
      db,
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(message.checks.rewritten).toBe(true);
    expect(message.answer.decision).toBe('stop');
    expect(message.answer.safety.level).toBe('high');
    expect(message.answer.safety.stopNow).toBe(true);
    expect(message.answer.answer).toContain('Stop now');
  });

  it('never lets a check rewrite erase an incorrect item and turn check_first into continue', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const uploadId = await seedUpload(db, storage, userId);
    const { ai } = makeAi((input) => {
      if (input.purpose === 'assistant.check') {
        return baseCheck({
          decision: 'check_first',
          decisionReason: 'The seal is twisted.',
          incorrect: [
            {
              what: 'Seal is twisted',
              why: 'The rubber seal is not flat',
              fix: 'Straighten the seal and tighten to 99 Nm',
            },
          ],
        });
      }
      if (input.purpose === 'assistant.rewrite') {
        return baseCheck({
          canJudge: true,
          whyNot: '',
          correct: ['The seal is straight.'],
          incorrect: [],
          missing: [],
          inspectCloser: [],
          decision: 'continue',
          decisionReason: 'Everything looks right.',
          marks: [],
        });
      }
      return {};
    });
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
    const message = await runCheckJob(
      db,
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(message.checks.rewritten).toBe(true);
    expect(message.check.decision).toBe('check_first');
  });

  it('does not treat clear, focused or well-lit Arabic photoQuality text as a photo problem', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId, { locale: 'ar' });
    const qualities = [
      'واضحة',
      'الصورة واضحة والتركيز جيد',
      'الإضاءة جيدة',
    ];
    const results: Array<{ canJudge: boolean; decision: string }> = [];
    for (const quality of qualities) {
      const uploadId = await seedUpload(db, storage, userId);
      const { ai } = makeAi(() =>
        baseCheck({
          canJudge: true,
          whyNot: '',
          decision: 'continue',
          correct: ['الخرطوشة في مكانها الصحيح.'],
          decisionReason: 'كل شيء يطابق الخطوة.',
          photoQuality: quality,
        }),
      );
      const sent = await sendCheck(
        db,
        storage,
        userId,
        projectId,
        {
          text: 'هل هذا صحيح؟',
          uploadIds: [uploadId],
          guideId: guide.id,
          stepKey: 'fit_cartridge',
          locale: 'ar',
        },
        ai,
      );
      const message = await runCheckJob(
        db,
        userId,
        projectId,
        sent.message.conversationId,
        sent.message.id,
        { db, ai, storage },
        guide.id,
        'ar',
      );
      results.push({
        canJudge: message.check.canJudge,
        decision: message.check.decision,
      });
    }
    expect(results).toEqual(
      qualities.map(() => ({ canJudge: true, decision: 'continue' })),
    );
  });

  it('caps a check at check_first when the decisionReason says the photo is too dark or blurred', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const reasons = [
      'The photo is too dark and blurry, but it looks fine.',
      'الصورة مظلمة وغير واضحة لكن كل شيء يبدو جيداً',
    ];
    const results: Array<{ canJudge: boolean; decision: string }> = [];
    for (const reason of reasons) {
      const uploadId = await seedUpload(db, storage, userId);
      const { ai } = makeAi(() =>
        baseCheck({
          canJudge: true,
          whyNot: '',
          decision: 'continue',
          correct: ['Looks fine.'],
          decisionReason: reason,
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
      const message = await runCheckJob(
        db,
        userId,
        projectId,
        sent.message.conversationId,
        sent.message.id,
        { db, ai, storage },
        guide.id,
      );
      results.push({
        canJudge: message.check.canJudge,
        decision: message.check.decision,
      });
    }
    expect(results).toEqual(
      reasons.map(() => ({ canJudge: false, decision: 'check_first' })),
    );
  });

  it('caps a different product photo from photoQuality at check_first and asks for a better photo', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const uploadId = await seedUpload(db, storage, userId);
    const { ai } = makeAi(() =>
      baseCheck({
        canJudge: true,
        whyNot: '',
        decision: 'continue',
        photoQuality:
          'The photo shows a different product than the confirmed one.',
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
    const message = await runCheckJob(
      db,
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(message.check.canJudge).toBe(false);
    expect(message.check.decision).toBe('check_first');
    expect(message.check.whyNot).toMatch(/photo/i);
  });

  it('keeps a high-risk answer ending with its physical checks after a claim rewrite', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId, { riskLevel: 'high' });
    await seedHighRisk(db, projectId, { level: 'high' });
    const { ai } = makeAi((input) => {
      if (input.purpose === 'assistant.answer') {
        return baseAnswer({
          answer: 'Tighten to 99 Nm and go on.',
          nextAction: 'Go on.',
          decision: 'continue',
        });
      }
      if (input.purpose === 'assistant.rewrite') {
        return baseAnswer({
          answer: 'Tighten to the torque shown in the manual and go on.',
          nextAction: 'Go on.',
          decision: 'continue',
          decisionReason: 'Looks fine.',
        });
      }
      return {};
    });
    const sent = await sendAsk(
      db,
      storage,
      userId,
      projectId,
      'What should I check now?',
      guide.id,
      'fit_cartridge',
      ai,
    );
    const message = await runAnswerJob(
      db,
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(message.answer.decision).toBe('check_first');
    expect(message.answer.safety.level).toBe('high');
    expect(message.answer.answer).not.toContain('99 Nm');
    expect(message.answer.answer).toContain(
      'Test that it is dead with a tester.',
    );
    expect(
      message.answer.answer.trimEnd().endsWith(
        '- Check that the stand carries the weight.',
      ),
    ).toBe(true);
  });

  it('stops professional_only work triggered by the user message on a low-risk project', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const instruction = 'Open the gas valve and replace the hose yourself.';
    const { ai } = makeAi(() =>
      baseAnswer({
        answer: instruction,
        nextAction: 'Unscrew the gas pipe with a spanner.',
        decision: 'continue',
      }),
    );
    const sent = await sendAsk(
      db,
      storage,
      userId,
      projectId,
      'How do I open the gas valve?',
      guide.id,
      'fit_cartridge',
      ai,
    );
    const message = await runAnswerJob(
      db,
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(message.answer.decision).toBe('stop');
    expect(message.answer.safety.level).toBe('professional_only');
    expect(message.answer.safety.stopNow).toBe(true);
    expect(JSON.stringify(message.answer)).not.toContain(instruction);
  });

  it('masks a second invented value when the rewrite still contains an unsupported number', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    await seedFact(db, projectId, { value: '25', unit: 'Nm' });
    const { ai } = makeAi((input) => {
      if (input.purpose === 'assistant.answer') {
        return baseAnswer({
          answer: 'Tighten to 99 Nm.',
          nextAction: 'Use 99 Nm.',
        });
      }
      if (input.purpose === 'assistant.rewrite') {
        return baseAnswer({
          answer: 'Use 77 Nm or 25 Nm.',
          nextAction: 'Check the manual.',
        });
      }
      return {};
    });
    const sent = await sendAsk(
      db,
      storage,
      userId,
      projectId,
      'How tight should it be?',
      guide.id,
      'fit_cartridge',
      ai,
    );
    const message = await runAnswerJob(
      db,
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(message.answer.answer).toContain('25 Nm');
    expect(message.answer.answer).not.toContain('77 Nm');
    expect(message.answer.answer).toContain('{{check}}');
    expect(message.checks.rewritten).toBe(true);
    expect(message.checks.masked).toBe(true);
  });

  it('drops fake fact ids and unknown return steps but keeps real ones', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const factId = await seedFact(db, projectId, { value: '25', unit: 'Nm' });
    const { ai } = makeAi((input) => {
      if (input.purpose === 'assistant.answer') {
        return baseAnswer({
          factIds: [factId, 'missing-fact-id'],
          returnToStep: 'fit_cartridge',
        });
      }
      return {};
    });
    const sent = await sendAsk(
      db,
      storage,
      userId,
      projectId,
      'What should I check now?',
      guide.id,
      'cartridge',
      ai,
    );
    const message = await runAnswerJob(
      db,
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(message.answer.factIds).toEqual([factId]);
    expect(message.answer.returnToStep).toBe('fit_cartridge');

    const { ai: ghostAi } = makeAi(() =>
      baseAnswer({ returnToStep: 'ghost_step' }),
    );
    const sent2 = await sendAsk(
      db,
      storage,
      userId,
      projectId,
      'What next?',
      guide.id,
      'fit_cartridge',
      ghostAi,
    );
    const message2 = await runAnswerJob(
      db,
      userId,
      projectId,
      sent2.message.conversationId,
      sent2.message.id,
      { db, ai: ghostAi, storage },
      guide.id,
    );
    expect(message2.answer.returnToStep).toBeNull();
  });

  it('counts No feedback per step and does not escalate another step', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const { ai } = makeAi(() =>
      baseAnswer({
        problem: {
          title: 'Cartridge will not seat',
          cause: 'Pins are misaligned',
          action: 'Rotate the cartridge',
        },
      }),
    );
    const first = await sendAsk(
      db,
      storage,
      userId,
      projectId,
      'The cartridge does not sit flat.',
      guide.id,
      'fit_cartridge',
      ai,
    );
    const firstAnswer = await runAnswerJob(
      db,
      userId,
      projectId,
      first.message.conversationId,
      first.message.id,
      { db, ai, storage },
      guide.id,
    );
    const nd = await recordAssistantFeedback(
      userId,
      projectId,
      { messageId: firstAnswer.id, helpful: false },
      { db },
    );
    expect(nd.attempts).toBe(1);
    expect(nd.escalate).toBe(false);

    const other = await sendAsk(
      db,
      storage,
      userId,
      projectId,
      'How do I take the handle off?',
      guide.id,
      'remove_cartridge',
      ai,
    );
    const otherAnswer = await runAnswerJob(
      db,
      userId,
      projectId,
      other.message.conversationId,
      other.message.id,
      { db, ai, storage },
      guide.id,
    );
    expect(otherAnswer.answer.decision).toBe('continue');
    expect(otherAnswer.answer.answer).not.toContain(
      'After two unsuccessful attempts',
    );
  });
});
