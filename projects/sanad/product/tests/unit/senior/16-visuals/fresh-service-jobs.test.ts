import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { and, eq, inArray } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { saveGuideVersion } from '@/modules/guides/service';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import { createProject } from '@/modules/projects/service';
import {
  enqueueToolPictureJob,
  registerVisualGuideReadyListener,
  requestAllStepVisuals,
  requestVisualsPlan,
  runVisualsIllustrateJob,
  runVisualsPlanJob,
  setVisualsJobDepsForTests,
} from '@/modules/visuals/service';
import { buildToolPictureNameKey } from '@/modules/visuals/types';
import { generateTestPngBuffer } from '@/server/ai/scripted';
import type { Ai, AiPart } from '@/server/ai';
import { UNTRUSTED_CONTENT_RULE } from '@/server/ai/prompts';
import { runPendingJobsForTests } from '@/server/jobs';
import type { Storage } from '@/server/storage';

function fixtureContent(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

class MemoryStorage implements Storage {
  readonly files = new Map<string, Buffer>();

  async put(key: string, data: Buffer, _mime: string): Promise<void> {
    void _mime;
    this.files.set(key, Buffer.from(data));
  }

  async get(key: string): Promise<Buffer> {
    const value = this.files.get(key);
    if (!value) {
      throw new Error('missing file');
    }
    return Buffer.from(value);
  }

  async delete(key: string): Promise<void> {
    this.files.delete(key);
  }

  async exists(key: string): Promise<boolean> {
    return this.files.has(key);
  }
}

function makeFakeAi(
  overrides: {
    generate?: Ai['generate'];
    image?: Ai['image'];
  } = {},
): Ai {
  const defaultGenerate: Ai['generate'] = async (_ctx, options) =>
    options.schema.parse({
      ok: true,
      matches: true,
      safe: true,
      hasText: false,
      reason: 'ok',
    }) as never;
  const defaultImage: Ai['image'] = async () => ({
    data: generateTestPngBuffer(),
    mime: 'image/png',
  });
  return {
    generate: overrides.generate ?? defaultGenerate,
    search: async () => ({
      text: '',
      citations: [],
      suggestionsHtml: [],
      queries: [],
    }),
    embed: async (_ctx, texts) =>
      texts.map(() => new Array<number>(768).fill(0)),
    image: overrides.image ?? defaultImage,
    transcribe: async () => ({ text: '', language: 'en' }),
    speak: async () => ({ data: Buffer.from(''), mime: 'audio/wav' }),
  };
}

async function seedUser(db: Db): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Fresh Visuals User',
    email: `fresh-visuals-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale: 'en',
    units: 'metric',
    experience: 'beginner',
  });
  return userId;
}

async function seedProject(db: Db, userId: string): Promise<string> {
  const project = await createProject(
    userId,
    {
      goal: 'Replace the leaking kitchen tap cartridge under the sink',
      kind: 'repair',
      categorySlug: 'plumbing',
    },
    { db },
  );
  return project.id;
}

async function seedGuide(
  db: Db,
  projectId: string,
  riskLevel: 'low' | 'professional_only' = 'low',
): Promise<{ id: string; content: GuideContent }> {
  const content = fixtureContent();
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.guides).values({
    id,
    projectId,
    version: 1,
    locale: 'en',
    content: content as unknown as Record<string, unknown>,
    riskLevel,
    status: 'ready',
    trust: 'general_ai',
    checks: {},
    createdAt: now,
    updatedAt: now,
  });
  return { id, content };
}

async function seedProjectPhoto(
  db: Db,
  storage: MemoryStorage,
  userId: string,
  projectId: string,
): Promise<string> {
  const uploadId = crypto.randomUUID();
  const storageKey = `${userId}/${uploadId}/file.png`;
  await storage.put(storageKey, Buffer.from('fake-png-bytes'), 'image/png');
  await db.insert(schema.uploads).values({
    id: uploadId,
    userId,
    kind: 'image',
    mime: 'image/png',
    size: 14,
    storageKey,
    originalName: `${uploadId}.png`,
    width: 320,
    height: 240,
    sha256: uploadId,
  });
  await db.insert(schema.projectUploads).values({
    id: crypto.randomUUID(),
    projectId,
    uploadId,
  });
  return uploadId;
}

async function seedPdfDocument(
  db: Db,
  userId: string,
  projectId: string,
  pages: string[],
  title = 'Pump manual',
): Promise<string> {
  const documentId = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.documents).values({
    id: documentId,
    ownerId: userId,
    title,
    sourceType: 'user',
    mime: 'application/pdf',
    pages: pages.length,
    status: 'ready',
    createdAt: now,
    updatedAt: now,
  });
  for (let index = 0; index < pages.length; index += 1) {
    await db.insert(schema.documentPages).values({
      id: crypto.randomUUID(),
      documentId,
      page: index + 1,
      text: pages[index] ?? '',
      createdAt: now,
    });
  }
  await db.insert(schema.projectDocuments).values({
    id: crypto.randomUUID(),
    projectId,
    documentId,
    createdAt: now,
  });
  return documentId;
}

function jobHandle(userId: string) {
  return {
    jobId: crypto.randomUUID(),
    userId,
    setProgress: async () => undefined,
  };
}

async function rejectionOf(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
    return null;
  } catch (error) {
    return error;
  }
}

describe('senior visuals fresh service and job paths', () => {
  let db: Db;
  let storage: MemoryStorage;
  let userId: string;
  let otherUserId: string;
  let projectId: string;
  let guideId: string;
  let content: GuideContent;

  beforeEach(async () => {
    resetEnvForTests();
    setVisualsJobDepsForTests(null);
    const store = globalThis as Record<string, unknown>;
    delete store.__sanadVisualGuideReadyListener__;
    registerVisualGuideReadyListener();
    db = await createTestDb();
    storage = new MemoryStorage();
    userId = await seedUser(db);
    otherUserId = await seedUser(db);
    projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    guideId = guide.id;
    content = guide.content;
  });

  afterEach(() => {
    setVisualsJobDepsForTests(null);
    const store = globalThis as Record<string, unknown>;
    delete store.__sanadVisualGuideReadyListener__;
    resetEnvForTests();
  });

  it('queues an initial visual plan automatically when a guide becomes ready', async () => {
    setVisualsJobDepsForTests({
      db,
      aiStatusOverride: { available: true, testMode: false },
    });
    const saved = await saveGuideVersion(projectId, content, 'test', { db });
    const rows = await db
      .select()
      .from(schema.jobs)
      .where(
        and(
          eq(schema.jobs.projectId, projectId),
          eq(schema.jobs.type, 'visuals.plan'),
        ),
      );
    expect(rows).toHaveLength(1);
    expect(rows[0]?.payload).toMatchObject({
      projectId,
      guideId: saved.id,
      mode: 'initial',
    });
  });

  it('does not queue a visual plan when AI is unavailable as a guide becomes ready', async () => {
    setVisualsJobDepsForTests({
      db,
      aiStatusOverride: {
        available: false,
        reason: 'no_key',
        testMode: false,
      },
    });
    await saveGuideVersion(projectId, content, 'test', { db });
    const rows = await db
      .select()
      .from(schema.jobs)
      .where(
        and(
          eq(schema.jobs.projectId, projectId),
          eq(schema.jobs.type, 'visuals.plan'),
        ),
      );
    expect(rows).toEqual([]);
  });

  it('creates a separate make-all plan job while the initial plan job is still active', async () => {
    const options = {
      db,
      aiStatusOverride: { available: true, testMode: false },
    };
    const initial = await requestVisualsPlan(
      userId,
      projectId,
      { guideId, mode: 'initial' },
      options,
    );
    const all = await requestAllStepVisuals(
      userId,
      projectId,
      guideId,
      options,
    );
    expect(all.jobId).not.toBe(initial.jobId);
    const rows = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.projectId, projectId));
    const payloads = rows
      .filter((row) => row.type === 'visuals.plan')
      .map((row) => row.payload as Record<string, unknown>);
    expect(payloads.some((payload) => payload.mode === 'all')).toBe(true);
  });

  it('creates a separate step plan job while another plan job is active', async () => {
    const options = {
      db,
      aiStatusOverride: { available: true, testMode: false },
    };
    const initial = await requestVisualsPlan(
      userId,
      projectId,
      { guideId, mode: 'initial' },
      options,
    );
    const stepKey = content.steps[3]!.key;
    const stepRequest = await requestVisualsPlan(
      userId,
      projectId,
      { guideId, mode: 'step', stepKey },
      options,
    );
    expect(stepRequest.jobId).not.toBe(initial.jobId);
    const rows = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.projectId, projectId));
    const payloads = rows
      .filter((row) => row.type === 'visuals.plan')
      .map((row) => row.payload as Record<string, unknown>);
    expect(
      payloads.some(
        (payload) => payload.mode === 'step' && payload.stepKey === stepKey,
      ),
    ).toBe(true);
  });

  it('refuses a step illustration job that would exceed eight illustrations for a guide', async () => {
    for (let index = 0; index < 8; index += 1) {
      await db.insert(schema.visuals).values({
        id: crypto.randomUUID(),
        projectId,
        guideId,
        stepKey: `old_step_${index}`,
        kind: 'illustration',
        uploadId: null,
        spec: { brief: `Old illustration ${index}`, alt: 'Old' },
        status: 'ready',
      });
    }
    let imageCalls = 0;
    const fakeAi = makeFakeAi({
      image: async () => {
        imageCalls += 1;
        return { data: generateTestPngBuffer(), mime: 'image/png' };
      },
    });
    const error = await rejectionOf(
      runVisualsIllustrateJob(
        {
          projectId,
          guideId,
          stepKey: content.steps[0]!.key,
        },
        jobHandle(userId),
        { db, ai: fakeAi, storage },
      ),
    );
    expect(error).toMatchObject({ code: 'bad_request', status: 400 });
    const rows = await db
      .select()
      .from(schema.visuals)
      .where(
        and(
          eq(schema.visuals.projectId, projectId),
          eq(schema.visuals.kind, 'illustration'),
        ),
      );
    expect(rows).toHaveLength(8);
    expect(imageCalls).toBe(0);
  });

  it('refuses an illustration job aimed at a non-illustration visual and leaves it unchanged', async () => {
    const diagramId = crypto.randomUUID();
    const diagramSpec = {
      type: 'sequence',
      boxes: [
        { id: 'a', label: 'Check' },
        { id: 'b', label: 'Fit' },
        { id: 'c', label: 'Test' },
      ],
    };
    await db.insert(schema.visuals).values({
      id: diagramId,
      projectId,
      guideId,
      stepKey: content.steps[0]!.key,
      kind: 'diagram',
      uploadId: null,
      spec: diagramSpec,
      label: 'Order',
      status: 'ready',
    });
    let imageCalls = 0;
    const fakeAi = makeFakeAi({
      image: async () => {
        imageCalls += 1;
        return { data: generateTestPngBuffer(), mime: 'image/png' };
      },
    });
    const error = await rejectionOf(
      runVisualsIllustrateJob(
        { visualId: diagramId },
        jobHandle(userId),
        { db, ai: fakeAi, storage },
      ),
    );
    expect(error).toMatchObject({ code: 'bad_request', status: 400 });
    const [row] = await db
      .select()
      .from(schema.visuals)
      .where(eq(schema.visuals.id, diagramId));
    expect(row?.kind).toBe('diagram');
    expect(row?.uploadId).toBeNull();
    expect(row?.spec).toEqual(diagramSpec);
    expect(imageCalls).toBe(0);
  });

  it('refuses an illustration job by visual id for a professional_only guide', async () => {
    const proProjectId = await seedProject(db, userId);
    const proGuide = await seedGuide(db, proProjectId, 'professional_only');
    const visualId = crypto.randomUUID();
    const stepKey = proGuide.content.steps[0]!.key;
    await db.insert(schema.visuals).values({
      id: visualId,
      projectId: proProjectId,
      guideId: proGuide.id,
      stepKey,
      kind: 'illustration',
      uploadId: null,
      spec: { brief: 'Hands turning a valve.', alt: 'Hands on valve', locale: 'en' },
      label: 'Valve',
      status: 'pending',
    });
    let imageCalls = 0;
    const fakeAi = makeFakeAi({
      image: async () => {
        imageCalls += 1;
        return { data: generateTestPngBuffer(), mime: 'image/png' };
      },
    });
    await expect(
      runVisualsIllustrateJob(
        { visualId },
        jobHandle(userId),
        { db, ai: fakeAi, storage },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'illustration_not_allowed' },
    });
    expect(imageCalls).toBe(0);
  });

  it('runs two users tool picture jobs through the queue into one shared picture and upload', async () => {
    const otherProjectId = await seedProject(db, otherUserId);
    const toolKey = `wrench_${crypto.randomUUID().slice(0, 8)}`;
    const toolName = 'Adjustable Wrench';
    let imageCalls = 0;
    let checkCalls = 0;
    const fakeAi = makeFakeAi({
      image: async () => {
        imageCalls += 1;
        return { data: generateTestPngBuffer(), mime: 'image/png' };
      },
      generate: async (_ctx, options) => {
        checkCalls += 1;
        return options.schema.parse({
          ok: true,
          matches: true,
          safe: true,
          hasText: false,
          reason: 'ok',
        }) as never;
      },
    });
    const options = { db, ai: fakeAi, storage };
    const first = await enqueueToolPictureJob(
      userId,
      projectId,
      { toolKey, toolName, locale: 'en' },
      options,
    );
    const duplicate = await enqueueToolPictureJob(
      userId,
      projectId,
      { toolKey, toolName, locale: 'en' },
      options,
    );
    const second = await enqueueToolPictureJob(
      otherUserId,
      otherProjectId,
      { toolKey, toolName, locale: 'en' },
      options,
    );
    expect(duplicate.jobId).toBe(first.jobId);
    expect(second.jobId).not.toBe(first.jobId);
    expect(await runPendingJobsForTests({ db })).toBe(2);
    expect(imageCalls).toBe(1);
    expect(checkCalls).toBe(1);

    const nameKey = buildToolPictureNameKey(toolKey, toolName);
    const visualRows = await db
      .select()
      .from(schema.visuals)
      .where(eq(schema.visuals.nameKey, nameKey));
    expect(visualRows).toHaveLength(1);
    const shared = visualRows[0]!;
    expect(shared.projectId).toBeNull();
    expect(shared.status).toBe('ready');
    expect(shared.uploadId).not.toBeNull();

    const jobRows = await db
      .select()
      .from(schema.jobs)
      .where(inArray(schema.jobs.id, [first.jobId, second.jobId]));
    expect(jobRows).toHaveLength(2);
    for (const job of jobRows) {
      expect(job.status).toBe('done');
      const result = job.result as { visualId?: string; uploadId?: string | null };
      expect(result.visualId).toBe(shared.id);
      expect(result.uploadId).toBe(shared.uploadId);
    }
    const uploadRows = await db
      .select()
      .from(schema.uploads)
      .where(eq(schema.uploads.id, shared.uploadId!));
    expect(uploadRows).toHaveLength(1);
  });

  it('sends a 4:3 illustration prompt and a main-model check with the untrusted-content rule', async () => {
    const visualId = crypto.randomUUID();
    await db.insert(schema.visuals).values({
      id: visualId,
      projectId,
      guideId,
      stepKey: content.steps[0]!.key,
      kind: 'illustration',
      uploadId: null,
      spec: {
        brief: 'Hands turning the isolation valve.',
        alt: 'Hands on valve',
        locale: 'en',
      },
      label: 'Isolate water',
      status: 'pending',
    });
    let imagePurpose = '';
    let imageProjectId: string | undefined;
    let imageAspect = '';
    let imagePrompt = '';
    let checkPurpose = '';
    let checkTier: string | undefined;
    let checkSystem = '';
    let checkParts: AiPart[] = [];
    const fakeAi = makeFakeAi({
      image: async (ctx, options) => {
        imagePurpose = ctx.purpose;
        imageProjectId = ctx.projectId;
        imageAspect = options.aspect;
        imagePrompt = options.prompt;
        return { data: generateTestPngBuffer(), mime: 'image/png' };
      },
      generate: async (ctx, options) => {
        checkPurpose = ctx.purpose;
        checkTier = options.tier;
        checkSystem = options.system;
        checkParts = options.parts;
        return options.schema.parse({
          ok: true,
          matches: true,
          safe: true,
          hasText: false,
          reason: 'ok',
        }) as never;
      },
    });
    const result = await runVisualsIllustrateJob(
      { visualId },
      jobHandle(userId),
      { db, ai: fakeAi, storage },
    );
    expect(result.status).toBe('ready');
    expect(imagePurpose).toBe('visuals.illustrate');
    expect(imageProjectId).toBe(projectId);
    expect(imageAspect).toBe('4:3');
    expect(imagePrompt).toContain('Hands turning the isolation valve.');
    expect(imagePrompt.toLowerCase()).toContain('no text');
    expect(imagePrompt.toLowerCase()).toContain('no numbers');
    expect(imagePrompt.toLowerCase()).toContain('protective equipment');
    expect(imagePrompt.toLowerCase()).toContain('exact product');
    expect(checkPurpose).toBe('visuals.check');
    expect(checkTier).toBe('main');
    expect(checkSystem).toContain(UNTRUSTED_CONTENT_RULE);
    expect(checkParts.some((part) => part.kind === 'image')).toBe(true);
    const textPart = checkParts.find((part) => part.kind === 'text');
    expect(textPart?.kind === 'text' ? textPart.text : '').toContain(
      'Requested brief: Hands turning the isolation valve.',
    );
  });

  it('keeps at most six valid annotated photo marks and drops every kind of bad box', async () => {
    const uploadId = await seedProjectPhoto(db, storage, userId, projectId);
    const stepKey = content.steps[0]!.key;
    const fakeAi = makeFakeAi({
      generate: async (_ctx, options) =>
        options.schema.parse({
          steps: [
            {
              stepKey,
              visuals: [
                {
                  kind: 'annotated_photo',
                  uploadId,
                  marks: [
                    { label: 'Valid-1', box: [0, 0, 200, 200], kind: 'part' },
                    { label: 'Outside', box: [100, 100, 1200, 400], kind: 'part' },
                    { label: 'Upside down', box: [400, 100, 100, 400], kind: 'part' },
                    { label: 'Too small', box: [100, 100, 110, 110], kind: 'part' },
                    { label: 'Too large', box: [0, 0, 1000, 950], kind: 'part' },
                    { label: 'Valid-2', box: [200, 200, 500, 500], kind: 'look_here' },
                    { label: 'Valid-3', box: [300, 300, 600, 600], kind: 'danger' },
                    { label: 'Valid-4', box: [400, 100, 700, 400], kind: 'part' },
                    { label: 'Valid-5', box: [0, 200, 300, 500], kind: 'part' },
                    { label: 'Valid-6', box: [500, 500, 800, 800], kind: 'part' },
                    { label: 'Valid-7', box: [600, 600, 900, 900], kind: 'part' },
                  ],
                },
              ],
            },
          ],
        }) as never,
    });
    const result = await runVisualsPlanJob(
      {
        projectId,
        guideId,
        stepKey,
        mode: 'step',
        autoIllustrate: false,
      },
      jobHandle(userId),
      { db, ai: fakeAi, storage },
    );
    expect(result.planned).toHaveLength(1);
    const marks =
      (
        result.planned[0]?.spec as unknown as {
          marks?: Array<{ label: string; kind: string }>;
        }
      ).marks ?? [];
    expect(marks).toHaveLength(6);
    expect(marks.map((mark) => mark.label)).toEqual([
      'Valid-1',
      'Valid-2',
      'Valid-3',
      'Valid-4',
      'Valid-5',
      'Valid-6',
    ]);
    expect(marks.map((mark) => mark.kind)).toContain('look_here');
  });

  it('refuses an annotated photo when every AI mark has a bad box', async () => {
    const uploadId = await seedProjectPhoto(db, storage, userId, projectId);
    const stepKey = content.steps[0]!.key;
    const fakeAi = makeFakeAi({
      generate: async (_ctx, options) =>
        options.schema.parse({
          steps: [
            {
              stepKey,
              visuals: [
                {
                  kind: 'annotated_photo',
                  uploadId,
                  marks: [
                    { label: 'Outside', box: [100, 100, 1200, 400], kind: 'part' },
                    { label: 'Upside down', box: [400, 100, 100, 400], kind: 'part' },
                    { label: 'Too small', box: [100, 100, 110, 110], kind: 'part' },
                    { label: 'Too large', box: [0, 0, 1000, 950], kind: 'part' },
                  ],
                },
              ],
            },
          ],
        }) as never,
    });
    const result = await runVisualsPlanJob(
      {
        projectId,
        guideId,
        stepKey,
        mode: 'step',
        autoIllustrate: false,
      },
      jobHandle(userId),
      { db, ai: fakeAi, storage },
    );
    expect(result.planned).toEqual([]);
    const rows = await db
      .select()
      .from(schema.visuals)
      .where(eq(schema.visuals.projectId, projectId));
    expect(rows).toEqual([]);
  });

  it('accepts an Arabic manual page reference with tatweel and Persian digits', async () => {
    const stepKey = content.steps[0]!.key;
    const documentId = await seedPdfDocument(
      db,
      userId,
      projectId,
      ['مقدمة', 'الشـكل ۱ يوضح الخرطوشة.'],
      'دليل الحنفية',
    );
    const fakeAi = makeFakeAi({
      generate: async (_ctx, options) =>
        options.schema.parse({
          steps: [
            {
              stepKey,
              visuals: [{ kind: 'manual_page', documentId, page: '۲' }],
            },
          ],
        }) as never,
    });
    const result = await runVisualsPlanJob(
      {
        projectId,
        guideId,
        stepKey,
        mode: 'step',
        autoIllustrate: false,
      },
      jobHandle(userId),
      { db, ai: fakeAi },
    );
    expect(result.planned).toHaveLength(1);
    expect(result.planned[0]?.kind).toBe('manual_page');
    expect(result.planned[0]?.spec).toMatchObject({
      documentId,
      page: 2,
      title: 'دليل الحنفية',
      mime: 'application/pdf',
    });
  });
});
