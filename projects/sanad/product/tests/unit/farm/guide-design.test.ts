import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { and, eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { scanClaims } from '@/modules/claims/scan';
import {
  calculateDesign,
  designAllowedNumbers,
  designGuideText,
} from '@/modules/farm/design';
import type { FarmDesignInput } from '@/modules/farm/types';
import { generateGuide, setGuideJobDepsForTests } from '@/modules/guides/service';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import { createProject } from '@/modules/projects/service';
import { assessRisk } from '@/modules/safety/service';
import { clearScripts, registerScript, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';

// Review of task 19 (required change 2): the guide writer must see the saved
// farm design itself (pipes, filter, pump, zones and every material line),
// not only the list of numbers it may use.

const TEST_SECRET = 'sanad-farm-guide-design-test-secret-0123456789';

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
  method: 'auto',
  hoursAvailablePerDay: 10,
  etoAssumption: 'mild',
};

type PromptPart = { kind: string; text?: string };

function promptText(input: { parts?: readonly PromptPart[] }): string {
  return (input.parts ?? [])
    .map((part) => (part.kind === 'text' ? part.text ?? '' : ''))
    .join('\n');
}

function fixtureContent(): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', 'plumbing.en.json'),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

function readPlanFixture(): unknown {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'ai', 'guide.plan.json'),
    'utf8',
  );
  return JSON.parse(raw) as unknown;
}

function formatQuantity(value: number): string {
  return String(Math.round(value * 100) / 100);
}

async function seedFarmProject(db: Db): Promise<{ userId: string; projectId: string }> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Farm User',
    email: `farm-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale: 'en',
    units: 'metric',
    experience: 'beginner',
  });
  const project = await createProject(
    userId,
    { goal: 'Design drip irrigation for my olive field', kind: 'build', categorySlug: null },
    { db },
  );
  const identificationId = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.identifications).values({
    id: identificationId,
    projectId: project.id,
    version: 1,
    status: 'confirmed',
    confirmedByUserAt: now,
    result: {
      itemType: 'Drip irrigation system',
      attributes: [],
      candidates: [{ name: 'Drip irrigation system', confidence: 95, reasons: [], against: [] }],
      possibleFaults: [],
      needed: [],
      enoughToProceed: true,
      reasonIfNot: null,
      safetyNow: null,
      confirmedWithDoubt: false,
      selectedCandidate: 'Drip irrigation system',
    },
    createdAt: now,
    updatedAt: now,
  });
  await db
    .update(schema.projects)
    .set({ confirmedIdentificationId: identificationId, status: 'ready' })
    .where(and(eq(schema.projects.id, project.id), eq(schema.projects.userId, userId)));
  registerScript('safety.assess', () => ({
    level: 'low',
    hazards: [],
    missingInformation: [],
    ruleIds: [],
  }));
  await assessRisk(project.id, null, null, { db });
  return { userId, projectId: project.id };
}

function registerGuideScripts(prompts: { plan: string[]; write: string[] }): void {
  const content = fixtureContent();
  registerScript('guide.plan', (input) => {
    prompts.plan.push(promptText(input));
    return readPlanFixture();
  });
  registerScript('guide.write', (input) => {
    const text = promptText(input);
    prompts.write.push(text);
    if (text.includes('Part A: overview')) {
      return {
        overview: content.overview,
        preparation: content.preparation,
        emergency: content.emergency,
      };
    }
    if (text.includes('Part B: tools')) return { tools: content.tools, materials: content.materials };
    if (text.includes('Part C: steps')) return { steps: content.steps };
    return { troubleshooting: content.troubleshooting, finalCheck: content.finalCheck };
  });
  registerScript('guide.repair', () => ({ fields: [] }));
}

describe('farm design in the guide prompts', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
  let db: Db;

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
    setGuideJobDepsForTests(null);
    db = await createTestDb();
  });

  afterEach(() => {
    setGuideJobDepsForTests(null);
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    resetEnvForTests();
  });

  it('builds a design text with the pipes, filter, pump and every material line', () => {
    const design = calculateDesign(OLIVE_FIELD);
    expect(design.ok).toBe(true);
    if (!design.ok) return;
    const text = designGuideText(design);
    expect(text).toContain('Materials');
    expect(design.bom.items.length).toBeGreaterThan(0);
    for (const item of design.bom.items) {
      expect(text).toContain(`- ${item.key}: ${formatQuantity(item.quantity)} ${item.unit}`);
    }
    expect(text).toContain('Pump');
    expect(text).toContain('Filter');
    // Every number the guide is told to use passes the guide's own claim check,
    // pipe pressure classes included; another class is still caught.
    const allowed = designAllowedNumbers(design);
    expect(scanClaims(text, allowed)).toEqual([]);
    expect(scanClaims('Use PN16 pipe for the main.', allowed)).toHaveLength(1);
    expect(designGuideText({ ok: false })).toBe('');
    expect(designGuideText(null)).toBe('');
  });

  it('gives the plan and every write prompt the saved design, and no block without one', async () => {
    const design = calculateDesign(OLIVE_FIELD);
    expect(design.ok).toBe(true);
    if (!design.ok) return;

    const withDesign = await seedFarmProject(db);
    await db.insert(schema.farmDesigns).values({
      id: crypto.randomUUID(),
      projectId: withDesign.projectId,
      inputs: OLIVE_FIELD as Record<string, unknown>,
      result: design as unknown as Record<string, unknown>,
      version: 1,
    });
    const prompts = { plan: [] as string[], write: [] as string[] };
    registerGuideScripts(prompts);
    await generateGuide(withDesign.userId, withDesign.projectId, { db });

    expect(prompts.plan.length).toBeGreaterThan(0);
    expect(prompts.write.length).toBeGreaterThanOrEqual(4);
    for (const text of [...prompts.plan, ...prompts.write]) {
      expect(text).toContain('Calculated farm design');
      for (const item of design.bom.items) {
        expect(text).toContain(`- ${item.key}: ${formatQuantity(item.quantity)} ${item.unit}`);
      }
    }

    clearScripts();
    const withoutDesign = await seedFarmProject(db);
    const plain = { plan: [] as string[], write: [] as string[] };
    registerGuideScripts(plain);
    await generateGuide(withoutDesign.userId, withoutDesign.projectId, { db });
    expect(plain.plan.length).toBeGreaterThan(0);
    for (const text of [...plain.plan, ...plain.write]) {
      expect(text).not.toContain('Calculated farm design');
    }
  });
});
