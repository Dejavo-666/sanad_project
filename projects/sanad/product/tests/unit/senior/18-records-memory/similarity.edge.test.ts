import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { getProject } from '@/modules/projects/service';
import {
  completeProject,
  completionListeners,
  deleteRecord,
  findSimilar,
  getRecord,
  getUserHistoryPrompt,
  hideRecord,
  registerRecordJobs,
  setRecordsJobDepsForTests,
  similarProviders,
  unhideRecord,
} from '@/modules/records/service';
import { productMatchScore } from '@/modules/records/similar';
import type { RecordSummary } from '@/modules/records/types';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  addGuide,
  seedConfirmedProduct,
  seedProject,
  seedUser,
} from '../../records/helpers';

const TEST_SECRET = 'sanad-senior-records-similarity-secret-0123456789abcdef';

describe('senior records similarity edge cases', () => {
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
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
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

  async function createWashingMachineRecord(
    userId: string,
    input: {
      title?: string;
      goal: string;
      outcome: 'solved' | 'partly' | 'not_solved' | 'handed_to_professional';
      notes?: string;
      problems?: string[];
      manufacturer?: string;
      model?: string;
      categorySlug?: string;
    },
  ): Promise<string> {
    const projectId = await seedProject(db, userId, {
      goal: input.goal,
      title: input.title,
      categorySlug: input.categorySlug ?? 'appliances',
    });
    if (input.manufacturer || input.model) {
      await seedConfirmedProduct(db, userId, projectId, {
        manufacturer: input.manufacturer ?? 'Bosch',
        model: input.model ?? 'WAU28',
      });
    }
    await addGuide(db, projectId);
    await completeProject(
      userId,
      projectId,
      {
        outcome: input.outcome,
        notes: input.notes,
        problems: input.problems,
      },
      { db },
    );
    return projectId;
  }

  it('finds the earlier washing machine drain record from a reworded English query', async () => {
    const userId = await seedUser(db, 'en');
    const drainProject = await createWashingMachineRecord(userId, {
      goal: 'The washing machine will not drain the water and water stays in the drum.',
      outcome: 'solved',
      notes: 'Cleaned the blocked drain filter.',
      problems: ['Water stays in the drum'],
    });

    const result = await findSimilar(
      userId,
      {
        text: 'Washer will not empty, water stays inside the drum',
        categorySlug: 'appliances',
      },
      { db, skipEmbedding: true },
    );

    expect(result.own.map((match) => match.projectId)).toContain(drainProject);
  });

  it('finds the earlier English washing machine record from an Arabic query', async () => {
    const userId = await seedUser(db, 'ar');
    const drainProject = await createWashingMachineRecord(userId, {
      goal: 'The washing machine will not drain the water and leaves water in the drum.',
      outcome: 'solved',
      notes: 'Cleaned the blocked drain filter.',
      problems: ['Water stays in the drum'],
    });

    const result = await findSimilar(
      userId,
      {
        text: 'الغسالة لا تصرف الماء ويتجمع الماء في الحلة',
        categorySlug: 'appliances',
      },
      { db, skipEmbedding: true },
    );

    expect(result.own.map((match) => match.projectId)).toContain(drainProject);
  });

  it('does not suggest a different fault on the same washing machine model', async () => {
    const userId = await seedUser(db, 'en');
    const drainProject = await createWashingMachineRecord(userId, {
      title: 'Washing machine stopped working, will not drain water',
      goal: 'The washing machine stopped working and will not drain water.',
      outcome: 'solved',
      notes: 'Cleared the blocked drain filter.',
      problems: ['Water will not drain'],
      manufacturer: 'Bosch',
      model: 'WAU28',
    });

    const result = await findSimilar(
      userId,
      {
        text: 'Washing machine stopped working and will not spin',
        product: {
          itemType: 'Washing machine',
          manufacturer: 'Bosch',
          model: 'WAU28',
        },
        categorySlug: 'appliances',
      },
      { db, skipEmbedding: true },
    );

    expect(result.own.map((match) => match.projectId)).not.toContain(drainProject);
  });

  it('does not suggest a record for an unrelated bicycle problem', async () => {
    const userId = await seedUser(db, 'en');
    await createWashingMachineRecord(userId, {
      goal: 'The washing machine will not drain the water.',
      outcome: 'solved',
      notes: 'Cleaned the blocked drain filter.',
      problems: ['Water stays in the drum'],
    });

    const result = await findSimilar(
      userId,
      {
        text: 'The bicycle tyre is flat and the wheel rim is bent',
        categorySlug: 'appliances',
      },
      { db, skipEmbedding: true },
    );

    expect(result.own).toEqual([]);
  });

  it('never suggests another user record even when only the other user has a match', async () => {
    const userA = await seedUser(db, 'en');
    const userB = await seedUser(db, 'en');
    const otherProject = await createWashingMachineRecord(userB, {
      goal: 'The washing machine will not drain the water.',
      outcome: 'solved',
      notes: 'Cleaned the blocked drain filter.',
      problems: ['Water stays in the drum'],
    });

    const result = await findSimilar(
      userA,
      {
        text: 'Washer will not empty, water stays inside the drum',
        categorySlug: 'appliances',
      },
      { db, skipEmbedding: true },
    );

    expect(result.own).toEqual([]);
    expect(result.results.map((match) => match.projectId)).not.toContain(
      otherProject,
    );
  });

  it('hides a hidden record from suggestions and shows it again after unhiding', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await createWashingMachineRecord(userId, {
      goal: 'The washing machine will not drain water from the drum.',
      outcome: 'solved',
      notes: 'Cleaned the drain filter.',
    });

    await hideRecord(userId, projectId, true, { db });
    const whileHidden = await findSimilar(
      userId,
      { text: 'Washing machine drain water problem', categorySlug: 'appliances' },
      { db, skipEmbedding: true },
    );
    expect(whileHidden.own.map((match) => match.projectId)).not.toContain(
      projectId,
    );

    await unhideRecord(userId, projectId, { db });
    const afterUnhide = await findSimilar(
      userId,
      { text: 'Washing machine drain water problem', categorySlug: 'appliances' },
      { db, skipEmbedding: true },
    );
    expect(afterUnhide.own.map((match) => match.projectId)).toContain(projectId);
  });

  it('stops suggesting a record after deleteRecord while keeping the project', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await createWashingMachineRecord(userId, {
      goal: 'The washing machine will not drain water from the drum.',
      outcome: 'solved',
      notes: 'Cleaned the drain filter.',
    });

    const deleted = await deleteRecord(userId, projectId, { db });
    expect(deleted.deleted).toBe(true);
    expect(await getRecord(userId, projectId, { db })).toBeNull();
    expect((await getProject(userId, projectId, { db })).id).toBe(projectId);

    const result = await findSimilar(
      userId,
      { text: 'Washing machine drain water problem', categorySlug: 'appliances' },
      { db, skipEmbedding: true },
    );
    expect(result.own.map((match) => match.projectId)).not.toContain(projectId);
  });

  it('scores an exact model as 1 and the same manufacturer and type as 0.5', () => {
    const summary = {
      manufacturer: 'Bosch',
      model: 'WAU28',
      itemType: 'Washing machine',
      categorySlug: 'appliances',
    } as unknown as RecordSummary;

    expect(productMatchScore({ model: 'wau-28' }, summary)).toBe(1);
    expect(
      productMatchScore(
        {
          manufacturer: ' BOSCH ',
          itemType: 'washing machine',
          model: 'OTHER-MODEL',
        },
        summary,
      ),
    ).toBe(0.5);
    expect(
      productMatchScore(
        { manufacturer: 'AEG', itemType: 'Washing machine', model: 'OTHER' },
        summary,
      ),
    ).toBe(0);
  });

  it('returns at most three results at or above the threshold, best first', async () => {
    const userId = await seedUser(db, 'en');
    for (let index = 0; index < 4; index += 1) {
      await createWashingMachineRecord(userId, {
        title: `Washing machine drain failure ${index}`,
        goal: 'The washing machine will not drain water and water stays in the drum.',
        outcome: 'solved',
        notes: 'Cleaned the blocked drain filter.',
        problems: ['Water stays in the drum'],
      });
    }

    const result = await findSimilar(
      userId,
      {
        text: 'Washer does not drain water, water stays in the drum',
        categorySlug: 'appliances',
      },
      { db, skipEmbedding: true },
    );

    expect(result.own.length).toBeGreaterThan(0);
    expect(result.own.length).toBeLessThanOrEqual(3);
    expect(result.results.length).toBeLessThanOrEqual(3);
    for (const match of result.own) {
      expect(match.score).toBeGreaterThanOrEqual(0.55 - 1e-9);
    }
    for (let index = 1; index < result.own.length; index += 1) {
      expect(result.own[index - 1]!.score).toBeGreaterThanOrEqual(
        result.own[index]!.score,
      );
    }
  });

  it('labels a solved matching own record as you repaired this before', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await createWashingMachineRecord(userId, {
      goal: 'The washing machine will not drain water.',
      outcome: 'solved',
      notes: 'Cleaned the drain filter.',
      manufacturer: 'Bosch',
      model: 'WAU28',
    });

    const result = await findSimilar(
      userId,
      {
        text: 'Washer will not drain water',
        product: { itemType: 'Washing machine', manufacturer: 'Bosch', model: 'WAU28' },
        categorySlug: 'appliances',
      },
      { db, skipEmbedding: true },
    );

    const match = result.own.find((entry) => entry.projectId === projectId);
    expect(match?.youRepairedBefore).toBe(true);
    expect(match?.label).toBe('you_repaired_before');
  });

  it('labels a not_solved matching own record as did not help last time', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await createWashingMachineRecord(userId, {
      goal: 'The washing machine will not drain water.',
      outcome: 'not_solved',
      notes: 'Replaced the hose but water still stays in the drum.',
      problems: ['Water stays in the drum'],
      manufacturer: 'Bosch',
      model: 'WAU28',
    });

    const result = await findSimilar(
      userId,
      {
        text: 'Washer will not drain water',
        product: { itemType: 'Washing machine', manufacturer: 'Bosch', model: 'WAU28' },
        categorySlug: 'appliances',
      },
      { db, skipEmbedding: true },
    );

    const match = result.own.find((entry) => entry.projectId === projectId);
    expect(match?.didNotWork).toBe(true);
    expect(match?.youRepairedBefore).toBe(false);
    expect(match?.label).toBe('did_not_help_last_time');
  });

  it('returns community provider results separately and ignores a failing provider', async () => {
    const userId = await seedUser(db, 'en');
    const ownProject = await createWashingMachineRecord(userId, {
      goal: 'The washing machine will not drain water.',
      outcome: 'solved',
      notes: 'Cleaned the drain filter.',
    });
    similarProviders.push(async () => {
      throw new Error('provider down');
    });
    similarProviders.push(async () => [
      {
        fixId: 'fix-community-1',
        title: 'Community drain fix',
        fault: 'Washing machine does not drain water',
        solution: 'Clean the pump filter.',
        outcome: 'solved',
        score: 0.85,
        date: '2026-12-10T00:00:00.000Z',
      },
    ]);

    const result = await findSimilar(
      userId,
      { text: 'washing machine drain water', categorySlug: 'appliances' },
      { db, skipEmbedding: true },
    );

    expect(result.own.map((match) => match.projectId)).toContain(ownProject);
    expect(result.community).toHaveLength(1);
    expect(result.community[0]?.source).toBe('community');
    expect(result.community[0]?.fixId).toBe('fix-community-1');
    expect(result.own.every((match) => match.source === 'own')).toBe(true);
  });

  it('excludes the current project from its own similar suggestions', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await createWashingMachineRecord(userId, {
      goal: 'The washing machine will not drain water.',
      outcome: 'solved',
      notes: 'Cleaned the drain filter.',
    });

    const result = await findSimilar(
      userId,
      { text: 'washing machine drain water', categorySlug: 'appliances' },
      { db, skipEmbedding: true, excludeProjectId: projectId },
    );

    expect(result.own.map((match) => match.projectId)).not.toContain(projectId);
  });

  it('formats user history with the exact unverified label and without another user record', async () => {
    const userA = await seedUser(db, 'en');
    const userB = await seedUser(db, 'en');
    const projectA = await createWashingMachineRecord(userA, {
      title: 'My drain filter repair',
      goal: 'The washing machine will not drain water.',
      outcome: 'solved',
      notes: 'Cleaned the drain filter.',
    });
    const projectB = await createWashingMachineRecord(userB, {
      title: 'Other user private drain record',
      goal: 'The washing machine will not drain water.',
      outcome: 'solved',
      notes: 'Cleaned the drain filter.',
    });
    void projectA;
    void projectB;

    const prompt = await getUserHistoryPrompt(
      userA,
      { text: 'washing machine drain water', categorySlug: 'appliances' },
      { db },
    );

    expect(prompt).toContain('user history, unverified');
    expect(prompt).toContain('My drain filter repair');
    expect(prompt).not.toContain('Other user private drain record');
  });

  it('returns empty similarity arrays for an empty query', async () => {
    const userId = await seedUser(db, 'en');
    const result = await findSimilar(userId, { text: '' }, { db });
    expect(result.own).toEqual([]);
    expect(result.community).toEqual([]);
    expect(result.results).toEqual([]);
  });
});
