import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { and, eq, inArray } from 'drizzle-orm';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import { createProject } from '@/modules/projects/service';
import { generateTestPngBuffer } from '@/server/ai/scripted';
import type { Ai } from '@/server/ai';
import type { Storage } from '@/server/storage';
import {
  enqueueToolPictureJob,
  getGuideVisuals,
  getStepVisuals,
  getToolPicture,
  getVisual,
  hidePhotoMark,
  listProjectVisuals,
  requestIllustration,
  requestToolPicture,
  requestVisualsPlan,
  runVisualsPlanJob,
  saveDiagramForProject,
  setVisualsJobDepsForTests,
} from '@/modules/visuals/service';
import { buildToolPictureNameKey } from '@/modules/visuals/types';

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

async function seedUser(db: Db, locale: 'en' | 'ar' = 'en'): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Senior Visuals User',
    email: `senior-visuals-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale,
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
  options: {
    stepKey?: string | null;
    createdAt?: Date;
    withStorage?: boolean;
  } = {},
): Promise<string> {
  const uploadId = crypto.randomUUID();
  const storageKey = `${userId}/${uploadId}/file.png`;
  if (options.withStorage !== false) {
    await storage.put(storageKey, Buffer.from('fake-png-bytes'), 'image/png');
  }
  const createdAt = options.createdAt ?? new Date();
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
    createdAt,
    updatedAt: createdAt,
  });
  await db.insert(schema.projectUploads).values({
    id: crypto.randomUUID(),
    projectId,
    uploadId,
    stepKey: options.stepKey ?? null,
    createdAt,
  });
  return uploadId;
}

async function seedPdfDocument(
  db: Db,
  userId: string,
  projectId: string,
  options: {
    pages: string[];
    mime?: string | null;
    title?: string;
    status?: 'ready' | 'processing';
  },
): Promise<string> {
  const documentId = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.documents).values({
    id: documentId,
    ownerId: userId,
    title: options.title ?? 'Pump manual',
    sourceType: 'user',
    mime:
      options.mime === null
        ? null
        : (options.mime ?? 'application/pdf'),
    pages: options.pages.length,
    status: options.status ?? 'ready',
    createdAt: now,
    updatedAt: now,
  });
  for (let index = 0; index < options.pages.length; index += 1) {
    await db.insert(schema.documentPages).values({
      id: crypto.randomUUID(),
      documentId,
      page: index + 1,
      text: options.pages[index] ?? '',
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

describe('senior visuals service edge cases', () => {
  let db: Db;
  let storage: MemoryStorage;
  let userId: string;
  let otherUserId: string;
  let projectId: string;
  let guideId: string;
  let content: GuideContent;

  beforeAll(async () => {
    resetEnvForTests();
    db = await createTestDb();
  });

  beforeEach(async () => {
    resetEnvForTests();
    setVisualsJobDepsForTests(null);
    storage = new MemoryStorage();
    userId = await seedUser(db);
    otherUserId = await seedUser(db, 'ar');
    projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    guideId = guide.id;
    content = guide.content;
  });

  afterEach(() => {
    setVisualsJobDepsForTests(null);
    resetEnvForTests();
  });

  it('keeps every visual read, write and job request private to its owner', async () => {
    const visualId = crypto.randomUUID();
    await db.insert(schema.visuals).values({
      id: visualId,
      projectId,
      guideId,
      stepKey: content.steps[0]!.key,
      kind: 'diagram',
      spec: {
        type: 'sequence',
        boxes: [
          { id: 'a', label: 'One' },
          { id: 'b', label: 'Two' },
          { id: 'c', label: 'Three' },
        ],
      },
      status: 'ready',
    });
    const diagram = {
      type: 'sequence',
      boxes: [
        { id: 'a', label: 'One' },
        { id: 'b', label: 'Two' },
        { id: 'c', label: 'Three' },
      ],
    };

    const reads = [
      getStepVisuals(projectId, guideId, content.steps[0]!.key, {
        db,
        userId: otherUserId,
      }),
      getGuideVisuals(projectId, guideId, { db, userId: otherUserId }),
      listProjectVisuals(otherUserId, projectId, { db }),
      getVisual(otherUserId, projectId, visualId, { db }),
      hidePhotoMark(otherUserId, projectId, visualId, 0, { db }),
      saveDiagramForProject(
        otherUserId,
        projectId,
        guideId,
        content.steps[0]!.key,
        diagram,
        { db },
      ),
      requestIllustration(
        otherUserId,
        projectId,
        guideId,
        content.steps[0]!.key,
        { db },
      ),
      requestVisualsPlan(
        otherUserId,
        projectId,
        { guideId, mode: 'step' },
        { db },
      ),
      enqueueToolPictureJob(
        otherUserId,
        projectId,
        { toolKey: 'spanner', toolName: 'Adjustable spanner' },
        { db },
      ),
    ];

    for (const call of reads) {
      await expect(call).rejects.toMatchObject({
        code: 'not_found',
        status: 404,
      });
    }
  });

  it('hides a photo mark idempotently and rejects out-of-range indexes and non-photo visuals', async () => {
    const uploadId = await seedProjectPhoto(db, storage, userId, projectId);
    const photoVisualId = crypto.randomUUID();
    await db.insert(schema.visuals).values({
      id: photoVisualId,
      projectId,
      guideId,
      stepKey: content.steps[0]!.key,
      kind: 'annotated_photo',
      uploadId,
      spec: {
        marks: [
          { label: 'Valve', box: [100, 100, 400, 400], kind: 'part' },
          { label: 'Pipe', box: [500, 500, 800, 800], kind: 'part' },
        ],
      },
      status: 'ready',
    });
    await hidePhotoMark(userId, projectId, photoVisualId, 0, { db });
    const again = await hidePhotoMark(userId, projectId, photoVisualId, 0, { db });
    expect(again.hiddenMarks).toEqual([0]);
    await expect(
      hidePhotoMark(userId, projectId, photoVisualId, 2, { db }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });

    const diagramVisualId = crypto.randomUUID();
    await db.insert(schema.visuals).values({
      id: diagramVisualId,
      projectId,
      guideId,
      stepKey: content.steps[0]!.key,
      kind: 'diagram',
      spec: {
        type: 'sequence',
        boxes: [
          { id: 'a', label: 'One' },
          { id: 'b', label: 'Two' },
          { id: 'c', label: 'Three' },
        ],
      },
      status: 'ready',
    });
    await expect(
      hidePhotoMark(userId, projectId, diagramVisualId, 0, { db }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
  });

  it('keeps both marks hidden when two different marks are hidden at the same time', async () => {
    const uploadId = await seedProjectPhoto(db, storage, userId, projectId);
    const visualId = crypto.randomUUID();
    await db.insert(schema.visuals).values({
      id: visualId,
      projectId,
      guideId,
      stepKey: content.steps[0]!.key,
      kind: 'annotated_photo',
      uploadId,
      spec: {
        marks: [
          { label: 'Valve', box: [100, 100, 400, 400], kind: 'part' },
          { label: 'Pipe', box: [500, 500, 800, 800], kind: 'part' },
        ],
      },
      status: 'ready',
    });
    await Promise.all([
      hidePhotoMark(userId, projectId, visualId, 0, { db }),
      hidePhotoMark(userId, projectId, visualId, 1, { db }),
    ]);
    const visuals = await getStepVisuals(
      projectId,
      guideId,
      content.steps[0]!.key,
      { db },
    );
    expect(visuals[0]?.hiddenMarks).toEqual([0, 1]);
  });

  it('plans at most two visuals per step in preference order and ignores lower-priority kinds', async () => {
    const uploadId = await seedProjectPhoto(db, storage, userId, projectId);
    const stepKey = content.steps[0]!.key;
    const diagram = {
      type: 'sequence',
      boxes: [
        { id: 's1', label: 'Check' },
        { id: 's2', label: 'Turn' },
        { id: 's3', label: 'Test' },
      ],
    };
    const fakeAi = makeFakeAi({
      generate: async (_ctx, options) =>
        options.schema.parse({
          steps: [
            {
              stepKey,
              visuals: [
                {
                  kind: 'illustration',
                  brief: 'Hands turning a valve.',
                  alt: 'Hands turning a valve.',
                },
                { kind: 'diagram', diagram },
                {
                  kind: 'annotated_photo',
                  uploadId,
                  marks: [
                    { label: 'Valve', box: [100, 100, 400, 400], kind: 'part' },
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
      { db, ai: fakeAi },
    );
    expect(result.planned.map((visual) => visual.kind)).toEqual([
      'annotated_photo',
      'diagram',
    ]);
  });

  it('refuses an annotated photo for a project photo the planner never received', async () => {
    const stepKey = content.steps[0]!.key;
    const baseTime = new Date('2026-12-16T08:00:00.000Z').getTime();
    const uploadIds: string[] = [];
    for (let index = 0; index < 5; index += 1) {
      uploadIds.push(
        await seedProjectPhoto(db, storage, userId, projectId, {
          stepKey,
          createdAt: new Date(baseTime + index * 1000),
        }),
      );
    }
    const unseenUploadId = uploadIds[4]!;
    let receivedImages = 0;
    const fakeAi = makeFakeAi({
      generate: async (_ctx, options) => {
        receivedImages = options.parts.filter((part) => part.kind === 'image')
          .length;
        return options.schema.parse({
          steps: [
            {
              stepKey,
              visuals: [
                {
                  kind: 'annotated_photo',
                  uploadId: unseenUploadId,
                  marks: [
                    { label: 'Guessed valve', box: [100, 100, 400, 400], kind: 'part' },
                  ],
                },
              ],
            },
          ],
        }) as never;
      },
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
    expect(receivedImages).toBe(4);
    expect(result.planned.map((visual) => visual.kind)).toEqual([]);
  });

  it('accepts a manual page when the page text writes "Figures" in the plural', async () => {
    const stepKey = content.steps[0]!.key;
    const documentId = await seedPdfDocument(db, userId, projectId, {
      pages: ['Figures 1 and 2 show the cartridge seal and valve seat.'],
      title: 'Tap manual',
    });
    const fakeAi = makeFakeAi({
      generate: async (_ctx, options) =>
        options.schema.parse({
          steps: [
            {
              stepKey,
              visuals: [{ kind: 'manual_page', documentId, page: 1 }],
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
      page: 1,
      title: 'Tap manual',
      mime: 'application/pdf',
    });
  });

  it('accepts an Arabic figure reference and an Arabic-Indic page number string', async () => {
    const stepKey = content.steps[0]!.key;
    const documentId = await seedPdfDocument(db, userId, projectId, {
      pages: ['مقدمة', 'خطوات العمل', 'الشكل ٣ يوضح الخرطوشة.'],
      title: 'دليل الحنفية',
    });
    const fakeAi = makeFakeAi({
      generate: async (_ctx, options) =>
        options.schema.parse({
          steps: [
            {
              stepKey,
              visuals: [{ kind: 'manual_page', documentId, page: '٣' }],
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
    expect(result.planned[0]?.spec).toMatchObject({ documentId, page: 3 });
  });

  it('refuses manual pages for non-PDF documents, missing pages and pages without a figure', async () => {
    const stepKey = content.steps[0]!.key;
    const pdfWithoutFigure = await seedPdfDocument(db, userId, projectId, {
      pages: ['Install the cartridge seal and tighten by hand.'],
    });
    const pdfWithFigure = await seedPdfDocument(db, userId, projectId, {
      pages: ['Figure 1 shows the cartridge.'],
    });
    const htmlDoc = await seedPdfDocument(db, userId, projectId, {
      pages: ['Figure 1 shows the cartridge.'],
      mime: 'text/html',
    });
    const fakeAi = makeFakeAi({
      generate: async (_ctx, options) =>
        options.schema.parse({
          steps: [
            {
              stepKey,
              visuals: [
                { kind: 'manual_page', documentId: pdfWithoutFigure, page: 1 },
                { kind: 'manual_page', documentId: pdfWithFigure, page: 2 },
                { kind: 'manual_page', documentId: htmlDoc, page: 1 },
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
      { db, ai: fakeAi },
    );
    expect(result.planned).toEqual([]);
  });

  it('refuses more illustrations after the guide already has eight', async () => {
    const stepKey = content.steps[0]!.key;
    for (let index = 0; index < 8; index += 1) {
      await db.insert(schema.visuals).values({
        id: crypto.randomUUID(),
        projectId,
        guideId,
        stepKey: 'another_step',
        kind: 'illustration',
        spec: { brief: `Old illustration ${index}`, alt: 'Old' },
        status: 'ready',
      });
    }
    const fakeAi = makeFakeAi({
      generate: async (_ctx, options) =>
        options.schema.parse({
          steps: [
            {
              stepKey,
              visuals: [
                {
                  kind: 'illustration',
                  brief: 'Hands turning a valve.',
                  alt: 'Hands turning a valve.',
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
      { db, ai: fakeAi },
    );
    expect(result.planned).toEqual([]);
  });

  it('rejects a direct illustration request for a professional_only guide', async () => {
    const proProjectId = await seedProject(db, userId);
    const proGuide = await seedGuide(db, proProjectId, 'professional_only');
    await expect(
      requestIllustration(
        userId,
        proProjectId,
        proGuide.id,
        proGuide.content.steps[0]!.key,
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'illustration_not_allowed' },
    });
    const rows = await db
      .select()
      .from(schema.visuals)
      .where(eq(schema.visuals.projectId, proProjectId));
    expect(rows).toEqual([]);
  });

  it('treats a check response missing safe and hasText as failed and tries twice', async () => {
    const stepKey = content.steps[0]!.key;
    let imageCalls = 0;
    let checkCalls = 0;
    const fakeAi = makeFakeAi({
      image: async () => {
        imageCalls += 1;
        return { data: generateTestPngBuffer(), mime: 'image/png' };
      },
      generate: async (_ctx, options) => {
        checkCalls += 1;
        return options.schema.parse({ matches: true }) as never;
      },
    });
    const result = await requestIllustration(
      userId,
      projectId,
      guideId,
      stepKey,
      { db, ai: fakeAi, storage },
    );
    expect(result.status).toBe('failed');
    expect(imageCalls).toBe(2);
    expect(checkCalls).toBe(2);
    expect(result.visual.uploadId).toBeNull();
    const uploadRows = await db
      .select()
      .from(schema.uploads)
      .where(eq(schema.uploads.userId, userId));
    expect(uploadRows).toEqual([]);
  });

  it('deletes the first rejected illustration upload and keeps the second picture when it passes', async () => {
    const stepKey = content.steps[0]!.key;
    let checkCalls = 0;
    const fakeAi = makeFakeAi({
      generate: async (_ctx, options) => {
        checkCalls += 1;
        if (checkCalls === 1) {
          return options.schema.parse({
            ok: false,
            matches: false,
            safe: false,
            hasText: true,
            reason: 'Contains text.',
          }) as never;
        }
        return options.schema.parse({
          ok: true,
          matches: true,
          safe: true,
          hasText: false,
          reason: 'ok',
        }) as never;
      },
    });
    const result = await requestIllustration(
      userId,
      projectId,
      guideId,
      stepKey,
      { db, ai: fakeAi, storage },
    );
    expect(result.status).toBe('ready');
    expect(result.visual.uploadId).not.toBeNull();
    expect(checkCalls).toBe(2);
    const uploadRows = await db
      .select()
      .from(schema.uploads)
      .where(eq(schema.uploads.userId, userId));
    expect(uploadRows).toHaveLength(1);
    const visuals = await getStepVisuals(projectId, guideId, stepKey, { db });
    expect(visuals).toHaveLength(1);
    expect(visuals[0]?.kind).toBe('illustration');
    expect(visuals[0]?.status).toBe('ready');
  });

  it('does not leave a pending illustration when the AI budget is already exhausted', async () => {
    const stepKey = content.steps[0]!.key;
    await expect(
      requestIllustration(userId, projectId, guideId, stepKey, {
        db,
        aiStatusOverride: {
          available: false,
          reason: 'budget_reached',
          testMode: false,
        },
      }),
    ).rejects.toMatchObject({ code: 'budget_reached', status: 429 });
    const visuals = await getStepVisuals(projectId, guideId, stepKey, { db });
    expect(
      visuals.filter((visual) => visual.status === 'pending'),
      'no picture may stay pending when no job can run',
    ).toEqual([]);
    for (const visual of visuals) {
      expect(visual.status).toBe('failed');
      expect(visual.errorCode).toBe('budget_reached');
    }
  });

  it('retries a failed shared tool picture once and keeps only one shared row', async () => {
    let shouldFail = true;
    let imageCalls = 0;
    const fakeAi = makeFakeAi({
      image: async () => {
        imageCalls += 1;
        return { data: generateTestPngBuffer(), mime: 'image/png' };
      },
      generate: async (_ctx, options) =>
        shouldFail
          ? (options.schema.parse({
              ok: false,
              matches: false,
              safe: false,
              hasText: true,
              reason: 'Bad image.',
            }) as never)
          : (options.schema.parse({
              ok: true,
              matches: true,
              safe: true,
              hasText: false,
              reason: 'ok',
            }) as never),
    });
    const first = await requestToolPicture(
      userId,
      { toolKey: 'pipe_wrench', toolName: 'Pipe wrench' },
      { db, ai: fakeAi, storage },
    );
    expect(first.status).toBe('failed');
    expect(imageCalls).toBe(2);
    shouldFail = false;
    const second = await requestToolPicture(
      otherUserId,
      { toolKey: 'PIPE_WRENCH ', toolName: 'Pipe   Wrench' },
      { db, ai: fakeAi, storage },
    );
    expect(second.status).toBe('ready');
    expect(second.id).toBe(first.id);
    expect(second.projectId).toBeNull();
    expect(imageCalls).toBe(3);
    const shared = await getToolPicture('pipe_wrench', 'pipe wrench', { db });
    expect(shared?.id).toBe(first.id);
    expect(shared?.uploadId).toBe(second.uploadId);
    const rows = await db
      .select()
      .from(schema.visuals)
      .where(
        eq(
          schema.visuals.nameKey,
          buildToolPictureNameKey('pipe_wrench', 'Pipe wrench'),
        ),
      );
    expect(rows).toHaveLength(1);
    const uploadRows = await db
      .select()
      .from(schema.uploads)
      .where(
        and(
          inArray(schema.uploads.userId, [userId, otherUserId]),
          eq(schema.uploads.kind, 'image'),
        ),
      );
    expect(uploadRows).toHaveLength(1);
    expect(uploadRows[0]?.id).toBe(second.uploadId);
  });

  it('reuses a ready shared tool picture for a second user without calling the AI again', async () => {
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
    const first = await requestToolPicture(
      userId,
      { toolKey: 'flat_screwdriver', toolName: 'Flat screwdriver' },
      { db, ai: fakeAi, storage },
    );
    const second = await requestToolPicture(
      otherUserId,
      { toolKey: 'flat_screwdriver', toolName: 'flat screwdriver' },
      { db, ai: fakeAi, storage },
    );
    expect(first.status).toBe('ready');
    expect(second.id).toBe(first.id);
    expect(second.uploadId).toBe(first.uploadId);
    expect(imageCalls).toBe(1);
    expect(checkCalls).toBe(1);
  });

  it('makes one shared tool picture when two users ask at the same time with case and spacing differences', async () => {
    let imageCalls = 0;
    const fakeAi = makeFakeAi({
      image: async () => {
        imageCalls += 1;
        await new Promise((resolve) => setTimeout(resolve, 5));
        return { data: generateTestPngBuffer(), mime: 'image/png' };
      },
    });
    const [first, second] = await Promise.all([
      requestToolPicture(
        userId,
        { toolKey: 'adjustable_spanner', toolName: 'Adjustable Spanner' },
        { db, ai: fakeAi, storage },
      ),
      requestToolPicture(
        otherUserId,
        { toolKey: ' ADJUSTABLE_SPANNER ', toolName: 'adjustable   spanner' },
        { db, ai: fakeAi, storage },
      ),
    ]);
    expect(imageCalls).toBe(1);
    expect(first.id).toBe(second.id);
    expect(first.uploadId).toBe(second.uploadId);
  });

  it('saves a sourced diagram and refuses an unsourced diagram through the service', async () => {
    const factId = crypto.randomUUID();
    await db.insert(schema.facts).values({
      id: factId,
      projectId,
      name: 'Nut torque',
      value: '25',
      unit: 'Nm',
      quote: 'Tighten the retaining nut to 25 Nm.',
      trust: 'user_document',
      verified: true,
    });
    const sourced = {
      type: 'dimension',
      shape: 'rectangle',
      sides: [
        {
          id: 'torque',
          label: 'Torque',
          value: 25,
          unit: 'Nm',
          source: { kind: 'fact', id: factId },
        },
      ],
    };
    const saved = await saveDiagramForProject(
      userId,
      projectId,
      guideId,
      content.steps[0]!.key,
      sourced,
      { db },
    );
    expect(saved.kind).toBe('diagram');
    expect(saved.status).toBe('ready');
    expect(
      (await getGuideVisuals(projectId, guideId, { db })).some(
        (visual) => visual.id === saved.id,
      ),
    ).toBe(true);
    await expect(
      saveDiagramForProject(
        userId,
        projectId,
        guideId,
        content.steps[0]!.key,
        {
          ...sourced,
          sides: [{ ...sourced.sides[0]!, value: 30 }],
        },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
  });

  it('hides failed check illustrations and failed non-illustrations but exposes budget-stopped illustrations', async () => {
    const stepKey = content.steps[0]!.key;
    const uploadId = await seedProjectPhoto(db, storage, userId, projectId);
    const rows = [
      {
        id: crypto.randomUUID(),
        kind: 'annotated_photo' as const,
        uploadId,
        spec: {
          marks: [{ label: 'Valve', box: [100, 100, 400, 400], kind: 'part' }],
        },
        status: 'ready' as const,
      },
      {
        id: crypto.randomUUID(),
        kind: 'illustration' as const,
        uploadId: null,
        spec: { brief: 'Bad', errorCode: 'check_failed' },
        status: 'failed' as const,
      },
      {
        id: crypto.randomUUID(),
        kind: 'illustration' as const,
        uploadId: null,
        spec: { brief: 'Stopped', errorCode: 'budget_reached' },
        status: 'failed' as const,
      },
      {
        id: crypto.randomUUID(),
        kind: 'diagram' as const,
        uploadId: null,
        spec: {
          type: 'sequence',
          boxes: [
            { id: 'a', label: 'One' },
            { id: 'b', label: 'Two' },
            { id: 'c', label: 'Three' },
          ],
        },
        status: 'failed' as const,
      },
    ];
    for (const row of rows) {
      await db.insert(schema.visuals).values({
        ...row,
        projectId,
        guideId,
        stepKey,
      });
    }
    const visuals = await getStepVisuals(projectId, guideId, stepKey, { db });
    expect(visuals.map((visual) => visual.kind)).toEqual([
      'annotated_photo',
      'illustration',
    ]);
    expect(visuals[1]?.errorCode).toBe('budget_reached');
  });

  it('plans only the first three steps in initial mode and enqueues illustration jobs for them', async () => {
    const stepKeys = content.steps.map((step) => step.key);
    expect(stepKeys.length).toBe(4);
    const fakeAi = makeFakeAi({
      generate: async (_ctx, options) =>
        options.schema.parse({
          steps: content.steps.map((step) => ({
            stepKey: step.key,
            visuals: [
              {
                kind: 'illustration',
                brief: `Hand action for ${step.key}`,
                alt: `Hand action for ${step.key}`,
              },
            ],
          })),
        }) as never,
    });
    const result = await runVisualsPlanJob(
      { projectId, guideId, mode: 'initial' },
      jobHandle(userId),
      { db, ai: fakeAi },
    );
    expect(result.stepKeys).toEqual(stepKeys.slice(0, 3));
    expect(result.planned).toHaveLength(3);
    expect(new Set(result.planned.map((visual) => visual.stepKey))).toEqual(
      new Set(stepKeys.slice(0, 3)),
    );
    const jobs = await db
      .select()
      .from(schema.jobs)
      .where(
        and(
          eq(schema.jobs.projectId, projectId),
          eq(schema.jobs.type, 'visuals.illustrate'),
        ),
      );
    expect(jobs).toHaveLength(3);
    expect(jobs.every((job) => job.payload.stepKey !== stepKeys[3])).toBe(true);
  });

  it('returns no work and does not call the AI for an unknown step key', async () => {
    let calls = 0;
    const fakeAi = makeFakeAi({
      generate: async (_ctx, options) => {
        calls += 1;
        return options.schema.parse({ steps: [] }) as never;
      },
    });
    const result = await runVisualsPlanJob(
      {
        projectId,
        guideId,
        stepKey: 'does_not_exist',
        mode: 'step',
        autoIllustrate: false,
      },
      jobHandle(userId),
      { db, ai: fakeAi },
    );
    expect(calls).toBe(0);
    expect(result).toMatchObject({ stepKeys: [], planned: [], visualIds: [] });
  });

  it('creates only one illustration row when two requests for the same step arrive at the same time', async () => {
    const stepKey = content.steps[0]!.key;
    const fakeAi = makeFakeAi({
      image: async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
        return { data: generateTestPngBuffer(), mime: 'image/png' };
      },
    });
    const [first, second] = await Promise.all([
      requestIllustration(userId, projectId, guideId, stepKey, {
        db,
        ai: fakeAi,
        storage,
      }),
      requestIllustration(userId, projectId, guideId, stepKey, {
        db,
        ai: fakeAi,
        storage,
      }),
    ]);
    const rows = await db
      .select()
      .from(schema.visuals)
      .where(
        and(
          eq(schema.visuals.projectId, projectId),
          eq(schema.visuals.guideId, guideId),
          eq(schema.visuals.stepKey, stepKey),
          eq(schema.visuals.kind, 'illustration'),
        ),
      );
    expect(rows).toHaveLength(1);
    expect(first.visualId).toBe(second.visualId);
  });
});
