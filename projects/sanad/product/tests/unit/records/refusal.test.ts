import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  completeProject,
  completionListeners,
  containsAiRefusal,
  getRecord,
  registerRecordJobs,
  setRecordsJobDepsForTests,
  similarProviders,
} from '@/modules/records/service';
import { clearScripts, registerScript, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests, runPendingJobsForTests } from '@/server/jobs';
import { addGuide, seedProject, seedUser } from './helpers';

const TEST_SECRET = 'sanad-records-refusal-secret-0123456789abcdef';
const TITLE = 'إصلاح مصفاة الغسالة';

// Arabic AI refusals that must never be saved as a record summary. Each one
// tests one form: an attached pronoun after ة→ت, the verb form, harakat,
// tatweel and a hidden right-to-left mark.
const REFUSALS = [
  'لا أستطيع مساعدته.',
  'لا يمكنني مساعدتك في هذا.',
  'لا أستطيع أن أساعدك.',
  'لا أستطيعُ تقديمَ ذلك.',
  'لا أستـطيع مساعدتكم.',
  'لا أستطيع\u200f مساعدتك.',
];

// Ordinary repair sentences that look close to a refusal but are not one.
const KEPT = [
  'نظفت المصفاة في الأسفل.',
  'قدمت المساعدة للجار في تركيب المصفاة.',
];

describe('AI refusal check for record summaries', () => {
  const pronouns = ['ك', 'ه', 'ها', 'هم', 'هن', 'كم', 'كما', 'كن', 'ي', 'نا'];

  it.each(pronouns)('finds مساعدت + %s, إجابت + it and أساعد + it', (pronoun) => {
    expect(containsAiRefusal(`لا أستطيع مساعدت${pronoun}.`)).toBe(true);
    expect(containsAiRefusal(`لا يمكنني إجابت${pronoun}.`)).toBe(true);
    expect(containsAiRefusal(`لا أستطيع أن أساعد${pronoun}.`)).toBe(true);
    expect(containsAiRefusal(`لا أقدر على تقديم${pronoun}.`)).toBe(true);
  });

  it.each([...REFUSALS, 'لا يمكنني الإجابة.', 'عذراً، لا أعرف.', 'وآسفة.', 'I\u2019m sorry.'])(
    'treats %j as a refusal',
    (text) => {
      expect(containsAiRefusal(text)).toBe(true);
    },
  );

  it.each([...KEPT, 'للأسف انكسر البرغي.', 'لا أستطيع تحريك البرغي بيدي.', ''])(
    'does not treat %j as a refusal',
    (text) => {
      expect(containsAiRefusal(text)).toBe(false);
    },
  );
});

describe('record summary falls back when the AI refuses in Arabic', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;

  function setEnv(): void {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
  }

  beforeAll(async () => {
    setEnv();
    db = await createTestDb();
  });

  beforeEach(async () => {
    setEnv();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    setRecordsJobDepsForTests(null);
    completionListeners.length = 0;
    similarProviders.length = 0;
    registerRecordJobs();
    await db.delete(schema.jobs);
  });

  afterEach(() => {
    completionListeners.length = 0;
    similarProviders.length = 0;
    setRecordsJobDepsForTests(null);
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
  });

  afterAll(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  async function summaryFor(firstSentence: string): Promise<string> {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId, {
      goal: 'الغسالة لا تصرف الماء.',
      title: TITLE,
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(
      userId,
      projectId,
      { outcome: 'solved', notes: 'نظفت المصفاة.', problems: ['الماء يبقى في الحلة'] },
      { db },
    );
    registerScript('records.summarise', () => ({
      sentences: [firstSentence, 'المشكلة تحتاج إلى فني.'],
      symptoms: [],
    }));
    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    return record!.summary.sentences.join(' ');
  }

  it.each(REFUSALS)('replaces %j with the code-built summary', async (refusal) => {
    const text = await summaryFor(refusal);
    expect(text).not.toContain(refusal);
    expect(text).toContain(TITLE);
  });

  it.each(KEPT)('keeps %j', async (sentence) => {
    const text = await summaryFor(sentence);
    expect(text).toContain(sentence);
  });
});
