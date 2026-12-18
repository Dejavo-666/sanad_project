import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  buildAssistantAllowedNumbers,
  loadAssistantContext,
} from '@/modules/assistant/context';
import { calculateDesign } from '@/modules/farm/design';
import { saveFarmDesign } from '@/modules/farm/service';
import type { FarmDesignInput } from '@/modules/farm/types';
import { createProject } from '@/modules/projects/service';

const OLIVE_FIELD: FarmDesignInput = {
  shape: 'rectangle',
  lengthM: 100,
  widthM: 50,
  heightDifferenceM: 0,
  waterSource: 'well',
  availableFlowM3h: 5,
  waterQuality: 'good',
  cropId: 'olives',
  soilTexture: 'loam',
  method: 'drip',
  hoursAvailablePerDay: 10,
  etoAssumption: 'mild',
};

async function seedUser(db: Db): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Farm Assistant User',
    email: `farm-assistant-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale: 'en',
    units: 'metric',
    experience: 'beginner',
  });
  return userId;
}

describe('assistant context with a saved farm design', () => {
  it('adds the calculated farm design text and its allowed numbers', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db);
    const project = await createProject(
      userId,
      {
        goal: 'Design drip irrigation for a 5,000 m² olive field near Mafraq.',
        kind: 'build',
        categorySlug: 'agriculture',
      },
      { db },
    );
    const saved = await saveFarmDesign(userId, project.id, OLIVE_FIELD, {
      db,
      skipSafetyCheck: true,
    });
    expect(saved.result.ok).toBe(true);
    const design = calculateDesign(OLIVE_FIELD);
    expect(design.ok).toBe(true);
    if (!design.ok) return;

    const context = await loadAssistantContext(
      userId,
      project.id,
      { question: 'How many emitters and zones does my field need?' },
      { db },
    );
    expect(context.farmDesign).not.toBeNull();
    expect(context.farmDesign).toContain('Emitters:');
    expect(context.farmDesign).toContain('Materials');
    expect(context.text).toContain('Calculated farm design');
    expect(context.text).toContain(design.pipes.main.outsideDiameterMm.toString());

    const calculated = context.allowedNumbers.filter(
      (item) => item.source === 'calculated',
    );
    expect(calculated.length).toBeGreaterThan(0);
    expect(calculated).toContainEqual(
      expect.objectContaining({
        value: design.pipes.main.insideDiameterMm,
        unit: 'mm',
        source: 'calculated',
      }),
    );
    expect(calculated).toContainEqual(
      expect.objectContaining({
        value: design.summary.areaM2,
        unit: 'm²',
        source: 'calculated',
      }),
    );
    expect(calculated.some((item) => item.unit === 'PN')).toBe(true);
  });

  it('includes design allowed numbers when buildAssistantAllowedNumbers gets the design', () => {
    const design = calculateDesign(OLIVE_FIELD);
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    const allowed = buildAssistantAllowedNumbers([], [], [], design);
    expect(
      allowed.some(
        (item) =>
          item.source === 'calculated' &&
          item.unit === 'mm' &&
          item.value === design.pipes.main.insideDiameterMm,
      ),
    ).toBe(true);
    const fromView = buildAssistantAllowedNumbers([], [], [], {
      ok: true,
      result: design,
    });
    expect(fromView.length).toBe(allowed.length);
    const deduped = buildAssistantAllowedNumbers([], [], [], [
      { value: design.pipes.main.insideDiameterMm, unit: 'mm', source: 'calculated' },
    ]);
    expect(
      deduped.filter(
        (item) =>
          item.unit === 'mm' &&
          item.value === design.pipes.main.insideDiameterMm,
      ),
    ).toHaveLength(1);
  });

  it('leaves farmDesign null and adds no calculated numbers without a design', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db);
    const project = await createProject(
      userId,
      {
        goal: 'Plant a small garden bed.',
        kind: 'build',
        categorySlug: 'agriculture',
      },
      { db },
    );
    const context = await loadAssistantContext(
      userId,
      project.id,
      { question: 'What tools do I need?' },
      { db },
    );
    expect(context.farmDesign).toBeNull();
    expect(context.text).not.toContain('Calculated farm design');
    expect(
      context.allowedNumbers.filter((item) => item.source === 'calculated'),
    ).toEqual([]);
  });
});
