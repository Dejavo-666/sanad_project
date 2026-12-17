import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  documentsForGuide,
  exportGuides,
  generateGuide,
  getActiveGuide,
  getGuideState,
  guideReadyListeners,
  guideReuseProviders,
  requestGuide,
  runGuideJob,
  saveGuideVersion,
  setGuideJobDepsForTests,
} from '@/modules/guides/service';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import { createProject } from '@/modules/projects/service';
import { assessRisk } from '@/modules/safety/service';
import { clearScripts, registerScript, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';

const TEST_SECRET = 'sanad-guides-senior-edge-secret-0123456789abcdef';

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

function registerContentWriteScript(content: GuideContent): void {
  registerScript('guide.write', (input) => {
    const part = partOf(input);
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

function contentWithSteps(count: number): GuideContent {
  const base = fixtureContent();
  const steps = Array.from({ length: count }, (_, index) => {
    const source = base.steps[index % base.steps.length]!;
    return {
      ...source,
      key: `step_${index + 1}`,
      title: `Step ${index + 1}: ${source.title}`,
      factIds: [],
    };
  });
  return { ...base, steps };
}

function planWithSteps(count: number): {
  steps: Array<{ title: string; goal: string; componentsTouched: string[] }>;
  topics: string[];
  tools: Array<{ name: string; purpose: string }>;
} {
  return {
    steps: Array.from({ length: count }, (_, index) => ({
      title: `Planned step ${index + 1}`,
      goal: `Complete planned part ${index + 1}`,
      componentsTouched: [],
    })),
    topics: [],
    tools: [],
  };
}

async function seedUser(db: Db, locale: 'en' | 'ar' = 'en'): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Senior Guide User',
    email: `senior-guide-${userId.slice(0, 8)}@example.com`,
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
  input: {
    goal: string;
    kind?: schema.ProjectKind;
    categorySlug?: string | null;
  },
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
  itemType = 'Kitchen tap',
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
      itemType,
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
          value: 'TAP-100',
          confidence: 95,
          basis: 'read_from_label',
          evidence: 'Label',
        },
      ],
      candidates: [{ name: itemType, confidence: 95, reasons: [], against: [] }],
      possibleFaults: [],
      needed: [],
      enoughToProceed: true,
      reasonIfNot: null,
      safetyNow: null,
      confirmedWithDoubt: false,
      selectedCandidate: itemType,
    },
    createdAt: now,
    updatedAt: now,
  });
  await db
    .update(schema.projects)
    .set({ confirmedIdentificationId: id, status: 'ready' })
    .where(eq(schema.projects.id, projectId));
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

async function seedConfirmedLowProject(
  db: Db,
  userId: string,
  goal = 'Replace the leaking kitchen tap cartridge',
): Promise<string> {
  const projectId = await seedProject(db, userId, { goal });
  await confirmProject(db, userId, projectId);
  await assessWithLowAi(db, projectId);
  return projectId;
}

describe('senior guide service edge cases', () => {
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

  it('returns the same job id when requestGuide is called twice on one project', async () => {
    const projectId = await seedConfirmedLowProject(db, userId);
    const first = await requestGuide(userId, projectId, { db });
    const second = await requestGuide(userId, projectId, { db });
    expect(second.jobId).toBe(first.jobId);
  });

  it('reports ai_unavailable and budget_reached before enqueueing a guide', async () => {
    const projectId = await seedConfirmedLowProject(db, userId);
    await expect(
      requestGuide(userId, projectId, {
        db,
        aiStatusOverride: {
          available: false,
          reason: 'no_key',
          testMode: false,
        },
      }),
    ).rejects.toMatchObject({ code: 'ai_unavailable', status: 503 });
    await expect(
      requestGuide(userId, projectId, {
        db,
        aiStatusOverride: {
          available: false,
          reason: 'budget_reached',
          testMode: false,
        },
      }),
    ).rejects.toMatchObject({ code: 'budget_reached', status: 429 });
  });

  it('requires enough description for a build project without identification', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'short',
      kind: 'build',
      categorySlug: null,
    });
    await assessWithLowAi(db, projectId);
    await expect(requestGuide(userId, projectId, { db })).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: expect.objectContaining({ code: 'description_required' }),
    });
  });

  it('accepts a professional_only gas project without high-risk safety boxes', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'Smell of gas from the gas pipe under the sink',
      categorySlug: 'appliances',
    });
    await confirmProject(db, userId, projectId, 'Gas pipe');
    await assessWithLowAi(db, projectId);
    const result = await requestGuide(userId, projectId, { db });
    expect(result.jobId).toBeTruthy();
  });

  it('refuses another user access to guide state, active guide and export', async () => {
    const projectId = await seedConfirmedLowProject(db, userId);
    const content = fixtureContent();
    const saved = await saveGuideVersion(projectId, content, 'first', { db });
    expect(saved.version).toBe(1);
    await expect(requestGuide(otherUserId, projectId, { db })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });
    await expect(
      getActiveGuide(otherUserId, projectId, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      getGuideState(otherUserId, projectId, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    const own = await exportGuides(userId, { db });
    expect(own.map((guide) => guide.id)).toEqual([saved.id]);
    expect(await exportGuides(otherUserId, { db })).toEqual([]);
  });

  it('answers not_found for a missing project id on save, request and active guide', async () => {
    const missing = crypto.randomUUID();
    const content = fixtureContent();
    await expect(
      saveGuideVersion(missing, content, 'first', { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(requestGuide(userId, missing, { db })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });
    await expect(
      getActiveGuide(userId, missing, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('returns only linked ready documents owned by the requesting user', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge',
    });
    const readyId = crypto.randomUUID();
    const processingId = crypto.randomUUID();
    const otherUsersReadyId = crypto.randomUUID();
    await db.insert(schema.documents).values([
      {
        id: readyId,
        ownerId: userId,
        title: 'Ready manual',
        publisher: 'Aqua',
        sourceType: 'manufacturer',
        status: 'ready',
        pages: 1,
        mime: 'application/pdf',
      },
      {
        id: processingId,
        ownerId: userId,
        title: 'Still processing',
        publisher: 'Aqua',
        sourceType: 'manufacturer',
        status: 'processing',
        pages: 1,
        mime: 'application/pdf',
      },
      {
        id: otherUsersReadyId,
        ownerId: otherUserId,
        title: 'Other user manual',
        publisher: 'Aqua',
        sourceType: 'manufacturer',
        status: 'ready',
        pages: 1,
        mime: 'application/pdf',
      },
    ]);
    await db.insert(schema.projectDocuments).values([
      {
        id: crypto.randomUUID(),
        projectId,
        documentId: readyId,
      },
      {
        id: crypto.randomUUID(),
        projectId,
        documentId: processingId,
      },
    ]);
    const docs = await documentsForGuide(projectId, { db, userId });
    expect(docs.map((doc) => doc.id)).toEqual([readyId]);
    expect(
      await documentsForGuide(projectId, { db, userId: otherUserId }),
    ).toEqual([]);
  });

  it('masks an invented decimal-comma 45,5 Nm value during generation', async () => {
    const projectId = await seedConfirmedLowProject(db, userId);
    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut firmly to 45,5 Nm before refitting the cover.';
    registerScript('guide.plan', () => readPlanFixture());
    registerContentWriteScript(content);
    registerScript('guide.repair', () => ({ fields: [] }));

    const result = await generateGuide(userId, projectId, { db });
    expect(result.status).toBe('ready');
    const active = await getActiveGuide(userId, projectId, { db });
    expect(active?.content.steps[1]!.instructions[0]).not.toContain('45,5 Nm');
    expect(active?.content.steps[1]!.instructions[0]).toContain('{{check}}');
    const checks = active?.checks as Record<string, unknown>;
    expect((checks.maskedFields as string[]).length).toBeGreaterThan(0);
    expect(checks.repairAttempts).toBe(1);
  });

  it('keeps a decimal-comma value that the user gave in the project goal', async () => {
    const projectId = await seedConfirmedLowProject(
      db,
      userId,
      'Replace the leaking tap; the label says 45,5 Nm',
    );
    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut to 45,5 Nm as written on your label.';
    registerScript('guide.plan', () => readPlanFixture());
    registerContentWriteScript(content);
    registerScript('guide.repair', () => ({ fields: [] }));

    await generateGuide(userId, projectId, { db });
    const active = await getActiveGuide(userId, projectId, { db });
    expect(active?.content.steps[1]!.instructions[0]).toContain('45,5 Nm');
    expect(active?.content.steps[1]!.instructions[0]).not.toContain('{{check}}');
    const checks = active?.checks as Record<string, unknown>;
    expect(checks.maskedFields).toEqual([]);
  });

  it('writes a 10-step plan in two step batches of at most eight', async () => {
    const projectId = await seedConfirmedLowProject(db, userId);
    const content = contentWithSteps(10);
    const counts = { plan: 0, a: 0, b: 0, c: 0, d: 0 };
    registerScript('guide.plan', () => {
      counts.plan += 1;
      return planWithSteps(10);
    });
    registerScript('guide.write', (input) => {
      const part = partOf(input);
      if (part === 'a') {
        counts.a += 1;
        return {
          overview: content.overview,
          preparation: content.preparation,
          emergency: content.emergency,
        };
      }
      if (part === 'b') {
        counts.b += 1;
        return { tools: content.tools, materials: content.materials };
      }
      if (part === 'c') {
        counts.c += 1;
        const match = /batch (\d+) of (\d+)/.exec(promptText(input));
        const batch = match ? Number(match[1]) - 1 : 0;
        return { steps: content.steps.slice(batch * 8, batch * 8 + 8) };
      }
      counts.d += 1;
      return {
        troubleshooting: content.troubleshooting,
        finalCheck: content.finalCheck,
      };
    });
    registerScript('guide.repair', () => ({ fields: [] }));

    const result = await generateGuide(userId, projectId, { db });
    expect(result.status).toBe('ready');
    const active = await getActiveGuide(userId, projectId, { db });
    expect(active?.content.steps).toHaveLength(10);
    expect(counts.plan).toBe(1);
    expect(counts.c).toBe(2);
  });

  it('resumes after a second step-batch failure without repeating earlier parts', async () => {
    const projectId = await seedConfirmedLowProject(db, userId);
    const content = contentWithSteps(10);
    const calls = { plan: 0, a: 0, b: 0, c1: 0, c2Attempts: 0 };
    let failSecondBatch = true;
    registerScript('guide.plan', () => {
      calls.plan += 1;
      return planWithSteps(10);
    });
    registerScript('guide.write', (input) => {
      const part = partOf(input);
      if (part === 'a') {
        calls.a += 1;
        return {
          overview: content.overview,
          preparation: content.preparation,
          emergency: content.emergency,
        };
      }
      if (part === 'b') {
        calls.b += 1;
        return { tools: content.tools, materials: content.materials };
      }
      if (part === 'c') {
        const match = /batch (\d+) of (\d+)/.exec(promptText(input));
        const batch = match ? Number(match[1]) : 1;
        if (batch === 1) {
          calls.c1 += 1;
          return { steps: content.steps.slice(0, 8) };
        }
        calls.c2Attempts += 1;
        if (failSecondBatch) {
          throw new Error('second batch failed');
        }
        return { steps: content.steps.slice(8, 10) };
      }
      return {
        troubleshooting: content.troubleshooting,
        finalCheck: content.finalCheck,
      };
    });
    registerScript('guide.repair', () => ({ fields: [] }));

    await expect(generateGuide(userId, projectId, { db })).rejects.toMatchObject({
      code: 'ai_failed',
    });
    const failed = await getGuideState(userId, projectId, { db });
    expect(failed.latest?.status).toBe('failed');
    const failedChecks = failed.latest?.checks as Record<string, unknown>;
    expect(failedChecks.failedStage).toBe('write');
    expect(failedChecks.failedPart).toBe('c:2');

    failSecondBatch = false;
    const second = await generateGuide(userId, projectId, { db });
    expect(second.status).toBe('ready');
    const active = await getActiveGuide(userId, projectId, { db });
    expect(active?.content.steps).toHaveLength(10);
    expect(calls.plan).toBe(1);
    expect(calls.a).toBe(1);
    expect(calls.b).toBe(1);
    expect(calls.c1).toBe(1);
    expect(calls.c2Attempts).toBe(3);
  });

  it('persists a failed guide with the plan stage after two plan failures', async () => {
    const projectId = await seedConfirmedLowProject(db, userId);
    let planAttempts = 0;
    registerScript('guide.plan', () => {
      planAttempts += 1;
      throw new Error('plan failed');
    });
    await expect(generateGuide(userId, projectId, { db })).rejects.toMatchObject({
      code: 'ai_failed',
    });
    expect(planAttempts).toBe(2);
    const state = await getGuideState(userId, projectId, { db });
    expect(state.latest?.status).toBe('failed');
    const checks = state.latest?.checks as Record<string, unknown>;
    expect(checks.failedStage).toBe('plan');
    expect(checks.failedPart).toBe('plan');
    expect(checks.errorCode).toBe('ai_failed');
  });

  it('persists a failed guide when the reuse check repair call fails twice', async () => {
    const projectId = await seedConfirmedLowProject(db, userId);
    const adapted = fixtureContent();
    adapted.steps[1]!.instructions[0] =
      'Tighten the retaining nut firmly to 45 Nm before refitting the cover.';
    guideReuseProviders.push({
      key: 'fake',
      find: async () => ({ fixId: 'fix-1', score: 0.9, label: 'same_type' }),
      adapt: async () => adapted,
    });
    registerScript('guide.repair', () => {
      throw new Error('repair failed');
    });
    await expect(generateGuide(userId, projectId, { db })).rejects.toThrow();
    const state = await getGuideState(userId, projectId, { db });
    expect(state.latest?.status).toBe('failed');
    const checks = state.latest?.checks as Record<string, unknown>;
    expect(checks.failedStage).toBe('check');
    expect(checks.failedPart).toBe('repair');
  });

  it('falls back to a normal guide when reuse checks still fail after repair', async () => {
    const projectId = await seedConfirmedLowProject(db, userId);
    const adapted = fixtureContent();
    adapted.steps[0]!.toolKeys = ['ghost-tool'];
    const normal = fixtureContent();
    let planCalls = 0;
    registerScript('guide.plan', () => {
      planCalls += 1;
      return readPlanFixture();
    });
    registerContentWriteScript(normal);
    registerScript('guide.repair', () => ({ fields: [] }));
    guideReuseProviders.push({
      key: 'fake',
      find: async () => ({ fixId: 'fix-broken-check', score: 0.8, label: 'same_model' }),
      adapt: async () => adapted,
    });
    const result = await generateGuide(userId, projectId, { db });
    expect(result.status).toBe('ready');
    const active = await getActiveGuide(userId, projectId, { db });
    const checks = active?.checks as Record<string, unknown>;
    expect(checks.reuseFailed).toBe(true);
    expect(checks.reusedFrom).toBeUndefined();
    expect(planCalls).toBe(1);
  });

  it('reports check and save progress on the reused-guide path', async () => {
    const projectId = await seedConfirmedLowProject(db, userId);
    const adapted = fixtureContent();
    guideReuseProviders.push({
      key: 'fake',
      find: async () => ({ fixId: 'fix-2', score: 1, label: 'same_model' }),
      adapt: async () => adapted,
    });
    const progress: Array<[number, string]> = [];
    const result = await runGuideJob(
      { projectId },
      {
        jobId: 'senior-progress-job',
        userId,
        setProgress: async (pct, stageKey) => {
          progress.push([pct, stageKey]);
        },
      },
      { db },
    );
    expect(result.status).toBe('ready');
    expect(progress).toContainEqual([84, 'check']);
    expect(progress).toContainEqual([93, 'save']);
    expect(progress).toContainEqual([100, 'save']);
  });

  it('continues calling later ready listeners when one throws', async () => {
    const projectId = await seedConfirmedLowProject(db, userId);
    const content = fixtureContent();
    registerScript('guide.plan', () => readPlanFixture());
    registerContentWriteScript(content);
    registerScript('guide.repair', () => ({ fields: [] }));
    const seen: string[] = [];
    guideReadyListeners.push(async () => {
      throw new Error('first listener failed');
    });
    guideReadyListeners.push(async (guideId) => {
      seen.push(guideId);
    });
    await generateGuide(userId, projectId, { db });
    const active = await getActiveGuide(userId, projectId, { db });
    expect(seen).toEqual([active?.id]);
  });

  it('does not call ready listeners when guide generation fails', async () => {
    const projectId = await seedConfirmedLowProject(db, userId);
    registerScript('guide.plan', () => {
      throw new Error('plan failed');
    });
    let listenerCalls = 0;
    guideReadyListeners.push(async () => {
      listenerCalls += 1;
    });
    await expect(generateGuide(userId, projectId, { db })).rejects.toMatchObject({
      code: 'ai_failed',
    });
    expect(listenerCalls).toBe(0);
  });

  it('does not crash when a repair response targets a non-text guide section', async () => {
    const projectId = await seedConfirmedLowProject(db, userId);
    const content = fixtureContent();
    content.steps[1]!.instructions[0] =
      'Tighten the retaining nut firmly to 45 Nm before refitting the cover.';
    registerScript('guide.plan', () => readPlanFixture());
    registerContentWriteScript(content);
    registerScript('guide.repair', () => ({
      fields: [{ path: 'overview', text: 'broken repair payload' }],
    }));
    const result = await generateGuide(userId, projectId, { db });
    expect(result.status).toBe('ready');
    const active = await getActiveGuide(userId, projectId, { db });
    expect(JSON.stringify(active?.content)).not.toContain('45 Nm');
    expect(active?.content.steps[1]!.instructions[0]).toContain('{{check}}');
  });
});
