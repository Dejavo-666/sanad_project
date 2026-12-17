import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { saveGuideVersion } from '@/modules/guides/service';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import { createProject } from '@/modules/projects/service';
import { generateTestPngBuffer } from '@/server/ai/scripted';
import type { Ai } from '@/server/ai';
import type { Storage } from '@/server/storage';
import {
  getStepVisuals,
  hidePhotoMark,
  requestIllustration,
  requestToolPicture,
  runVisualsPlanJob,
  setVisualsJobDepsForTests,
} from '@/modules/visuals/service';
import { buildToolPictureNameKey } from '@/modules/visuals/types';
import fs from 'node:fs';
import path from 'node:path';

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

function makeFakeAi(overrides: {
  generate?: Ai['generate'];
  image?: Ai['image'];
} = {}): Ai {
  const defaultGenerate: Ai['generate'] = async (_ctx, options) => {
    return options.schema.parse({
      matches: true,
      safe: true,
      hasText: false,
      reason: 'ok',
    }) as never;
  };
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
    embed: async (_ctx, texts) => texts.map(() => new Array<number>(768).fill(0)),
    image: overrides.image ?? defaultImage,
    transcribe: async () => ({ text: '', language: 'en' }),
    speak: async () => ({ data: Buffer.from(''), mime: 'audio/wav' }),
  };
}

async function seedUser(db: Db, locale: 'en' | 'ar' = 'en'): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Visuals Test User',
    email: `visuals-${userId.slice(0, 8)}@example.com`,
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
  const saved = await saveGuideVersion(projectId, content, 'test', { db });
  if (riskLevel !== 'low') {
    await db
      .update(schema.guides)
      .set({ riskLevel })
      .where(eq(schema.guides.id, saved.id));
  }
  return { id: saved.id, content };
}

describe('visuals service', () => {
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
    db = await createTestDb();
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

  it('returns only the owner project visuals and hides marks when marked wrong', async () => {
    const uploadId = crypto.randomUUID();
    await db.insert(schema.uploads).values({
      id: uploadId,
      userId,
      kind: 'image',
      mime: 'image/png',
      size: 100,
      storageKey: `${userId}/${uploadId}/file.png`,
      originalName: 'photo.png',
      sha256: 'abc',
    });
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

    const visuals = await getStepVisuals(
      projectId,
      guideId,
      content.steps[0]!.key,
      { db },
    );
    expect(visuals).toHaveLength(1);
    expect(visuals[0]?.kind).toBe('annotated_photo');

    await expect(
      getStepVisuals(projectId, guideId, content.steps[0]!.key, {
        db,
        userId: otherUserId,
      }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    const updated = await hidePhotoMark(
      userId,
      projectId,
      visualId,
      1,
      { db },
    );
    expect(updated.hiddenMarks).toEqual([1]);
    await expect(
      hidePhotoMark(otherUserId, projectId, visualId, 0, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('plans at most two visuals per step, drops bad boxes and unsourced diagrams', async () => {
    const uploadId = crypto.randomUUID();
    await db.insert(schema.uploads).values({
      id: uploadId,
      userId,
      kind: 'image',
      mime: 'image/png',
      size: 100,
      storageKey: `${userId}/${uploadId}/file.png`,
      originalName: 'photo.png',
      sha256: 'abc',
    });
    await db.insert(schema.projectUploads).values({
      id: crypto.randomUUID(),
      projectId,
      uploadId,
    });
    const step = content.steps[0]!;
    let generateCalls = 0;
    const fakeAi = makeFakeAi({
      generate: async (_ctx, options) => {
        generateCalls += 1;
        return options.schema.parse({
          steps: [
            {
              stepKey: step.key,
              visuals: [
                {
                  kind: 'annotated_photo',
                  uploadId,
                  marks: [
                    { label: 'Valve', box: [100, 100, 400, 400], kind: 'part' },
                    { label: 'Outside', box: [100, 100, 1200, 400], kind: 'part' },
                  ],
                },
                {
                  kind: 'diagram',
                  diagram: {
                    type: 'flow',
                    direction: 'horizontal',
                    nodes: [
                      { id: 'a', label: 'Pump 25 Nm', kind: 'source' },
                      { id: 'b', label: 'Outlet', kind: 'outlet' },
                    ],
                    edges: [{ from: 'a', to: 'b', kind: 'water' }],
                  },
                },
                {
                  kind: 'illustration',
                  brief: 'Hands turning a valve.',
                  alt: 'Hands turning a valve.',
                },
              ],
            },
          ],
        }) as never;
      },
    });
    const result = await runVisualsPlanJob(
      { projectId, guideId, stepKey: step.key, mode: 'step', autoIllustrate: false },
      { jobId: 'job-1', userId, setProgress: async () => {} },
      { db, ai: fakeAi },
    );
    expect(generateCalls).toBe(1);
    // annotated_photo passes with one valid mark; unsourced diagram is refused before illustration.
    expect(result.planned).toHaveLength(2);
    expect(result.planned.map((visual) => visual.kind)).toEqual([
      'annotated_photo',
      'illustration',
    ]);
    const annotated = result.planned[0]!;
    expect(
      (annotated.spec as { marks: unknown[] }).marks,
    ).toHaveLength(1);
    expect(
      (annotated.spec as { marks: Array<{ label: string }> }).marks[0]?.label,
    ).toBe('Valve');
  });

  it('refuses illustrations for professional_only guides', async () => {
    const proProjectId = await seedProject(db, userId);
    const guide = await seedGuide(db, proProjectId, 'professional_only');
    const fakeAi = makeFakeAi({
      generate: async (_ctx, options) =>
        options.schema.parse({
          steps: [
            {
              stepKey: guide.content.steps[0]!.key,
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
        projectId: proProjectId,
        guideId: guide.id,
        stepKey: guide.content.steps[0]!.key,
        mode: 'step',
        autoIllustrate: false,
      },
      { jobId: 'job-pro', userId, setProgress: async () => {} },
      { db, ai: fakeAi },
    );
    expect(result.planned).toHaveLength(0);
  });

  it('does not show an illustration after failing the check twice', async () => {
    const step = content.steps[1]!;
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
          ok: false,
          matches: false,
          safe: false,
          hasText: true,
          reason: 'Contains letters.',
        }) as never;
      },
    });
    const result = await requestIllustration(
      userId,
      projectId,
      guideId,
      step.key,
      { db, ai: fakeAi, storage },
    );
    expect(imageCalls).toBe(2);
    expect(checkCalls).toBe(2);
    expect(result.status).toBe('failed');
    expect(result.visual.uploadId).toBeNull();
    const visuals = await getStepVisuals(projectId, guideId, step.key, { db });
    expect(visuals).toEqual([]);
    const uploadRows = await db.select().from(schema.uploads);
    expect(uploadRows).toHaveLength(0);
  });

  it('makes a shared tool picture once for two users asking at the same time', async () => {
    let imageCalls = 0;
    let checkCalls = 0;
    const fakeAi = makeFakeAi({
      image: async () => {
        imageCalls += 1;
        await new Promise((resolve) => setTimeout(resolve, 5));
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
    const [first, second] = await Promise.all([
      requestToolPicture(
        userId,
        { toolKey: 'adjustable_spanner', toolName: 'Adjustable spanner' },
        { db, ai: fakeAi, storage },
      ),
      requestToolPicture(
        otherUserId,
        { toolKey: 'adjustable_spanner', toolName: 'Adjustable spanner' },
        { db, ai: fakeAi, storage },
      ),
    ]);
    expect(imageCalls).toBe(1);
    expect(checkCalls).toBe(1);
    expect(first.id).toBe(second.id);
    expect(first.uploadId).toBe(second.uploadId);
    expect(first.projectId).toBeNull();
    const rows = await db.select().from(schema.visuals);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.nameKey).toBe(
      buildToolPictureNameKey('adjustable_spanner', 'Adjustable spanner'),
    );
  });
});
