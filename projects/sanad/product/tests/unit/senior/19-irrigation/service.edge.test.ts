import crypto from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import type { Ai } from '@/server/ai';
import { createProject } from '@/modules/projects/service';
import { getRisk } from '@/modules/safety/service';
import {
  calculateFarmCostSheet,
  generateFarmPlan,
  getFarmDesign,
  requestFarmPlan,
  saveFarmDesign,
  startFarmGuide,
} from '@/modules/farm/service';

const BASE_INPUT = {
  lengthM: 100,
  widthM: 50,
  waterSource: 'well',
  availableFlowM3h: 5,
  waterQuality: 'good',
  cropId: 'olives',
  soilTexture: 'loam',
  method: 'auto',
  hoursAvailablePerDay: 10,
  etoAssumption: 'mild',
};

async function seedUser(db: Db, locale: 'en' | 'ar' = 'en'): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Senior Farm User',
    email: `senior-farm-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale,
    units: 'metric',
    experience: 'beginner',
  });
  return userId;
}

async function seedAgricultureProject(
  db: Db,
  userId: string,
  goal = 'Design drip irrigation for an olive field.',
): Promise<string> {
  const project = await createProject(
    userId,
    { goal, kind: 'grow', categorySlug: 'agriculture' },
    { db },
  );
  return project.id;
}

function fakeAi(result: unknown): Ai {
  return {
    generate: async () => result,
  } as unknown as Ai;
}

describe('senior farm service edge cases', () => {
  let db: Db;

  beforeAll(async () => {
    db = await createTestDb();
  });

  it('returns null for a blank project id and 404 for a missing owned project', async () => {
    const userId = await seedUser(db);
    expect(await getFarmDesign('   ', { db, userId })).toBeNull();
    await expect(
      getFarmDesign('missing-project-id', { db, userId }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('refuses to start a guide without a feasible saved design', async () => {
    const userId = await seedUser(db);
    const projectId = await seedAgricultureProject(db, userId);
    await expect(
      startFarmGuide(userId, projectId, { db }),
    ).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: { code: 'farm_design_required' },
    });

    const saved = await saveFarmDesign(
      userId,
      projectId,
      { ...BASE_INPUT, hoursAvailablePerDay: 0.5 },
      { db, skipSafetyCheck: true },
    );
    expect(saved.result.ok).toBe(false);
    await expect(
      startFarmGuide(userId, projectId, { db }),
    ).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: { code: 'farm_design_infeasible' },
    });
  });

  it('flags a grid connection chosen as the pump energy source even when the design fails', async () => {
    const userId = await seedUser(db);
    const projectId = await seedAgricultureProject(db, userId);
    const saved = await saveFarmDesign(
      userId,
      projectId,
      {
        ...BASE_INPUT,
        energySource: 'grid_connection',
        hoursAvailablePerDay: 0.5,
      },
      { db },
    );
    expect(saved.result.ok).toBe(false);
    const risk = await getRisk(projectId, { db });
    expect(risk?.matchedRuleIds).toContain('grid_connection');
    expect(risk?.level).toBe('professional_only');
  });

  it('flags an Arabic deep well on a failed design save', async () => {
    const userId = await seedUser(db);
    const projectId = await seedAgricultureProject(db, userId);
    const saved = await saveFarmDesign(
      userId,
      projectId,
      {
        ...BASE_INPUT,
        waterSource: 'بئر عميق',
        hoursAvailablePerDay: 0.5,
      },
      { db },
    );
    expect(saved.result.ok).toBe(false);
    const risk = await getRisk(projectId, { db });
    expect(risk?.matchedRuleIds).toContain('confined_spaces_wells_tanks');
    expect(risk?.level).toBe('professional_only');
  });

  it('rejects another user requesting or generating a farm plan for an owner project', async () => {
    const ownerId = await seedUser(db);
    const otherId = await seedUser(db, 'ar');
    const projectId = await seedAgricultureProject(db, ownerId);
    const ai = fakeAi({
      summary: 'Questions',
      questions: [
        {
          key: 'bird_count',
          question: 'How many birds?',
          why: 'Sets space.',
          howToFind: 'Count them.',
          unit: 'head',
        },
      ],
      numbersToLookUp: [],
      safetyNotes: [],
    });

    await expect(
      generateFarmPlan(otherId, projectId, { farmType: 'poultry' }, { db, ai }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      requestFarmPlan(otherId, projectId, { farmType: 'poultry' }, { db, ai }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('falls back to localized questions when the AI returns malformed data', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedAgricultureProject(db, userId);
    const plan = await generateFarmPlan(
      userId,
      projectId,
      { farmType: 'poultry', locale: 'ar' },
      {
        db,
        ai: fakeAi({
          summary: 42,
          questions: 'not-an-array',
          numbersToLookUp: null,
          safetyNotes: {},
        }),
      },
    );
    expect(plan.farmType).toBe('poultry');
    expect(plan.questions.length).toBeGreaterThan(0);
    expect(plan.questions[0]?.question).toMatch(/[\u0600-\u06FF]/);
  });

  it('truncates the AI question list to ten and fills missing fields with defaults', async () => {
    const userId = await seedUser(db);
    const projectId = await seedAgricultureProject(db, userId);
    const plan = await generateFarmPlan(
      userId,
      projectId,
      { farmType: 'greenhouse', locale: 'en' },
      {
        db,
        ai: fakeAi({
          summary: '  Greenhouse questions  ',
          questions: Array.from({ length: 12 }, (_, index) => ({
            key: `q${index}`,
            question: `  Question ${index}  `,
            extra: 'ignored',
          })),
          numbersToLookUp: [],
          safetyNotes: [],
        }),
      },
    );
    expect(plan.summary).toBe('Greenhouse questions');
    expect(plan.questions).toHaveLength(10);
    expect(plan.questions[0]?.question).toBe('Question 0');
    expect(plan.questions[0]?.why).toBe('');
    expect(plan.questions[0]?.howToFind).toBe('');
  });

  it('reports AI unavailable and budget reached without calling a model', async () => {
    const userId = await seedUser(db);
    const projectId = await seedAgricultureProject(db, userId);
    await expect(
      generateFarmPlan(userId, projectId, { farmType: 'poultry' }, {
        db,
        aiStatusOverride: { available: false, reason: 'no_key', testMode: false },
      }),
    ).rejects.toMatchObject({ code: 'ai_unavailable', status: 503 });
    await expect(
      generateFarmPlan(userId, projectId, { farmType: 'poultry' }, {
        db,
        aiStatusOverride: { available: false, reason: 'budget_reached', testMode: false },
      }),
    ).rejects.toMatchObject({ code: 'budget_reached', status: 429 });
  });

  it('calculates cost sheets with Arabic digits, decimal commas, other costs and yields', () => {
    const result = calculateFarmCostSheet({
      currency: ' JOD ',
      otherCosts: '٥',
      items: [{ name: 'Feed', quantity: '١٠٠', unit: 'kg', unitCost: '٢,٥' }],
      yields: [
        { name: 'Milk', quantity: '٢٠', unit: 'L', unitPrice: '١٢,٥' },
      ],
    });
    expect(result.ok).toBe(true);
    expect(result.currency).toBe('JOD');
    expect(result.totalCost).toBe(255);
    expect(result.totalYieldQuantity).toBe(20);
    expect(result.totalRevenue).toBe(250);
    expect(result.costPerUnit).toBeCloseTo(12.75, 9);
    expect(result.breakEvenQuantity).toBeCloseTo(20.4, 9);
    expect(result.profit).toBe(-5);
    expect(result.errors).toEqual([]);
  });

  it('ignores an empty cost row whose numeric fields contain only spaces', () => {
    const result = calculateFarmCostSheet({
      items: [
        { name: 'Feed', quantity: '100', unit: 'kg', unitCost: '2' },
        { name: '', quantity: '   ', unit: '', unitCost: '   ' },
      ],
      yields: [],
    });
    expect(result.ok).toBe(true);
    expect(result.items).toHaveLength(1);
    expect(result.totalCost).toBe(200);
  });
});
