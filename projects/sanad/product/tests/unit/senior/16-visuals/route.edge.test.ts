import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import { createProject } from '@/modules/projects/service';
import type { SessionUser } from '@/server/auth';

const ORIGIN = 'http://localhost:3000';

const dbRef = vi.hoisted(() => ({ current: null as unknown as Db }));
const sessionRef = vi.hoisted(() => ({
  current: null as SessionUser | null,
}));

vi.mock('@/db/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/db/client')>();
  return {
    ...actual,
    getDb: async () => dbRef.current,
  };
});

vi.mock('@/server/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/server/auth')>();
  return {
    ...actual,
    getSessionUserFromHeaders: async () => sessionRef.current,
  };
});

import * as visualsRoute from '@/app/api/projects/[id]/visuals/route';

function fixtureContent(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

function makeSessionUser(id: string, locale: 'en' | 'ar' = 'en'): SessionUser {
  return {
    id,
    email: `${id}@example.com`,
    name: `User ${id}`,
    role: 'user',
    locale,
    profile: {
      userId: id,
      role: 'user',
      country: 'JO',
      city: 'Amman',
      locale,
      units: 'metric',
      currency: 'JOD',
      experience: 'beginner',
      interests: [],
      adultConfirmedAt: new Date('2026-12-14T00:00:00.000Z'),
      onboardedAt: new Date('2026-12-14T00:00:00.000Z'),
      planId: 'free',
    },
  };
}

function request(
  method: 'GET' | 'POST' | 'PATCH' | 'PUT',
  requestPath: string,
  body?: unknown,
  options: { origin?: string | null } = {},
): Request {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-locale': 'en',
  };
  if (options.origin !== null) {
    headers.Origin = options.origin ?? ORIGIN;
  }
  return new Request(`${ORIGIN}${requestPath}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function context(params: Record<string, string>) {
  return { params: Promise.resolve(params) };
}

async function seedUser(db: Db): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Senior Visuals Route User',
    email: `senior-visuals-route-${userId.slice(0, 8)}@example.com`,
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
    riskLevel: 'low',
    status: 'ready',
    trust: 'general_ai',
    checks: {},
    createdAt: now,
    updatedAt: now,
  });
  return { id, content };
}

function sequenceSpec() {
  return {
    type: 'sequence',
    boxes: [
      { id: 'a', label: 'One' },
      { id: 'b', label: 'Two' },
      { id: 'c', label: 'Three' },
    ],
  };
}

describe('senior visuals HTTP route edge cases', () => {
  const originalEnv = {
    APP_URL: process.env.APP_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  };

  let db: Db;
  let ownerId: string;
  let otherId: string;
  let projectId: string;
  let otherProjectId: string;
  let guideId: string;
  let content: GuideContent;

  beforeAll(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET =
      'sanad-senior-visuals-route-secret-0123456789abcd';
    resetEnvForTests();
    db = await createTestDb();
    dbRef.current = db;
  });

  beforeEach(async () => {
    sessionRef.current = null;
    ownerId = await seedUser(db);
    otherId = await seedUser(db);
    projectId = await seedProject(db, ownerId);
    otherProjectId = await seedProject(db, otherId);
    const guide = await seedGuide(db, projectId);
    guideId = guide.id;
    content = guide.content;
  });

  afterAll(() => {
    sessionRef.current = null;
    if (originalEnv.APP_URL === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = originalEnv.APP_URL;
    if (originalEnv.BETTER_AUTH_SECRET === undefined) {
      delete process.env.BETTER_AUTH_SECRET;
    } else {
      process.env.BETTER_AUTH_SECRET = originalEnv.BETTER_AUTH_SECRET;
    }
    resetEnvForTests();
  });

  it('requires sign-in for GET, POST, PATCH and PUT', async () => {
    sessionRef.current = null;
    const responses = await Promise.all([
      visualsRoute.GET(
        request('GET', `/api/projects/${projectId}/visuals`),
        context({ id: projectId }),
      ),
      visualsRoute.POST(
        request('POST', `/api/projects/${projectId}/visuals`, {}),
        context({ id: projectId }),
      ),
      visualsRoute.PATCH(
        request('PATCH', `/api/projects/${projectId}/visuals`, {}),
        context({ id: projectId }),
      ),
      visualsRoute.PUT(
        request('PUT', `/api/projects/${projectId}/visuals`, {}),
        context({ id: projectId }),
      ),
    ]);
    for (const response of responses) {
      expect(response.status).toBe(401);
    }
  });

  it('rejects mutating requests from another origin or with no origin and no same-origin marker', async () => {
    sessionRef.current = makeSessionUser(ownerId);
    const visualId = crypto.randomUUID();
    await db.insert(schema.visuals).values({
      id: visualId,
      projectId,
      guideId,
      stepKey: content.steps[0]!.key,
      kind: 'diagram',
      spec: sequenceSpec(),
      status: 'ready',
    });
    const wrongOrigin = await visualsRoute.POST(
      request(
        'POST',
        `/api/projects/${projectId}/visuals`,
        { action: 'hide_mark', visualId, markIndex: 0 },
        { origin: 'http://evil.invalid' },
      ),
      context({ id: projectId }),
    );
    expect(wrongOrigin.status).toBe(403);
    const missingOrigin = await visualsRoute.POST(
      request(
        'POST',
        `/api/projects/${projectId}/visuals`,
        { action: 'hide_mark', visualId, markIndex: 0 },
        { origin: null },
      ),
      context({ id: projectId }),
    );
    expect(missingOrigin.status).toBe(403);
  });

  it('returns 404 for a missing project id and for another user project on GET and writes', async () => {
    sessionRef.current = makeSessionUser(ownerId);
    const emptyId = await visualsRoute.GET(
      request('GET', '/api/projects//visuals'),
      context({ id: '   ' }),
    );
    expect(emptyId.status).toBe(404);

    const visualId = crypto.randomUUID();
    await db.insert(schema.visuals).values({
      id: visualId,
      projectId,
      guideId,
      stepKey: content.steps[0]!.key,
      kind: 'diagram',
      spec: sequenceSpec(),
      status: 'ready',
    });
    sessionRef.current = makeSessionUser(otherId);
    const otherGet = await visualsRoute.GET(
      request('GET', `/api/projects/${projectId}/visuals?visualId=${visualId}`),
      context({ id: projectId }),
    );
    expect(otherGet.status).toBe(404);
    const otherPost = await visualsRoute.POST(
      request('POST', `/api/projects/${projectId}/visuals`, {
        action: 'hide_mark',
        visualId,
        markIndex: 0,
      }),
      context({ id: projectId }),
    );
    expect(otherPost.status).toBe(404);
    const otherPatch = await visualsRoute.PATCH(
      request('PATCH', `/api/projects/${projectId}/visuals`, {
        action: 'hide_mark',
        visualId,
        markIndex: 0,
      }),
      context({ id: projectId }),
    );
    expect(otherPatch.status).toBe(404);
    expect(otherProjectId).not.toBe(projectId);
  });

  it('filters by guide and step, hides failed check pictures and exposes budget-stopped illustrations', async () => {
    sessionRef.current = makeSessionUser(ownerId);
    const step0 = content.steps[0]!.key;
    const step1 = content.steps[1]!.key;
    const readyId = crypto.randomUUID();
    const hiddenId = crypto.randomUUID();
    const budgetId = crypto.randomUUID();
    const otherStepId = crypto.randomUUID();
    const now = new Date();
    await db.insert(schema.visuals).values([
      {
        id: readyId,
        projectId,
        guideId,
        stepKey: step0,
        kind: 'diagram',
        spec: sequenceSpec(),
        status: 'ready',
        createdAt: now,
      },
      {
        id: hiddenId,
        projectId,
        guideId,
        stepKey: step0,
        kind: 'illustration',
        spec: { brief: 'Bad', errorCode: 'check_failed' },
        status: 'failed',
        createdAt: now,
      },
      {
        id: budgetId,
        projectId,
        guideId,
        stepKey: step0,
        kind: 'illustration',
        spec: { brief: 'Stopped', errorCode: 'budget_reached' },
        status: 'failed',
        createdAt: now,
      },
      {
        id: otherStepId,
        projectId,
        guideId,
        stepKey: step1,
        kind: 'diagram',
        spec: sequenceSpec(),
        status: 'ready',
        createdAt: now,
      },
    ]);
    const filtered = await visualsRoute.GET(
      request(
        'GET',
        `/api/projects/${projectId}/visuals?guideId=${guideId}&stepKey=${step0}`,
      ),
      context({ id: projectId }),
    );
    expect(filtered.status).toBe(200);
    const payload = (await filtered.json()) as {
      visuals: Array<{ id: string; kind: string; errorCode: string | null }>;
    };
    expect(payload.visuals.map((visual) => visual.id)).toEqual([
      readyId,
      budgetId,
    ]);
    expect(payload.visuals.map((visual) => visual.kind)).toEqual([
      'diagram',
      'illustration',
    ]);
    expect(payload.visuals[1]?.errorCode).toBe('budget_reached');
    expect(payload.visuals.some((visual) => visual.id === hiddenId)).toBe(false);
  });

  it('does not return a visual from another project of the same user', async () => {
    sessionRef.current = makeSessionUser(ownerId);
    const ownSecondProject = await seedProject(db, ownerId);
    const otherVisualId = crypto.randomUUID();
    await db.insert(schema.visuals).values({
      id: otherVisualId,
      projectId: ownSecondProject,
      guideId,
      stepKey: content.steps[0]!.key,
      kind: 'diagram',
      spec: sequenceSpec(),
      status: 'ready',
    });
    const getOther = await visualsRoute.GET(
      request(
        'GET',
        `/api/projects/${projectId}/visuals?visualId=${otherVisualId}`,
      ),
      context({ id: projectId }),
    );
    expect(getOther.status).toBe(404);
    const missing = await visualsRoute.GET(
      request(
        'GET',
        `/api/projects/${projectId}/visuals?visualId=does-not-exist`,
      ),
      context({ id: projectId }),
    );
    expect(missing.status).toBe(404);
    const hideOther = await visualsRoute.POST(
      request('POST', `/api/projects/${projectId}/visuals`, {
        action: 'hide_mark',
        visualId: otherVisualId,
        markIndex: 0,
      }),
      context({ id: projectId }),
    );
    expect(hideOther.status).toBe(404);
  });

  it('hides photo marks through POST, PATCH and PUT and rejects bad indexes, non-photo visuals and missing visual ids', async () => {
    sessionRef.current = makeSessionUser(ownerId);
    const uploadId = crypto.randomUUID();
    await db.insert(schema.uploads).values({
      id: uploadId,
      userId: ownerId,
      kind: 'image',
      mime: 'image/png',
      size: 10,
      storageKey: `${ownerId}/${uploadId}/file.png`,
      originalName: 'photo.png',
      sha256: uploadId,
    });
    const photoId = crypto.randomUUID();
    await db.insert(schema.visuals).values({
      id: photoId,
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
    const post = await visualsRoute.POST(
      request('POST', `/api/projects/${projectId}/visuals`, {
        action: 'hide_mark',
        visualId: photoId,
        markIndex: 0,
      }),
      context({ id: projectId }),
    );
    expect(post.status).toBe(200);
    const postBody = (await post.json()) as {
      ok: boolean;
      visual: { hiddenMarks: number[] };
    };
    expect(postBody.ok).toBe(true);
    expect(postBody.visual.hiddenMarks).toEqual([0]);

    const patch = await visualsRoute.PATCH(
      request('PATCH', `/api/projects/${projectId}/visuals`, {
        action: 'dismiss_mark',
        visualId: photoId,
        index: 1,
      }),
      context({ id: projectId }),
    );
    expect(patch.status).toBe(200);
    const patchBody = (await patch.json()) as {
      visual: { hiddenMarks: number[] };
    };
    expect(patchBody.visual.hiddenMarks).toEqual([0, 1]);

    const putOutOfRange = await visualsRoute.PUT(
      request('PUT', `/api/projects/${projectId}/visuals`, {
        action: 'mark_wrong',
        visualId: photoId,
        markIndex: 2,
      }),
      context({ id: projectId }),
    );
    expect(putOutOfRange.status).toBe(400);

    const negative = await visualsRoute.POST(
      request('POST', `/api/projects/${projectId}/visuals`, {
        action: 'hide_mark',
        visualId: photoId,
        markIndex: -1,
      }),
      context({ id: projectId }),
    );
    expect(negative.status).toBe(400);

    const missingVisual = await visualsRoute.POST(
      request('POST', `/api/projects/${projectId}/visuals`, {
        action: 'hide_mark',
        markIndex: 0,
      }),
      context({ id: projectId }),
    );
    expect(missingVisual.status).toBe(400);

    const diagramId = crypto.randomUUID();
    await db.insert(schema.visuals).values({
      id: diagramId,
      projectId,
      guideId,
      stepKey: content.steps[0]!.key,
      kind: 'diagram',
      spec: sequenceSpec(),
      status: 'ready',
    });
    const nonPhoto = await visualsRoute.POST(
      request('POST', `/api/projects/${projectId}/visuals`, {
        action: 'hide_mark',
        visualId: diagramId,
        markIndex: 0,
      }),
      context({ id: projectId }),
    );
    expect(nonPhoto.status).toBe(400);
  });

  it('serves a shared tool picture only through a project the signed-in user owns', async () => {
    const sharedUploadId = crypto.randomUUID();
    await db.insert(schema.uploads).values({
      id: sharedUploadId,
      userId: ownerId,
      kind: 'image',
      mime: 'image/png',
      size: 10,
      storageKey: `${ownerId}/${sharedUploadId}/file.png`,
      originalName: 'tool.png',
      sha256: sharedUploadId,
    });
    const toolVisualId = crypto.randomUUID();
    await db.insert(schema.visuals).values({
      id: toolVisualId,
      projectId: null,
      guideId: null,
      stepKey: null,
      kind: 'illustration',
      uploadId: sharedUploadId,
      spec: { brief: 'A spanner by itself.', alt: 'Adjustable spanner' },
      label: 'Adjustable spanner',
      nameKey: 'tool:spanner|adjustable spanner',
      status: 'ready',
    });
    const query = 'toolKey=spanner&toolName=Adjustable%20spanner';

    sessionRef.current = makeSessionUser(ownerId);
    const ownerResponse = await visualsRoute.GET(
      request('GET', `/api/projects/${projectId}/visuals?${query}`),
      context({ id: projectId }),
    );
    expect(ownerResponse.status).toBe(200);
    const ownerBody = (await ownerResponse.json()) as {
      toolPicture: { id: string } | null;
    };
    expect(ownerBody.toolPicture?.id).toBe(toolVisualId);

    sessionRef.current = makeSessionUser(otherId);
    const viaForeignProject = await visualsRoute.GET(
      request('GET', `/api/projects/${projectId}/visuals?${query}`),
      context({ id: projectId }),
    );
    expect(viaForeignProject.status).toBe(404);

    const viaOwnProject = await visualsRoute.GET(
      request('GET', `/api/projects/${otherProjectId}/visuals?${query}`),
      context({ id: otherProjectId }),
    );
    expect(viaOwnProject.status).toBe(200);
    const otherBody = (await viaOwnProject.json()) as {
      toolPicture: { id: string } | null;
    };
    expect(otherBody.toolPicture?.id).toBe(toolVisualId);
  });

  it('rejects incomplete tool, illustration and plan requests with 400 before calling the AI', async () => {
    sessionRef.current = makeSessionUser(ownerId);
    const toolMissingName = await visualsRoute.POST(
      request('POST', `/api/projects/${projectId}/visuals`, {
        action: 'tool_picture',
        toolKey: 'spanner',
      }),
      context({ id: projectId }),
    );
    expect(toolMissingName.status).toBe(400);

    const missingGuide = await visualsRoute.POST(
      request('POST', `/api/projects/${projectId}/visuals`, {
        action: 'plan',
      }),
      context({ id: projectId }),
    );
    expect(missingGuide.status).toBe(400);

    const missingStep = await visualsRoute.POST(
      request('POST', `/api/projects/${projectId}/visuals`, {
        action: 'illustrate',
        guideId,
      }),
      context({ id: projectId }),
    );
    expect(missingStep.status).toBe(400);

    const invalidBody = await visualsRoute.POST(
      new Request(`${ORIGIN}/api/projects/${projectId}/visuals`, {
        method: 'POST',
        headers: {
          Origin: ORIGIN,
          'Content-Type': 'application/json',
          'x-locale': 'en',
        },
        body: '{not json',
      }),
      context({ id: projectId }),
    );
    expect(invalidBody.status).toBe(400);
  });
});
