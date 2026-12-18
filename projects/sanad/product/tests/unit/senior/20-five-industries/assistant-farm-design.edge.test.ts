import { describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import {
  buildAssistantAllowedNumbers,
  loadAssistantContext,
} from '@/modules/assistant/context';
import { scanClaims } from '@/modules/claims/scan';
import { calculateDesign } from '@/modules/farm/design';
import { saveFarmDesign } from '@/modules/farm/service';
import { createProject } from '@/modules/projects/service';
import { OLIVE_FIELD, seedUser } from './helpers';

async function seedProject(userId: string, db: Awaited<ReturnType<typeof createTestDb>>, goal: string) {
  return createProject(
    userId,
    { goal, kind: 'build', categorySlug: 'agriculture' },
    { db },
  );
}

describe('senior assistant farm-design edge cases', () => {
  it('uses the latest saved farm design text and calculated numbers', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db, 'en');
    const project = await seedProject(
      userId,
      db,
      'Design drip irrigation for a 5,000 m² olive field near Mafraq.',
    );

    const first = await saveFarmDesign(userId, project.id, OLIVE_FIELD, {
      db,
      skipSafetyCheck: true,
    });
    expect(first.result.ok).toBe(true);
    const firstContext = await loadAssistantContext(
      userId,
      project.id,
      { question: 'How many emitters and zones does my field need?' },
      { db },
    );
    expect(firstContext.farmDesign).toContain('Emitters:');
    expect(firstContext.farmDesign).toContain('Materials');
    const firstCalculated = firstContext.allowedNumbers.filter(
      (item) => item.source === 'calculated',
    );
    expect(firstCalculated).toContainEqual(
      expect.objectContaining({ value: 5000, unit: 'm²' }),
    );

    const second = await saveFarmDesign(
      userId,
      project.id,
      {
        ...OLIVE_FIELD,
        lengthM: 120,
        availableFlowM3h: 6,
      },
      { db, skipSafetyCheck: true },
    );
    expect(second.result.ok).toBe(true);
    expect(second.version).toBeGreaterThan(first.version);
    const secondContext = await loadAssistantContext(
      userId,
      project.id,
      { question: 'How many emitters and zones does my field need?' },
      { db },
    );
    expect(secondContext.farmDesign).toContain('Area: 6000 m2');
    const secondCalculated = secondContext.allowedNumbers.filter(
      (item) => item.source === 'calculated',
    );
    expect(secondCalculated).toContainEqual(
      expect.objectContaining({ value: 6000, unit: 'm²' }),
    );
    expect(secondCalculated).not.toContainEqual(
      expect.objectContaining({ value: 5000, unit: 'm²' }),
    );
  });

  it('keeps farm design data out of another project of the same user', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db, 'en');
    const fieldA = await seedProject(userId, db, 'Design drip irrigation for field A.');
    const fieldB = await seedProject(userId, db, 'Design drip irrigation for field B.');
    const savedA = await saveFarmDesign(userId, fieldA.id, OLIVE_FIELD, {
      db,
      skipSafetyCheck: true,
    });
    const savedB = await saveFarmDesign(
      userId,
      fieldB.id,
      { ...OLIVE_FIELD, lengthM: 200, availableFlowM3h: 10 },
      { db, skipSafetyCheck: true },
    );
    expect(savedA.result.ok).toBe(true);
    expect(savedB.result.ok).toBe(true);

    const contextA = await loadAssistantContext(
      userId,
      fieldA.id,
      { question: 'What pipes do I need?' },
      { db },
    );
    expect(contextA.allowedNumbers).toContainEqual(
      expect.objectContaining({ value: 5000, unit: 'm²', source: 'calculated' }),
    );
    expect(contextA.allowedNumbers).not.toContainEqual(
      expect.objectContaining({ value: 10000, unit: 'm²', source: 'calculated' }),
    );

    const contextB = await loadAssistantContext(
      userId,
      fieldB.id,
      { question: 'What pipes do I need?' },
      { db },
    );
    expect(contextB.allowedNumbers).toContainEqual(
      expect.objectContaining({ value: 10000, unit: 'm²', source: 'calculated' }),
    );
    expect(contextB.allowedNumbers).not.toContainEqual(
      expect.objectContaining({ value: 5000, unit: 'm²', source: 'calculated' }),
    );
  });

  it('returns 404 when another user asks for a project with a farm design', async () => {
    const db = await createTestDb();
    const owner = await seedUser(db, 'en');
    const other = await seedUser(db, 'ar');
    const project = await seedProject(owner, db, 'Design drip irrigation for olives.');
    await saveFarmDesign(owner, project.id, OLIVE_FIELD, {
      db,
      skipSafetyCheck: true,
    });
    await expect(
      loadAssistantContext(
        other,
        project.id,
        { question: 'What pipes do I need?' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('omits the design and calculated numbers when there is no feasible saved design', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db, 'en');
    const emptyProject = await seedProject(userId, db, 'Plant a small garden.');
    const emptyContext = await loadAssistantContext(
      userId,
      emptyProject.id,
      { question: 'What tools do I need?' },
      { db },
    );
    expect(emptyContext.farmDesign).toBeNull();
    expect(emptyContext.text).not.toContain('Calculated farm design');
    expect(
      emptyContext.allowedNumbers.filter((item) => item.source === 'calculated'),
    ).toEqual([]);

    const farmProject = await seedProject(userId, db, 'Design drip irrigation for olives.');
    const infeasible = await saveFarmDesign(
      userId,
      farmProject.id,
      { ...OLIVE_FIELD, hoursAvailablePerDay: 0.5 },
      { db, skipSafetyCheck: true },
    );
    expect(infeasible.result.ok).toBe(false);
    const context = await loadAssistantContext(
      userId,
      farmProject.id,
      { question: 'What tools do I need?' },
      { db },
    );
    expect(context.farmDesign).toBeNull();
    expect(context.text).not.toContain('Calculated farm design');
    expect(
      context.allowedNumbers.filter((item) => item.source === 'calculated'),
    ).toEqual([]);
  });

  it('accepts design results, views and allowed-number lists and ignores malformed input', () => {
    const design = calculateDesign(OLIVE_FIELD);
    expect(design.ok).toBe(true);
    if (!design.ok) {
      return;
    }
    const fromResult = buildAssistantAllowedNumbers([], [], [], design);
    const fromView = buildAssistantAllowedNumbers([], [], [], {
      ok: true,
      result: design,
    });
    expect(fromView.length).toBe(fromResult.length);
    expect(
      fromResult.some(
        (item) =>
          item.source === 'calculated' &&
          item.unit === 'mm' &&
          item.value === design.pipes.main.outsideDiameterMm,
      ),
    ).toBe(true);

    const deduped = buildAssistantAllowedNumbers([], [], [], [
      { value: 20, unit: 'mm', source: 'calculated' },
      { value: 20, unit: 'mm', source: 'calculated' },
    ]);
    expect(deduped).toEqual([{ value: 20, unit: 'mm', source: 'calculated' }]);

    expect(buildAssistantAllowedNumbers([], [], [], null)).toEqual([]);
    expect(buildAssistantAllowedNumbers([], [], [], undefined)).toEqual([]);
    expect(buildAssistantAllowedNumbers([], [], [], { ok: false })).toEqual([]);
    expect(buildAssistantAllowedNumbers([], [], [], [])).toEqual([]);
    expect(buildAssistantAllowedNumbers([], [], [], 'not a design')).toEqual([]);
  });

  it('covers pipe classes, dimensions, filter rating and pump power in the calculated numbers', () => {
    const design = calculateDesign(OLIVE_FIELD);
    expect(design.ok).toBe(true);
    if (!design.ok) {
      return;
    }
    const pnMatch = /^PN\s*([0-9]+(?:\.[0-9]+)?)$/i.exec(
      design.pipes.main.pressureClass,
    );
    expect(pnMatch).not.toBeNull();
    if (!pnMatch) {
      return;
    }
    const pnValue = Number(pnMatch[1]);
    const allowed = buildAssistantAllowedNumbers([], [], [], design);
    const parts = [
      `Use ${design.pipes.main.outsideDiameterMm} mm PN${pnValue} pipe`,
    ];
    if (design.filter.micron !== null) {
      parts.push(`with a ${design.filter.micron} micron filter`);
    }
    if (design.pump.motorKw !== null) {
      parts.push(`and a ${design.pump.motorKw} kW pump`);
    }
    const text = `${parts.join(' ')}.`;
    expect(scanClaims(text, allowed)).toEqual([]);
  });
});
