import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import type { Ai } from '@/server/ai';
import { createProject } from '@/modules/projects/service';
import { getRisk } from '@/modules/safety/service';
import { createConversation, getConversationContext } from '@/modules/expert/service';
import {
  calculateFarmCostSheet,
  designAllowedNumbers,
  exportFarmDesigns,
  generateFarmPlan,
  getFarmDesign,
  resolveDesignAllowedNumbers,
  saveFarmDesign,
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
    name: 'Farm Worker',
    email: `farm-${userId.slice(0, 8)}@example.com`,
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
  goal = 'Design drip irrigation for a 50 by 100 metre olive field.',
): Promise<string> {
  const project = await createProject(
    userId,
    { goal, kind: 'grow', categorySlug: 'agriculture' },
    { db },
  );
  return project.id;
}

describe('farm design service', () => {
  it('saves, versions, reads and exports a farm design owned by the user', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db);
    const otherUserId = await seedUser(db, 'ar');
    const projectId = await seedAgricultureProject(db, userId);

    const first = await saveFarmDesign(userId, projectId, BASE_INPUT, { db });
    expect(first.version).toBe(1);
    expect(first.result.ok).toBe(true);
    expect(first.projectId).toBe(projectId);

    const read = await getFarmDesign(projectId, { db, userId });
    expect(read?.id).toBe(first.id);
    expect(read?.result.ok).toBe(true);

    const second = await saveFarmDesign(
      userId,
      projectId,
      { ...BASE_INPUT, hoursAvailablePerDay: 11 },
      { db },
    );
    expect(second.version).toBe(2);
    expect(second.id).toBe(first.id);

    const rows = await db
      .select()
      .from(schema.farmDesigns)
      .where(eq(schema.farmDesigns.projectId, projectId));
    expect(rows).toHaveLength(1);

    await expect(
      getFarmDesign(projectId, { db, userId: otherUserId }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      saveFarmDesign(otherUserId, projectId, BASE_INPUT, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    const exported = await exportFarmDesigns(userId, { db });
    expect(exported).toHaveLength(1);
    expect(exported[0]?.projectId).toBe(projectId);
    expect(exported[0]?.result.ok).toBe(true);
  });

  it('returns the calculated allowed numbers for guides and the assistant', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db);
    const projectId = await seedAgricultureProject(db, userId);
    const saved = await saveFarmDesign(userId, projectId, BASE_INPUT, { db });
    const savedResult = saved.result;
    expect(savedResult.ok).toBe(true);
    if (!savedResult.ok) return;

    const allowed = await resolveDesignAllowedNumbers(projectId, { db });
    expect(allowed.length).toBeGreaterThan(5);
    expect(allowed).toEqual(designAllowedNumbers(savedResult));
    expect(allowed.some((item) => item.source === 'calculated')).toBe(true);

    const conversation = await createConversation(
      userId,
      { projectId, title: 'Farm question' },
      { db },
    );
    const context = await getConversationContext(userId, conversation.id, { db });
    expect(
      context.allowedNumbers.some(
        (item) =>
          item.source === 'calculated' &&
          item.unit === 'mm' &&
          item.value === savedResult.pipes.main.insideDiameterMm,
      ),
    ).toBe(true);
  });

  it('runs the fixed safety rules for a deep well, tank entry, grid connection and chemicals', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db);

    const deepProject = await seedAgricultureProject(db, userId);
    await saveFarmDesign(
      userId,
      deepProject,
      { ...BASE_INPUT, waterSource: 'deep_well' },
      { db },
    );
    const deepRisk = await getRisk(deepProject, { db });
    expect(deepRisk?.level).toBe('professional_only');
    expect(deepRisk?.matchedRuleIds).toContain('confined_spaces_wells_tanks');

    const tankProject = await seedAgricultureProject(db, userId);
    await saveFarmDesign(
      userId,
      tankProject,
      { ...BASE_INPUT, waterSource: 'tank', tankEntry: true },
      { db },
    );
    const tankRisk = await getRisk(tankProject, { db });
    expect(tankRisk?.level).toBe('professional_only');

    const gridProject = await seedAgricultureProject(db, userId);
    await saveFarmDesign(
      userId,
      gridProject,
      { ...BASE_INPUT, energySource: 'grid_connection' },
      { db },
    );
    const gridRisk = await getRisk(gridProject, { db });
    expect(gridRisk?.level).toBe('professional_only');
    expect(gridRisk?.matchedRuleIds).toContain('grid_connection');

    const chemicalProject = await seedAgricultureProject(db, userId);
    await saveFarmDesign(
      userId,
      chemicalProject,
      { ...BASE_INPUT, usesChemicals: true },
      { db },
    );
    const chemicalRisk = await getRisk(chemicalProject, { db });
    expect(chemicalRisk?.level).toBe('high');
    expect(chemicalRisk?.matchedRuleIds).toContain('pesticides_general');

    const eventCount = await db
      .select({ id: schema.projectEvents.id })
      .from(schema.projectEvents)
      .where(
        and(
          eq(schema.projectEvents.projectId, deepProject),
          eq(schema.projectEvents.type, 'risk_assessed'),
        ),
      );
    expect(eventCount.length).toBeGreaterThan(0);
  });

  it('calculates farm cost sheets and break-even from user numbers', () => {
    const result = calculateFarmCostSheet({
      currency: 'JOD',
      items: [
        { name: 'Feed', quantity: '100', unit: 'kg', unitCost: '2' },
        { name: 'Labour', quantity: '5', unit: 'day', unitCost: '10' },
      ],
      yields: [{ name: 'Chickens', quantity: '٥٠', unit: 'bird', unitPrice: '6' }],
    });
    expect(result.ok).toBe(true);
    expect(result.totalCost).toBe(250);
    expect(result.totalYieldQuantity).toBe(50);
    expect(result.totalRevenue).toBe(300);
    expect(result.costPerUnit).toBe(5);
    expect(result.breakEvenQuantity).toBeCloseTo(250 / 6, 6);
    expect(result.breakEvenPricePerUnit).toBe(5);
    expect(result.profit).toBe(50);

    const bad = calculateFarmCostSheet({
      items: [{ name: 'Feed', quantity: '-1', unitCost: '2' }],
      yields: [],
    });
    expect(bad.ok).toBe(false);
    expect(bad.errors.length).toBeGreaterThan(0);
  });

  it('asks farm.plan questions for the farm type and falls back when AI leaves questions empty', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db);
    const projectId = await seedAgricultureProject(
      db,
      userId,
      'Plan a small poultry house for twenty chickens.',
    );

    const fakeAi = {
      generate: async () => ({
        summary: 'Questions for a poultry project.',
        questions: [
          {
            key: 'bird_count',
            question: 'How many birds do you have?',
            why: 'It sets the space needed.',
            howToFind: 'Count them.',
            unit: 'head',
          },
        ],
        numbersToLookUp: [],
        safetyNotes: [],
      }),
    } as unknown as Ai;
    const plan = await generateFarmPlan(
      userId,
      projectId,
      { farmType: 'poultry', locale: 'en' },
      { db, ai: fakeAi },
    );
    expect(plan.farmType).toBe('poultry');
    expect(plan.questions).toHaveLength(1);
    expect(plan.questions[0]?.question).toContain('birds');

    const emptyAi = {
      generate: async () => ({
        summary: '',
        questions: [],
        numbersToLookUp: [],
        safetyNotes: [],
      }),
    } as unknown as Ai;
    const fallback = await generateFarmPlan(
      userId,
      projectId,
      { farmType: 'poultry', locale: 'ar' },
      { db, ai: emptyAi },
    );
    expect(fallback.questions.length).toBeGreaterThan(0);
  });
});
