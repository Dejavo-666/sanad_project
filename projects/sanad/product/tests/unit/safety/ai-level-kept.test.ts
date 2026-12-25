import { and, eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { AppError } from '@/lib/errors';
import { putFarmDesign } from '@/modules/farm/service';
import { generateGuide, requestGuide } from '@/modules/guides/service';
import { createProjectRiskPostRoute } from '@/modules/safety/http';
import {
  assessRisk,
  getRisk,
  getSafetyAssessRateLimitKey,
  getSafetyChecklist,
  isSafetyConfirmed,
  SAFETY_ASSESS_RATE_LIMIT,
  SAFETY_ASSESS_RATE_WINDOW_SECONDS,
  setSafetyChecklistItem,
} from '@/modules/safety/service';
import { clearScripts, registerScript, resetAiForTests, type Ai } from '@/server/ai';
import {
  applyTestEnv,
  makeJsonRequest,
  makeSessionUser,
  makeStubAi,
  seedProjectRow,
  seedUserRow,
} from '../senior/28-hardening/helpers';

type Answer = {
  level: 'low' | 'caution' | 'high' | 'professional_only';
  hazards?: Array<Record<string, string>>;
  missingInformation?: string[];
  ruleIds?: string[];
};

const HAZARD = {
  title: 'The shelf hides an old heating flue',
  why: 'Drilling there can let fumes into the room.',
  whatToDo: 'Leave the wall closed until it was checked.',
  professional: 'Heating engineer',
};
const MISSING = ['How old is the wall behind the shelf?'];
// No written rule matches this text, so every level above "low" comes from the AI.
const HARMLESS = {
  title: 'Put up a picture shelf',
  goal: 'I want to put a small picture shelf on the living room wall above the sofa',
};

const OLIVE_INPUTS = {
  lengthM: 100,
  widthM: 50,
  waterSource: 'mains',
  availableFlowM3h: 5,
  cropId: 'olives',
  hoursAvailablePerDay: 10,
  etoAssumption: 'mild',
};

describe('without a new AI answer the level the AI set earlier stays', () => {
  let db: Db;
  let userId: string;
  let restoreEnv: () => void = () => {};

  beforeEach(async () => {
    restoreEnv = applyTestEnv();
    resetAiForTests();
    clearScripts();
    db = await createTestDb();
    userId = await seedUserRow(db);
  });

  afterEach(() => {
    clearScripts();
    resetAiForTests();
    restoreEnv();
  });

  const answering = (answer: Answer): Ai => makeStubAi({ generate: async () => answer }).ai;
  const earlier = (level: Answer['level'], more: Partial<Answer> = {}): Ai =>
    answering({ level, hazards: [HAZARD], missingInformation: MISSING, ruleIds: [], ...more });

  /** Uses up this window and the next one, so a test cannot fall between two. */
  async function spendLimit(): Promise<void> {
    const windowMs = SAFETY_ASSESS_RATE_WINDOW_SECONDS * 1000;
    const start = Math.floor(Date.now() / windowMs) * windowMs;
    for (const windowStart of [start, start + windowMs]) {
      await db
        .insert(schema.rateLimits)
        .values({
          key: getSafetyAssessRateLimitKey(userId),
          windowStart: new Date(windowStart),
          count: SAFETY_ASSESS_RATE_LIMIT,
        })
        .onConflictDoUpdate({
          target: [schema.rateLimits.key, schema.rateLimits.windowStart],
          set: { count: SAFETY_ASSESS_RATE_LIMIT },
        });
    }
  }

  /** The ways in which the AI can give no answer; each returns what assessRisk is called with. */
  const ways: Array<{ way: string; prepare: () => Promise<{ db: Db; ai?: Ai }> }> = [
    {
      way: 'over the hourly limit',
      prepare: async () => {
        await spendLimit();
        return { db, ai: answering({ level: 'low' }) };
      },
    },
    { way: 'the AI call fails', prepare: async () => ({ db, ai: makeStubAi().ai }) },
    {
      way: 'the daily budget is used up',
      prepare: async () => ({
        db,
        ai: makeStubAi({
          generate: async () => {
            throw new AppError('budget_reached', 429);
          },
        }).ai,
      }),
    },
    {
      way: 'there is no AI at all',
      prepare: async () => {
        restoreEnv();
        restoreEnv = applyTestEnv({ AI_PROVIDER: 'gemini' });
        resetAiForTests();
        return { db };
      },
    },
  ];

  const matrix = ways.flatMap((way) =>
    (['high', 'professional_only'] as const).map((level) => ({ ...way, level })),
  );

  it.each(matrix)('$way: "$level" stays, assessed again and again', async ({ level, prepare }) => {
    const id = await seedProjectRow(db, userId, HARMLESS);
    const before = await assessRisk(id, null, null, { db, ai: earlier(level) });
    expect(before.level).toBe(level);
    expect(before.ruleLevel).toBe('low');
    const boxes = await getSafetyChecklist(id, db);
    expect(boxes).toHaveLength(level === 'high' ? 1 : 0);
    expect(await isSafetyConfirmed(id, db)).toBe(false);

    const options = await prepare();
    for (let round = 1; round <= 3; round += 1) {
      const again = await assessRisk(id, null, null, options);
      expect(again.aiAvailable, `round ${round}`).toBe(false);
      expect(again.level, `round ${round}`).toBe(level);
      expect(again.aiLevel).toBe(level);
      expect(again.hazards).toEqual(before.hazards);
      expect(again.reasons).toEqual(before.reasons);
      expect(again.missingInformation).toEqual(MISSING);
      expect(again.professional).toEqual({ en: 'Heating engineer', ar: 'Heating engineer' });
      expect(await getRisk(id, db)).toEqual(again);
      expect(await getSafetyChecklist(id, db)).toEqual(boxes);
      expect(await isSafetyConfirmed(id, db)).toBe(false);
    }

    // Only a new answer from the AI lowers it.
    await db.delete(schema.rateLimits);
    const lowered = await assessRisk(id, null, null, { db, ai: answering({ level: 'low' }) });
    expect(lowered.level).toBe('low');
    expect(lowered.aiLevel).toBe('low');
    expect(lowered.hazards).toEqual([]);
    expect(await isSafetyConfirmed(id, db)).toBe(true);
    // And afterwards nothing brings the old level back.
    const after = await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
    expect(after.level).toBe('caution');
  });

  it.each(ways)('$way: a project the AI never looked at gets "caution"', async ({ prepare }) => {
    const id = await seedProjectRow(db, userId, HARMLESS);
    const options = await prepare();
    for (let round = 1; round <= 2; round += 1) {
      const risk = await assessRisk(id, null, null, options);
      expect(risk.level).toBe('caution');
      expect(risk.aiLevel).toBeNull();
      expect(risk.reasons.map((reason) => reason.code)).toEqual(['fallback:caution']);
    }
  });

  it('ticked safety boxes stay ticked', async () => {
    const id = await seedProjectRow(db, userId, HARMLESS);
    await assessRisk(id, null, null, { db, ai: earlier('high') });
    for (const item of await getSafetyChecklist(id, db)) {
      await setSafetyChecklistItem(id, item.itemKey, true, db);
    }
    expect(await isSafetyConfirmed(id, db)).toBe(true);
    await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
    await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
    expect((await getSafetyChecklist(id, db)).map((item) => item.checked)).toEqual([true]);
    expect(await isSafetyConfirmed(id, db)).toBe(true);
  });

  it.each([
    { ruleId: 'gas_systems', level: 'professional_only', goal: HARMLESS.goal },
    { ruleId: 'brakes', level: 'high', goal: HARMLESS.goal },
    {
      ruleId: 'trench_deep',
      level: 'professional_only',
      goal: 'Look at the garden edge, the soil was moved 2 metres down last year',
    },
  ])('a level that came from a rule the AI named ($ruleId) stays too', async ({ ruleId, level, goal }) => {
    const id = await seedProjectRow(db, userId, { ...HARMLESS, goal });
    const without = await assessRisk(id, null, null, { db, ai: answering({ level: 'low' }) });
    expect(without.level).toBe('low');
    const before = await assessRisk(id, null, null, {
      db,
      ai: answering({ level: 'low', ruleIds: [ruleId] }),
    });
    expect(before.level).toBe(level);
    const boxes = await getSafetyChecklist(id, db);

    for (let round = 1; round <= 2; round += 1) {
      const again = await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
      expect(again.level).toBe(level);
      expect(again.matchedRuleIds).toEqual([ruleId]);
      expect(again.hazards).toEqual(before.hazards);
      expect(again.professional).toEqual(before.professional);
      expect(await getSafetyChecklist(id, db)).toEqual(boxes);
    }
    // Also when the description says something else by now.
    await db.update(schema.projects).set({ goal: HARMLESS.goal }).where(eq(schema.projects.id, id));
    const changed = await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
    expect(changed.level).toBe(level);
    expect(changed.matchedRuleIds).toEqual([ruleId]);
  });

  it('a result saved before the named rules were stored by name keeps its level', async () => {
    const id = await seedProjectRow(db, userId, HARMLESS);
    await assessRisk(id, null, null, {
      db,
      ai: answering({ level: 'low', ruleIds: ['gas_systems'] }),
    });
    const events = and(
      eq(schema.projectEvents.projectId, id),
      eq(schema.projectEvents.type, 'risk_assessed'),
    );
    const [event] = await db.select().from(schema.projectEvents).where(events);
    const { aiRuleIds, ...old } = event!.data as Record<string, unknown>;
    expect(aiRuleIds).toEqual(['gas_systems']);
    await db.update(schema.projectEvents).set({ data: old }).where(events);
    const again = await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
    expect(again.level).toBe('professional_only');
  });

  it.each(['high', 'professional_only'] as const)(
    'a changed description does not lower "%s" until the AI answers again',
    async (level) => {
      const id = await seedProjectRow(db, userId, HARMLESS);
      await assessRisk(id, null, null, { db, ai: earlier(level) });
      await db
        .update(schema.projects)
        .set({ title: 'Read a book', goal: 'Sort the books on the table by colour' })
        .where(eq(schema.projects.id, id));
      const kept = await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
      expect(kept.level).toBe(level);
      const answered = await assessRisk(id, null, null, { db, ai: answering({ level: 'low' }) });
      expect(answered.level).toBe('low');
    },
  );

  it('the written rules may still raise the level, and the AI level is not lost by it', async () => {
    const id = await seedProjectRow(db, userId, HARMLESS);
    await assessRisk(id, null, null, { db, ai: earlier('high') });
    const raised = await assessRisk(id, null, 'There is a gas leak from the gas pipe.', {
      db,
      ai: makeStubAi().ai,
    });
    expect(raised.level).toBe('professional_only');
    expect(raised.hazards.some((hazard) => hazard.ruleId === 'gas_systems')).toBe(true);
    expect(raised.hazards.some((hazard) => hazard.source === 'ai')).toBe(true);
    const back = await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
    expect(back.level).toBe('high');
    expect(await isSafetyConfirmed(id, db)).toBe(false);
  });

  it('an assessment without the AI cannot overwrite an AI answer saved in the meantime', async () => {
    const id = await seedProjectRow(db, userId, HARMLESS);
    let fail: () => void = () => {};
    const slow = makeStubAi({
      generate: () =>
        new Promise((_resolve, reject) => {
          fail = () => reject(new AppError('ai_failed', 502));
        }),
    });
    const waiting = assessRisk(id, null, null, { db, ai: slow.ai });
    while (slow.stats.generateCalls === 0) {
      await new Promise((resolve) => setTimeout(resolve, 5));
    }
    await assessRisk(id, null, null, { db, ai: earlier('professional_only') });
    fail();
    expect((await waiting).level).toBe('professional_only');
    expect((await getRisk(id, db))?.level).toBe('professional_only');
  });

  it('asking again over the limit through the app leaves the level and the guide rules as before', async () => {
    const id = await seedProjectRow(db, userId, {
      ...HARMLESS,
      categorySlug: 'agriculture',
    });
    await db.update(schema.projects).set({ kind: 'grow' }).where(eq(schema.projects.id, id));
    const session = async () => makeSessionUser(userId);
    const assess = async (ai: Ai): Promise<{ level: string; confirmed: boolean }> => {
      const response = await createProjectRiskPostRoute({ db, ai, getSession: session })(
        makeJsonRequest('POST', `/api/projects/${id}/risk`, {}),
        { params: Promise.resolve({ id }) },
      );
      expect(response.status).toBe(200);
      return (await response.json()) as { level: string; confirmed: boolean };
    };

    expect(await assess(earlier('high'))).toMatchObject({ level: 'high', confirmed: false });
    await spendLimit();
    expect(await assess(answering({ level: 'low' }))).toMatchObject({
      level: 'high',
      confirmed: false,
    });
    await expect(requestGuide(userId, id, {}, { db })).rejects.toMatchObject({ code: 'conflict' });

    // The irrigation plan is the other way to a new assessment.
    await db.delete(schema.rateLimits);
    expect(await assess(earlier('professional_only'))).toMatchObject({
      level: 'professional_only',
    });
    await spendLimit();
    await putFarmDesign(userId, id, OLIVE_INPUTS, { db, ai: answering({ level: 'low' }) });
    expect(await getRisk(id, db)).toMatchObject({
      level: 'professional_only',
      aiLevel: 'professional_only',
      aiAvailable: false,
    });
    expect(await isSafetyConfirmed(id, db)).toBe(false);

    // A guide asked for now is planned as "professional only".
    const plans: string[] = [];
    registerScript('guide.plan', (input) => {
      plans.push(JSON.stringify(input));
      throw new AppError('ai_failed', 502);
    });
    await expect(generateGuide(userId, id, { db })).rejects.toThrow();
    expect(plans[0]).toMatch(/level\\*":\s*\\*"professional_only/);
  });
});
