import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { and, eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { assessRisk, getSafetyChecklist, setSafetyChecklistItem } from '@/modules/safety/service';
import {
  documentsForGuide,
  generateGuide,
  getActiveGuide,
  getGuideState,
  guideReadyListeners,
  guideReuseProviders,
  requestGuide,
  resolveTokens,
  saveGuideVersion,
  setGuideJobDepsForTests,
} from '@/modules/guides/service';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import { createProject } from '@/modules/projects/service';
import { clearScripts, registerScript, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests, runPendingJobsForTests } from '@/server/jobs';

const TEST_SECRET = 'sanad-guides-unit-test-secret-0123456789abcdef';

function fixtureContent(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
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

type PromptPart = { kind: string; text?: string };

function promptText(input: { parts?: readonly PromptPart[] }): string {
  return (input.parts ?? [])
    .map((part) => (part.kind === 'text' ? part.text ?? '' : ''))
    .join('\n');
}

function partOf(input: { parts?: readonly PromptPart[] }): 'a' | 'b' | 'c' | 'd' {
  const text = promptText(input);
  if (text.includes('Part A: overview')) return 'a';
  if (text.includes('Part B: tools')) return 'b';
  if (text.includes('Part C: steps')) return 'c';
  return 'd';
}

function registerContentWriteScript(
  content: GuideContent,
  counts?: Record<string, number>,
): void {
  registerScript('guide.write', (input) => {
    const part = partOf(input);
    if (counts) {
      counts[part] = (counts[part] ?? 0) + 1;
    }
    if (part === 'a') {
      return {
        overview: content.overview,
        preparation: content.preparation,
        emergency: content.emergency,
      };
    }
    if (part === 'b') {
      return { tools: content.tools, materials: content.materials };
    }
    if (part === 'c') {
      return { steps: content.steps };
    }
    return {
      troubleshooting: content.troubleshooting,
      finalCheck: content.finalCheck,
    };
  });
}

async function seedUser(db: Db, locale: 'en' | 'ar' = 'en'): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Guide User',
    email: `guide-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale,
    units: 'metric',
    experience: 'beginner',
  });
  return userId;
}

async function seedProject(
  db: Db,
  userId: string,
  input: { goal: string; kind?: schema.ProjectKind; categorySlug?: string | null },
): Promise<string> {
  const project = await createProject(
    userId,
    {
      goal: input.goal,
      kind: input.kind ?? 'repair',
      categorySlug: input.categorySlug ?? 'plumbing',
    },
    { db },
  );
  return project.id;
}

async function confirmProject(
  db: Db,
  userId: string,
  projectId: string,
  opts: { doubt?: boolean; model?: string; itemType?: string } = {},
): Promise<void> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.identifications).values({
    id,
    projectId,
    version: 1,
    status: 'confirmed',
    confirmedByUserAt: now,
    result: {
      itemType: opts.itemType ?? 'Kitchen tap',
      attributes: [
        {
          key: 'manufacturer',
          label: 'Manufacturer',
          value: 'Aqua',
          confidence: 95,
          basis: 'read_from_label',
          evidence: 'Label',
        },
        {
          key: 'model',
          label: 'Model',
          value: opts.model ?? 'TAP-100',
          confidence: 95,
          basis: 'read_from_label',
          evidence: 'Label',
        },
      ],
      candidates: [{ name: opts.itemType ?? 'Kitchen tap', confidence: 95, reasons: [], against: [] }],
      possibleFaults: [],
      needed: [],
      enoughToProceed: true,
      reasonIfNot: null,
      safetyNow: null,
      confirmedWithDoubt: opts.doubt === true,
      selectedCandidate: opts.itemType ?? 'Kitchen tap',
    },
    createdAt: now,
    updatedAt: now,
  });
  await db
    .update(schema.projects)
    .set({ confirmedIdentificationId: id, status: 'ready' })
    .where(and(eq(schema.projects.id, projectId), eq(schema.projects.userId, userId)));
}

async function assessWithLowAi(db: Db, projectId: string): Promise<void> {
  registerScript('safety.assess', () => ({
    level: 'low',
    hazards: [],
    missingInformation: [],
    ruleIds: [],
  }));
  await assessRisk(projectId, null, null, { db });
}

async function seedFactAndDocument(
  db: Db,
  userId: string,
  projectId: string,
  opts: {
    sourceType?: schema.DocumentSourceType;
    models?: string[];
    name?: string;
    value?: string;
    unit?: string;
    quote?: string;
    page?: number;
  } = {},
): Promise<{ documentId: string; factId: string }> {
  const documentId = crypto.randomUUID();
  const page = opts.page ?? 1;
  const quote = opts.quote ?? 'Tighten the valve body to 25 Nm after refitting the seal.';
  await db.insert(schema.documents).values({
    id: documentId,
    ownerId: userId,
    title: 'Tap service manual',
    publisher: 'Aqua',
    sourceType: opts.sourceType ?? 'manufacturer',
    status: 'ready',
    pages: page,
    models: opts.models ?? [],
    mime: 'application/pdf',
  });
  await db.insert(schema.documentPages).values({
    id: crypto.randomUUID(),
    documentId,
    page,
    text: quote,
  });
  await db.insert(schema.projectDocuments).values({
    id: crypto.randomUUID(),
    projectId,
    documentId,
  });
  const factId = crypto.randomUUID();
  await db.insert(schema.facts).values({
    id: factId,
    projectId,
    documentId,
    page,
    name: opts.name ?? 'Valve body torque',
    value: opts.value ?? '25',
    unit: opts.unit ?? 'Nm',
    quote,
    trust: opts.sourceType === 'manufacturer' ? 'manufacturer' : 'user_document',
    verified: true,
  });
  return { documentId, factId };
}

describe('guide engine', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;
  let userId: string;
  let otherUserId: string;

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
    guideReuseProviders.length = 0;
    guideReadyListeners.length = 0;
    setGuideJobDepsForTests(null);
    db = await createTestDb();
    userId = await seedUser(db);
    otherUserId = await seedUser(db, 'ar');
  });

  afterEach(() => {
    guideReuseProviders.length = 0;
    guideReadyListeners.length = 0;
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

  it('refuses before confirmation, before a risk check, and before high-risk safety boxes', async () => {
    const unconfirmed = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge',
    });
    await expect(requestGuide(userId, unconfirmed, { db })).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: expect.objectContaining({ code: 'identification_required' }),
    });

    const high = await seedProject(db, userId, {
      goal: 'Replace the front brake pads on my car',
      categorySlug: 'automotive',
    });
    await confirmProject(db, userId, high, { itemType: 'Car' });
    await expect(requestGuide(userId, high, { db })).rejects.toMatchObject({
      code: 'conflict',
      details: expect.objectContaining({ code: 'risk_assessment_required' }),
    });
    await assessWithLowAi(db, high);
    await expect(requestGuide(userId, high, { db })).rejects.toMatchObject({
      code: 'conflict',
      details: expect.objectContaining({ code: 'safety_confirmation_required' }),
    });
    const checklist = await getSafetyChecklist(high, db);
    expect(checklist.length).toBeGreaterThan(0);
    for (const item of checklist) {
      await setSafetyChecklistItem(high, item.itemKey, true, db);
    }
    const { jobId } = await requestGuide(userId, high, { db });
    expect(jobId).toBeTruthy();
  });

  it('allows build, grow and create projects with a clear description without an identification', async () => {
    for (const kind of ['build', 'grow', 'create'] as const) {
      const projectId = await seedProject(db, userId, {
        goal:
          kind === 'build'
            ? 'Build a small wooden garden bench'
            : kind === 'grow'
              ? 'Grow tomatoes in a raised garden bed'
              : 'Create a fabric storage basket',
        kind,
        categorySlug: null,
      });
      await assessWithLowAi(db, projectId);
      const { jobId } = await requestGuide(userId, projectId, { db });
      expect(jobId).toBeTruthy();
      clearScripts();
    }
  });

  it('generates a complete guide with verified facts, code-built sources and active pointer', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge',
    });
    await confirmProject(db, userId, projectId);
    await assessWithLowAi(db, projectId);
    const { documentId, factId } = await seedFactAndDocument(db, userId, projectId);

    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      `Turn the retaining nut anticlockwise; use {{fact:${factId}}} as the verified tightening value in the manual.`;
    content.steps[1]!.factIds = [factId];

    const counts: Record<string, number> = {};
    registerScript('guide.plan', () => readPlanFixture());
    registerContentWriteScript(content, counts);
    registerScript('guide.repair', () => ({ fields: [] }));

    const before = await documentsForGuide(projectId, { db, userId });
    expect(before.map((doc) => doc.id)).toEqual([documentId]);

    const { jobId } = await requestGuide(userId, projectId, { db });
    expect(jobId).toBeTruthy();
    const processed = await runPendingJobsForTests({ db });
    expect(processed).toBe(1);

    const active = await getActiveGuide(userId, projectId, { db });
    expect(active?.status).toBe('ready');
    expect(active?.trust).toBe('general_ai');
    expect(active?.content.steps.length).toBeGreaterThanOrEqual(4);
    const checks = active?.checks as Record<string, unknown>;
    expect(checks.ok).toBe(true);
    expect(Array.isArray(checks.maskedFields) ? checks.maskedFields : []).toEqual([]);
    expect(checks.documentsUsed).toContain(documentId);
    expect(active?.content.sources).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          documentId,
          trust: 'manufacturer',
        }),
      ]),
    );
    expect(counts.a).toBe(1);
    expect(counts.b).toBe(1);
    expect(counts.c).toBe(1);
    expect(counts.d).toBe(1);

    const state = await getGuideState(userId, projectId, { db });
    expect(state.guide?.id).toBe(active?.id);
    expect(state.latest?.id).toBe(active?.id);
  });

  it('repairs or masks an invented 45 Nm value', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge',
    });
    await confirmProject(db, userId, projectId);
    await assessWithLowAi(db, projectId);

    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut firmly to 45 Nm before refitting the cover.';
    registerScript('guide.plan', () => readPlanFixture());
    registerContentWriteScript(content);
    registerScript('guide.repair', () => ({ fields: [] }));

    const guide = await generateGuide(userId, projectId, { db });
    const active = await getActiveGuide(userId, projectId, { db });
    expect(guide.status).toBe('ready');
    expect(active?.content.steps[1]!.instructions[0]).not.toContain('45 Nm');
    expect(active?.content.steps[1]!.instructions[0]).toContain('{{check}}');
    const checks = active?.checks as Record<string, unknown>;
    expect((checks.maskedFields as string[]).length).toBeGreaterThan(0);
    expect(checks.repairAttempts).toBe(1);
  });

  it('sends a claim back once for repair and keeps the repaired text', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge',
    });
    await confirmProject(db, userId, projectId);
    await assessWithLowAi(db, projectId);

    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut firmly to 45 Nm before refitting the cover.';
    registerScript('guide.plan', () => readPlanFixture());
    registerContentWriteScript(content);
    let repairPrompt = '';
    registerScript('guide.repair', (input) => {
      repairPrompt = promptText(input);
      return {
        fields: [
          {
            path: 'steps[1].instructions[0]',
            text: 'Turn the retaining nut clockwise by hand until it feels snug, then check for leaks.',
          },
        ],
      };
    });

    await generateGuide(userId, projectId, { db });
    const active = await getActiveGuide(userId, projectId, { db });
    expect(repairPrompt).toContain('steps[1].instructions[0]');
    expect(repairPrompt).not.toContain('Part A: overview');
    expect(active?.content.steps[1]!.instructions[0]).toContain('feels snug');
    expect(active?.content.steps[1]!.instructions[0]).not.toContain('45 Nm');
    const checks = active?.checks as Record<string, unknown>;
    expect((checks.maskedFields as string[]).length).toBe(0);
    expect((checks.repairedFields as string[])).toContain('steps[1].instructions[0]');
  });

  it('applies repair patches only to the fields that were sent for repair', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge',
    });
    await confirmProject(db, userId, projectId);
    await assessWithLowAi(db, projectId);

    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut firmly to 45 Nm before refitting the cover.';
    const originalGoal = content.overview.goal;
    registerScript('guide.plan', () => readPlanFixture());
    registerContentWriteScript(content);
    registerScript('guide.repair', () => ({
      fields: [
        {
          // The same flagged field, written in the dotted form.
          path: 'steps.1.instructions.0',
          text: 'Turn the retaining nut clockwise by hand until it feels snug, then check for leaks.',
        },
        { path: 'overview.goal', text: 'Unscrew the gas pipe and remove the meter.' },
        { path: 'overview.injectedField', text: 'injected' },
      ],
    }));

    await generateGuide(userId, projectId, { db });
    const active = await getActiveGuide(userId, projectId, { db });
    expect(active?.content.steps[1]!.instructions[0]).toContain('feels snug');
    expect(active?.content.overview.goal).toBe(originalGoal);
    expect(Reflect.get(active?.content.overview ?? {}, 'injectedField')).toBeUndefined();
    const checks = active?.checks as Record<string, unknown>;
    expect(checks.repairedFields).toEqual(['steps.1.instructions.0']);
  });

  it('catches a false fact id and removes it from the saved content', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge',
    });
    await confirmProject(db, userId, projectId);
    await assessWithLowAi(db, projectId);

    const content = fixtureContent();
    content.steps[1]!.factIds = ['not-a-real-fact'];
    content.steps[1]!.instructions[0] =
      'Use {{fact:not-a-real-fact}} and turn the retaining nut anticlockwise with the spanner.';
    registerScript('guide.plan', () => readPlanFixture());
    registerContentWriteScript(content);
    registerScript('guide.repair', () => ({ fields: [] }));

    await generateGuide(userId, projectId, { db });
    const active = await getActiveGuide(userId, projectId, { db });
    const checks = active?.checks as Record<string, unknown>;
    const referenceErrors = checks.referenceErrors as Array<{ code: string; ref?: string }>;
    expect(referenceErrors.some((issue) => issue.code === 'unknown_fact_id')).toBe(true);
    expect(referenceErrors.some((issue) => issue.code === 'invalid_fact_token')).toBe(true);
    expect(JSON.stringify(active?.content)).not.toContain('not-a-real-fact');
    expect(active?.content.steps[1]!.factIds).toEqual([]);
  });

  it('gives a gas job no hands-on steps even when the AI writes them', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'Smell of gas from the gas pipe under the sink',
      categorySlug: 'appliances',
    });
    await confirmProject(db, userId, projectId, { itemType: 'Gas pipe' });
    await assessWithLowAi(db, projectId);

    const content = fixtureContent();
    content.steps = content.steps.map((step, index) => ({
      ...step,
      key: `handson-${index + 1}`,
      title: `Remove the gas pipe part ${index + 1}`,
      goal: 'Disconnect and adjust the gas pipe.',
      kind: 'disassemble',
      toolKeys: [],
      materialKeys: [],
      instructions: ['Remove the gas pipe and connect the new fitting, then adjust it by hand.'],
    }));
    registerScript('guide.plan', () => readPlanFixture());
    registerContentWriteScript(content);
    registerScript('guide.repair', () => ({ fields: [] }));

    await generateGuide(userId, projectId, { db });
    const active = await getActiveGuide(userId, projectId, { db });
    expect(active?.riskLevel).toBe('professional_only');
    expect(active?.content.steps.length).toBeGreaterThanOrEqual(4);
    for (const step of active?.content.steps ?? []) {
      expect(['understand', 'make_safe', 'prepare', 'ask']).toContain(step.kind);
    }
    const checks = active?.checks as Record<string, unknown>;
    const safety = checks.safety as { removedHandsOnSteps?: string[] };
    expect(safety.removedHandsOnSteps?.length ?? 0).toBeGreaterThan(0);
  });

  it('inserts an isolation step before the first hands-on step for a caution risk', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge',
    });
    await confirmProject(db, userId, projectId);
    await assessWithLowAi(db, projectId);

    const content = fixtureContent();
    content.steps[0] = {
      ...content.steps[0]!,
      key: 'drain_tap',
      title: 'Drain the tap area',
      goal: 'Let remaining water fall into a bucket before opening the tap body.',
      kind: 'work',
      instructions: [
        'Place a bucket under the tap spout and open the tap so remaining water falls into it.',
      ],
    };
    registerScript('guide.plan', () => readPlanFixture());
    registerContentWriteScript(content);
    registerScript('guide.repair', () => ({ fields: [] }));

    await generateGuide(userId, projectId, { db });
    const active = await getActiveGuide(userId, projectId, { db });
    const first = active?.content.steps[0];
    expect(first?.kind).toBe('make_safe');
    expect(first?.instructions.join(' ').toLowerCase()).toContain('isolation valve');
    const checks = active?.checks as Record<string, unknown>;
    const safety = checks.safety as { insertedIsolationStep?: boolean };
    expect(safety.insertedIsolationStep).toBe(true);
  });

  it('resumes after a stage c failure without repeating stages a and b', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge',
    });
    await confirmProject(db, userId, projectId);
    await assessWithLowAi(db, projectId);

    const content = fixtureContent();
    const counts: Record<string, number> = {};
    let failPartC = true;
    registerScript('guide.plan', () => {
      counts.plan = (counts.plan ?? 0) + 1;
      return readPlanFixture();
    });
    registerScript('guide.write', (input) => {
      const part = partOf(input);
      if (part === 'c' && failPartC) {
        counts.cFailures = (counts.cFailures ?? 0) + 1;
        throw new Error('stage c failed');
      }
      counts[part] = (counts[part] ?? 0) + 1;
      if (part === 'a') {
        return {
          overview: content.overview,
          preparation: content.preparation,
          emergency: content.emergency,
        };
      }
      if (part === 'b') {
        return { tools: content.tools, materials: content.materials };
      }
      if (part === 'c') {
        return { steps: content.steps };
      }
      return {
        troubleshooting: content.troubleshooting,
        finalCheck: content.finalCheck,
      };
    });
    registerScript('guide.repair', () => ({ fields: [] }));

    const firstJob = await requestGuide(userId, projectId, { db });
    expect(firstJob.jobId).toBeTruthy();
    await runPendingJobsForTests({ db });
    const failedState = await getGuideState(userId, projectId, { db });
    expect(failedState.latest?.status).toBe('failed');
    const failedChecks = failedState.latest?.checks as Record<string, unknown>;
    expect(failedChecks.failedStage).toBe('write');
    expect(String(failedChecks.failedPart)).toContain('c');
    expect(counts.a).toBe(1);
    expect(counts.b).toBe(1);
    expect(counts.plan).toBe(1);

    failPartC = false;
    const secondJob = await requestGuide(userId, projectId, { db });
    expect(secondJob.jobId).not.toBe(firstJob.jobId);
    await runPendingJobsForTests({ db });
    const active = await getActiveGuide(userId, projectId, { db });
    expect(active?.status).toBe('ready');
    expect(counts.a).toBe(1);
    expect(counts.b).toBe(1);
    expect(counts.plan).toBe(1);
    expect(counts.c).toBe(1);
    expect(counts.d).toBe(1);
  });

  it('refuses another user for request, active guide and state', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge',
    });
    await expect(requestGuide(otherUserId, projectId, { db })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });
    await expect(getActiveGuide(otherUserId, projectId, { db })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });
    await expect(getGuideState(otherUserId, projectId, { db })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });
  });

  it('reuses a saved fix through the same checks and saves reusedFrom', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge',
    });
    await confirmProject(db, userId, projectId);
    await assessWithLowAi(db, projectId);

    const adapted = fixtureContent();
    adapted.steps[1]!.instructions[0] =
      'Tighten the retaining nut firmly to 45 Nm before refitting the cover.';
    const calls = { plan: 0, write: 0 };
    registerScript('guide.plan', () => {
      calls.plan += 1;
      return readPlanFixture();
    });
    registerScript('guide.write', (input) => {
      calls.write += 1;
      const part = partOf(input);
      const content = fixtureContent();
      if (part === 'a') {
        return {
          overview: content.overview,
          preparation: content.preparation,
          emergency: content.emergency,
        };
      }
      if (part === 'b') {
        return { tools: content.tools, materials: content.materials };
      }
      if (part === 'c') return { steps: content.steps };
      return { troubleshooting: content.troubleshooting, finalCheck: content.finalCheck };
    });
    registerScript('guide.repair', () => ({ fields: [] }));
    guideReuseProviders.push({
      key: 'fake',
      find: async () => ({ fixId: 'fix-1', score: 0.9, label: 'same_type' }),
      adapt: async () => adapted,
    });

    await generateGuide(userId, projectId, { db });
    const active = await getActiveGuide(userId, projectId, { db });
    expect(calls.plan).toBe(0);
    expect(calls.write).toBe(0);
    expect(JSON.stringify(active?.content)).not.toContain('45 Nm');
    expect(active?.content.steps[1]!.instructions[0]).toContain('{{check}}');
    const checks = active?.checks as Record<string, unknown>;
    expect(checks.reusedFrom).toEqual({ fixId: 'fix-1', label: 'same_type' });
    expect((checks.maskedFields as string[]).length).toBeGreaterThan(0);
  });

  it('falls back to a new guide when adapt throws or reuse checks fail', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge',
    });
    await confirmProject(db, userId, projectId);
    await assessWithLowAi(db, projectId);

    const content = fixtureContent();
    registerScript('guide.plan', () => readPlanFixture());
    registerContentWriteScript(content);
    registerScript('guide.repair', () => ({ fields: [] }));
    guideReuseProviders.push({
      key: 'broken',
      find: async () => ({ fixId: 'fix-broken', score: 0.8, label: 'same_model' }),
      adapt: async () => {
        throw new Error('adapt failed');
      },
    });

    await generateGuide(userId, projectId, { db });
    const active = await getActiveGuide(userId, projectId, { db });
    expect(active?.status).toBe('ready');
    const checks = active?.checks as Record<string, unknown>;
    expect(checks.reuseFailed).toBe(true);
    expect(checks.reusedFrom).toBeUndefined();
    expect(active?.content.steps[0]?.key).toBe('isolate_water');
  });

  it('skips reuse providers for a fresh guide and ignores throwing ready listeners', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge',
    });
    await confirmProject(db, userId, projectId);
    await assessWithLowAi(db, projectId);

    const content = fixtureContent();
    registerScript('guide.plan', () => readPlanFixture());
    registerContentWriteScript(content);
    registerScript('guide.repair', () => ({ fields: [] }));
    let findCalls = 0;
    guideReuseProviders.push({
      key: 'counter',
      find: async () => {
        findCalls += 1;
        return null;
      },
      adapt: async () => content,
    });
    let listenerCalls = 0;
    guideReadyListeners.push(async () => {
      listenerCalls += 1;
      throw new Error('listener failed');
    });

    const result = await generateGuide(userId, projectId, { db, fresh: true });
    expect(result.status).toBe('ready');
    expect(findCalls).toBe(0);
    expect(listenerCalls).toBe(1);
    const active = await getActiveGuide(userId, projectId, { db });
    expect(active?.status).toBe('ready');
  });

  it('gives a doubted product a general guide without model-specific facts and explains why first', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge',
    });
    await confirmProject(db, userId, projectId, { doubt: true, model: 'TAP-100' });
    await assessWithLowAi(db, projectId);
    const general = await seedFactAndDocument(db, userId, projectId, {
      models: [],
      name: 'General valve torque',
      value: '25',
      unit: 'Nm',
    });
    const specific = await seedFactAndDocument(db, userId, projectId, {
      models: ['TAP-100'],
      name: 'Model-specific valve torque',
      value: '30',
      unit: 'Nm',
    });

    let planPrompt = '';
    let writePrompt = '';
    registerScript('guide.plan', (input) => {
      planPrompt = promptText(input);
      return readPlanFixture();
    });
    const content = fixtureContent();
    registerScript('guide.write', (input) => {
      writePrompt = promptText(input);
      const part = partOf(input);
      if (part === 'a') {
        return {
          overview: content.overview,
          preparation: content.preparation,
          emergency: content.emergency,
        };
      }
      if (part === 'b') return { tools: content.tools, materials: content.materials };
      if (part === 'c') return { steps: content.steps };
      return { troubleshooting: content.troubleshooting, finalCheck: content.finalCheck };
    });
    registerScript('guide.repair', () => ({ fields: [] }));

    await generateGuide(userId, projectId, { db });
    const active = await getActiveGuide(userId, projectId, { db });
    expect(active?.content.overview.limitations[0]?.toLowerCase()).toContain('doubt');
    expect(planPrompt).not.toContain(specific.factId);
    expect(writePrompt).not.toContain(specific.factId);
    expect(writePrompt).toContain(general.factId);
    const sourceIds = active?.content.sources.map((source) => source.documentId) ?? [];
    expect(sourceIds).toContain(general.documentId);
    expect(sourceIds).not.toContain(specific.documentId);
  });

  it('resolves fact and check tokens into parts and saves a new version directly', async () => {
    const parts = resolveTokens(
      'Tighten to {{fact:f1}} then {{check}} and {{fact:missing}}.',
      [
        {
          id: 'f1',
          name: 'Torque',
          value: '25',
          unit: 'Nm',
          trust: 'manufacturer',
          verified: true,
        },
      ],
    );
    expect(parts.map((part) => part.type)).toEqual([
      'text',
      'fact',
      'text',
      'check',
      'text',
      'check',
      'text',
    ]);
    const factPart = parts[1];
    expect(factPart?.type).toBe('fact');
    if (factPart?.type === 'fact') {
      expect(factPart.text).toBe('25 Nm');
      expect(factPart.factId).toBe('f1');
      expect(factPart.trust).toBe('manufacturer');
    }
    const checkPart = parts[3];
    expect(checkPart?.type).toBe('check');
    if (checkPart?.type === 'check') {
      expect(checkPart.reason).toBe('check_marker');
    }
    const unknownPart = parts[5];
    if (unknownPart?.type === 'check') {
      expect(unknownPart.reason).toBe('unknown_fact');
    }

    const projectId = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge',
    });
    await assessWithLowAi(db, projectId);
    const content = fixtureContent();
    const first = await saveGuideVersion(projectId, content, 'first', { db });
    const second = await saveGuideVersion(projectId, content, 'second', { db });
    expect(first.version).toBe(1);
    expect(second.version).toBe(2);
    expect(second.trust).toBe('general_ai');
    const active = await getActiveGuide(userId, projectId, { db });
    expect(active?.id).toBe(second.id);
  });
});
