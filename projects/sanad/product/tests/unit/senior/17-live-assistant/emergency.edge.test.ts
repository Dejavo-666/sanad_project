import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  detectEmergencyActions,
  sendAssistantMessage,
  setAssistantJobDepsForTests,
} from '@/modules/assistant/service';
import type { AiStatus } from '@/server/ai';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import { seedProject, seedUser } from '../../assistant/helpers';

const TEST_SECRET = 'sanad-assistant-senior-emergency-secret-0123456789';

describe('senior assistant emergency edge cases', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
  let db: Db;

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

  it('detects every emergency family in English and Arabic with marks and attached prefixes', () => {
    const cases: Array<[string, string]> = [
      ['I smell gas in the kitchen', 'gasSmell'],
      ['The battery is hot and burning', 'fire'],
      ['I see sparks from the outlet', 'electricShock'],
      ['There is water everywhere in the bathroom', 'flooding'],
      ['Acid on skin after the spill', 'chemicalContact'],
      ['The carbon monoxide alarm is beeping', 'carbonMonoxide'],
      ['أشعر بـ رائحــة غاز', 'gasSmell'],
      ['والشرارة طائرة من المقبس', 'electricShock'],
      ['يوجد تسريب للغاز في المطبخ', 'gasSmell'],
      ['البطارية منتفخة', 'fire'],
      ['حريق كهربائي في المطبخ', 'fire'],
      ['أول أكسيد الكربون في الغرفة', 'carbonMonoxide'],
    ];
    for (const [text, expected] of cases) {
      expect(detectEmergencyActions(text), text).toContain(expected);
    }
  });

  it('handles invisible marks, full-width letters and harakat before matching', () => {
    expect(detectEmergencyActions('I see ｓｐａｒ\u200bks')).toContain(
      'electricShock',
    );
    expect(detectEmergencyActions('رائـ\u200fـحة غاز')).toContain('gasSmell');
  });

  it('does not raise an emergency for safe look-alikes or harmless text', () => {
    const safeTexts = [
      '',
      '   ',
      'I went to the gas station to buy a gasket and a cable tie',
      'Replace the spark plugs and check the spark plug gap',
      'I used the fire extinguisher test',
      'A static shock from the door handle',
      'The smoke detector needs a new battery',
      'بطارية الهاتف منتفخة؟',
      'محطة الغاز قريبة من البيت',
      'بواجي السيارة قديمة',
      '<script>alert(1)</script> DROP TABLE projects;',
      '🔥🔥🔥',
    ];
    for (const text of safeTexts) {
      expect(detectEmergencyActions(text), text).toEqual([]);
    }
  });

  it('does not treat testing the fire alarm as a fire emergency', () => {
    expect(
      detectEmergencyActions(
        'I need to test the fire alarm before the inspection.',
      ),
    ).toEqual([]);
    expect(detectEmergencyActions('We had a fire drill at work today.')).toEqual(
      [],
    );
  });

  it('detects a leaking gas pipe phrased as "the gas pipe is leaking"', () => {
    expect(detectEmergencyActions('The gas pipe is leaking.')).toContain(
      'gasSmell',
    );
    expect(
      detectEmergencyActions('The gas is leaking from the cylinder.'),
    ).toContain('gasSmell');
  });

  it('treats bleach in the eye as chemical contact', () => {
    expect(detectEmergencyActions('I got bleach in my eye.')).toContain(
      'chemicalContact',
    );
    expect(detectEmergencyActions('دخل الكلور في عيني.')).toContain(
      'chemicalContact',
    );
  });

  it('treats a battery getting hot as a fire emergency', () => {
    expect(detectEmergencyActions('The battery is getting hot.')).toContain(
      'fire',
    );
    expect(
      detectEmergencyActions('البطارية تسخن أثناء الشحن.'),
    ).toContain('fire');
  });

  it('shows the emergency box with no AI call when AI is unavailable', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId);
    const unavailable: AiStatus = {
      available: false,
      reason: 'no_key',
      testMode: false,
    };
    const sent = await sendAssistantMessage(
      userId,
      projectId,
      { text: 'I smell gas near the cooker', locale: 'en' },
      { db, aiStatusOverride: unavailable },
    );
    expect(sent.emergency).toBe(true);
    expect(sent.jobId).toBeNull();
    const message = sent.assistantMessage;
    expect(message?.role).toBe('assistant');
    if (message?.role === 'assistant') {
      expect(message.kind).toBe('answer');
    }
    if (message?.role === 'assistant' && message.kind === 'answer') {
      expect(message.emergency).toBe(true);
      expect(message.answer.decision).toBe('stop');
      expect(message.answer.safety.stopNow).toBe(true);
    }
    const rows = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.projectId, projectId));
    expect(rows).toEqual([]);
  });

  it('still intercepts a gas pipe leak when the AI is unavailable', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId);
    const unavailable: AiStatus = {
      available: false,
      reason: 'no_key',
      testMode: false,
    };
    const sent = await sendAssistantMessage(
      userId,
      projectId,
      { text: 'The gas pipe is leaking.', locale: 'en' },
      { db, aiStatusOverride: unavailable },
    );
    expect(sent.emergency).toBe(true);
    expect(sent.jobId).toBeNull();
    if (sent.assistantMessage?.role === 'assistant') {
      expect(sent.assistantMessage.kind).toBe('answer');
    }
  });

  it('reports AI unavailable or budget reached for a normal question', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId);
    await expect(
      sendAssistantMessage(
        userId,
        projectId,
        { text: 'How do I line up the pins?', locale: 'en' },
        {
          db,
          aiStatusOverride: {
            available: false,
            reason: 'no_key',
            testMode: false,
          },
        },
      ),
    ).rejects.toMatchObject({ code: 'ai_unavailable', status: 503 });
    await expect(
      sendAssistantMessage(
        userId,
        projectId,
        { text: 'How do I line up the pins?', locale: 'en' },
        {
          db,
          aiStatusOverride: {
            available: false,
            reason: 'budget_reached',
            testMode: false,
          },
        },
      ),
    ).rejects.toMatchObject({ code: 'budget_reached', status: 429 });
  });

  it('keeps the emergency reply stored in the conversation without a job', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId);
    const sent = await sendAssistantMessage(
      userId,
      projectId,
      { text: 'أرى شرارة من المقبس', locale: 'ar' },
      {
        db,
        aiStatusOverride: {
          available: false,
          reason: 'no_key',
          testMode: false,
        },
      },
    );
    expect(sent.emergency).toBe(true);
    expect(sent.emergencyActionKeys).toEqual(['electricShock']);
  });
});
