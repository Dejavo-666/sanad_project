import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  createChecklistGetRoute,
  createChecklistPutRoute,
  createProgressGetRoute,
  createProgressPutRoute,
} from '@/modules/guides/http';
import { getChecklist, getProgress } from '@/modules/guides/progress';
import { saveGuideVersion } from '@/modules/guides/service';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import {
  createProjectEventsGetRoute,
  createProjectEventsPostRoute,
} from '@/modules/projects/http';
import { createProject } from '@/modules/projects/service';
import type { SessionUser } from '@/server/auth';

const ORIGIN = 'http://localhost:3000';
const TEST_SECRET = 'sanad-workspace-senior-http-secret-0123456789';

function fixtureContent(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

function makeSessionUser(
  id: string,
  locale: 'en' | 'ar' = 'en',
): SessionUser {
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

async function seedUser(db: Db, locale: 'en' | 'ar' = 'en'): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Workspace HTTP User',
    email: `senior-workspace-http-${userId.slice(0, 8)}@example.com`,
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
  content: GuideContent,
  reason = 'first',
): Promise<{ id: string; version: number }> {
  const saved = await saveGuideVersion(projectId, content, reason, { db });
  return { id: saved.id, version: saved.version };
}

function jsonRequest(
  method: 'GET' | 'PUT' | 'POST',
  requestPath: string,
  body?: unknown,
  options: { origin?: string | null; rawBody?: string } = {},
): Request {
  const headers: Record<string, string> = {};
  if (options.origin !== null) {
    headers.Origin = options.origin ?? ORIGIN;
  }
  let requestBody: string | undefined;
  if (options.rawBody !== undefined) {
    headers['Content-Type'] = 'application/json';
    requestBody = options.rawBody;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    requestBody = JSON.stringify(body);
  }
  return new Request(`${ORIGIN}${requestPath}`, {
    method,
    headers,
    body: requestBody,
  });
}

function routeContext(id: string) {
  return { params: Promise.resolve({ id }) };
}

describe('senior workspace HTTP edge cases', () => {
  const originalEnv = {
    APP_URL: process.env.APP_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  };

  let db: Db;
  let userId: string;
  let otherUserId: string;
  let projectId: string;
  let guideId: string;

  beforeAll(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    resetEnvForTests();
    db = await createTestDb();
  });

  afterAll(() => {
    if (originalEnv.APP_URL === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = originalEnv.APP_URL;
    if (originalEnv.BETTER_AUTH_SECRET === undefined) {
      delete process.env.BETTER_AUTH_SECRET;
    } else {
      process.env.BETTER_AUTH_SECRET = originalEnv.BETTER_AUTH_SECRET;
    }
    resetEnvForTests();
  });

  beforeEach(async () => {
    userId = await seedUser(db);
    otherUserId = await seedUser(db, 'ar');
    projectId = await seedProject(db, userId);
    const saved = await seedGuide(db, projectId, fixtureContent());
    guideId = saved.id;
  });

  it('requires a signed-in user on progress, checklist and stopped event routes', async () => {
    const getProgressRoute = createProgressGetRoute({
      db,
      getSession: async () => null,
    });
    const putProgressRoute = createProgressPutRoute({
      db,
      getSession: async () => null,
    });
    const getChecklistRoute = createChecklistGetRoute({
      db,
      getSession: async () => null,
    });
    const putChecklistRoute = createChecklistPutRoute({
      db,
      getSession: async () => null,
    });
    const postEventRoute = createProjectEventsPostRoute({
      db,
      getSession: async () => null,
    });
    const progressPath = `/api/projects/${projectId}/progress`;
    const checklistPath = `/api/projects/${projectId}/checklist`;
    const eventsPath = `/api/projects/${projectId}/events`;

    const responses = await Promise.all([
      getProgressRoute(
        jsonRequest('GET', progressPath, undefined, { origin: null }),
        routeContext(projectId),
      ),
      putProgressRoute(
        jsonRequest('PUT', progressPath, {
          guideId,
          stepKey: fixtureContent().steps[0]!.key,
          status: 'doing',
        }),
        routeContext(projectId),
      ),
      getChecklistRoute(
        jsonRequest('GET', checklistPath, undefined, { origin: null }),
        routeContext(projectId),
      ),
      putChecklistRoute(
        jsonRequest('PUT', checklistPath, {
          guideId,
          kind: 'tool',
          itemKey: 'adjustable_spanner',
          checked: true,
        }),
        routeContext(projectId),
      ),
      postEventRoute(
        jsonRequest('POST', eventsPath, { type: 'stopped' }),
        routeContext(projectId),
      ),
    ]);
    for (const response of responses) {
      expect(response.status).toBe(401);
    }
  });

  it('rejects mutations from another origin or without same-origin protection', async () => {
    const putProgressRoute = createProgressPutRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const putChecklistRoute = createChecklistPutRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const postEventRoute = createProjectEventsPostRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const content = fixtureContent();

    const evilProgress = await putProgressRoute(
      jsonRequest(
        'PUT',
        `/api/projects/${projectId}/progress`,
        {
          guideId,
          stepKey: content.steps[0]!.key,
          status: 'doing',
        },
        { origin: 'http://evil.example' },
      ),
      routeContext(projectId),
    );
    expect(evilProgress.status).toBe(403);

    const noOriginProgress = await putProgressRoute(
      jsonRequest(
        'PUT',
        `/api/projects/${projectId}/progress`,
        {
          guideId,
          stepKey: content.steps[0]!.key,
          status: 'doing',
        },
        { origin: null },
      ),
      routeContext(projectId),
    );
    expect(noOriginProgress.status).toBe(403);

    const evilChecklist = await putChecklistRoute(
      jsonRequest(
        'PUT',
        `/api/projects/${projectId}/checklist`,
        {
          guideId,
          kind: 'tool',
          itemKey: 'adjustable_spanner',
          checked: true,
        },
        { origin: 'http://evil.example' },
      ),
      routeContext(projectId),
    );
    expect(evilChecklist.status).toBe(403);

    const evilEvent = await postEventRoute(
      jsonRequest(
        'POST',
        `/api/projects/${projectId}/events`,
        { type: 'stopped' },
        { origin: 'http://evil.example' },
      ),
      routeContext(projectId),
    );
    expect(evilEvent.status).toBe(403);
  });

  it('answers 404 for another user on all progress, checklist and event routes', async () => {
    const other = makeSessionUser(otherUserId, 'ar');
    const getProgressRoute = createProgressGetRoute({
      db,
      getSession: async () => other,
    });
    const putProgressRoute = createProgressPutRoute({
      db,
      getSession: async () => other,
    });
    const getChecklistRoute = createChecklistGetRoute({
      db,
      getSession: async () => other,
    });
    const putChecklistRoute = createChecklistPutRoute({
      db,
      getSession: async () => other,
    });
    const getEventsRoute = createProjectEventsGetRoute({
      db,
      getSession: async () => other,
    });
    const postEventRoute = createProjectEventsPostRoute({
      db,
      getSession: async () => other,
    });
    const content = fixtureContent();
    const progressPath = `/api/projects/${projectId}/progress`;
    const checklistPath = `/api/projects/${projectId}/checklist`;
    const eventsPath = `/api/projects/${projectId}/events`;

    const responses = await Promise.all([
      getProgressRoute(
        jsonRequest('GET', progressPath, undefined, { origin: null }),
        routeContext(projectId),
      ),
      putProgressRoute(
        jsonRequest('PUT', progressPath, {
          guideId,
          stepKey: content.steps[0]!.key,
          status: 'doing',
        }),
        routeContext(projectId),
      ),
      getChecklistRoute(
        jsonRequest('GET', checklistPath, undefined, { origin: null }),
        routeContext(projectId),
      ),
      putChecklistRoute(
        jsonRequest('PUT', checklistPath, {
          guideId,
          kind: 'tool',
          itemKey: content.tools[0]!.key,
          checked: true,
        }),
        routeContext(projectId),
      ),
      getEventsRoute(
        jsonRequest('GET', eventsPath, undefined, { origin: null }),
        routeContext(projectId),
      ),
      postEventRoute(
        jsonRequest('POST', eventsPath, { type: 'stopped' }),
        routeContext(projectId),
      ),
    ]);
    for (const response of responses) {
      expect(response.status).toBe(404);
    }

    const progressRows = await db
      .select()
      .from(schema.guideProgress)
      .where(eq(schema.guideProgress.projectId, projectId));
    expect(progressRows).toHaveLength(0);
    const checklistRows = await db
      .select()
      .from(schema.checklistItems)
      .where(eq(schema.checklistItems.projectId, projectId));
    expect(checklistRows).toHaveLength(0);
  });

  it('returns 404 for missing project ids and blank route params across new routes', async () => {
    const session = makeSessionUser(userId);
    const getProgressRoute = createProgressGetRoute({
      db,
      getSession: async () => session,
    });
    const putProgressRoute = createProgressPutRoute({
      db,
      getSession: async () => session,
    });
    const getChecklistRoute = createChecklistGetRoute({
      db,
      getSession: async () => session,
    });
    const putChecklistRoute = createChecklistPutRoute({
      db,
      getSession: async () => session,
    });
    const postEventRoute = createProjectEventsPostRoute({
      db,
      getSession: async () => session,
    });
    const missingId = crypto.randomUUID();
    const content = fixtureContent();

    const responses = await Promise.all([
      getProgressRoute(
        jsonRequest('GET', `/api/projects/${missingId}/progress`, undefined, {
          origin: null,
        }),
        routeContext(missingId),
      ),
      putProgressRoute(
        jsonRequest('PUT', `/api/projects/${missingId}/progress`, {
          guideId,
          stepKey: content.steps[0]!.key,
          status: 'doing',
        }),
        routeContext(missingId),
      ),
      getChecklistRoute(
        jsonRequest('GET', `/api/projects/${missingId}/checklist`, undefined, {
          origin: null,
        }),
        routeContext(missingId),
      ),
      putChecklistRoute(
        jsonRequest('PUT', `/api/projects/${missingId}/checklist`, {
          guideId,
          kind: 'tool',
          itemKey: 'adjustable_spanner',
          checked: true,
        }),
        routeContext(missingId),
      ),
      postEventRoute(
        jsonRequest('POST', `/api/projects/${missingId}/events`, {
          type: 'stopped',
        }),
        routeContext(missingId),
      ),
      putProgressRoute(
        jsonRequest('PUT', '/api/projects//progress', {
          guideId,
          stepKey: content.steps[0]!.key,
          status: 'doing',
        }),
        routeContext('   '),
      ),
    ]);
    for (const response of responses) {
      expect(response.status).toBe(404);
    }
  });

  it('returns 400 for malformed progress bodies and never stores them', async () => {
    const putRoute = createProgressPutRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const content = fixtureContent();
    const progressPath = `/api/projects/${projectId}/progress`;
    const valid = {
      guideId,
      stepKey: content.steps[0]!.key,
      status: 'doing',
    };

    const requests: Request[] = [
      jsonRequest('PUT', progressPath, { ...valid, unexpected: true }),
      jsonRequest('PUT', progressPath, { ...valid, status: 'finished' }),
      jsonRequest('PUT', progressPath, { ...valid, note: 'a'.repeat(5001) }),
      jsonRequest('PUT', progressPath, { ...valid, note: 'a'.repeat(100_000) }),
      jsonRequest('PUT', progressPath, { ...valid, guideId: 42 }),
      jsonRequest('PUT', progressPath, { ...valid, stepKey: null }),
      jsonRequest('PUT', progressPath, undefined, {
        rawBody: '{"guideId":',
      }),
    ];

    for (const request of requests) {
      const response = await putRoute(request, routeContext(projectId));
      expect(response.status).toBe(400);
    }

    const rows = await db
      .select()
      .from(schema.guideProgress)
      .where(eq(schema.guideProgress.projectId, projectId));
    expect(rows).toHaveLength(0);
  });

  it('accepts a 5000-character note over HTTP and returns it unchanged', async () => {
    const putRoute = createProgressPutRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const content = fixtureContent();
    const note = 'a'.repeat(5000);
    const response = await putRoute(
      jsonRequest('PUT', `/api/projects/${projectId}/progress`, {
        guideId,
        stepKey: content.steps[0]!.key,
        status: 'doing',
        note,
      }),
      routeContext(projectId),
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as { step?: { note?: string | null } };
    expect(body.step?.note).toBe(note);
  });

  it('returns 400 for invalid checklist bodies', async () => {
    const putRoute = createChecklistPutRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const content = fixtureContent();
    const checklistPath = `/api/projects/${projectId}/checklist`;
    const valid = {
      guideId,
      kind: 'tool',
      itemKey: content.tools[0]!.key,
      checked: true,
    };

    const requests: Request[] = [
      jsonRequest('PUT', checklistPath, { ...valid, kind: 'other' }),
      jsonRequest('PUT', checklistPath, { ...valid, checked: 'yes' }),
      jsonRequest('PUT', checklistPath, {
        ...valid,
        itemKey: 'x'.repeat(201),
      }),
      jsonRequest('PUT', checklistPath, { ...valid, itemKey: '   ' }),
      jsonRequest('PUT', checklistPath, { ...valid, extra: true }),
      jsonRequest('PUT', checklistPath, { ...valid, guideId: 42 }),
    ];
    for (const request of requests) {
      const response = await putRoute(request, routeContext(projectId));
      expect(response.status).toBe(400);
    }

    const rows = await db
      .select()
      .from(schema.checklistItems)
      .where(eq(schema.checklistItems.projectId, projectId));
    expect(rows).toHaveLength(0);
  });

  it('returns 404 for unknown guides, unknown steps and guides from another project', async () => {
    const session = makeSessionUser(userId);
    const getProgressRoute = createProgressGetRoute({
      db,
      getSession: async () => session,
    });
    const putProgressRoute = createProgressPutRoute({
      db,
      getSession: async () => session,
    });
    const putChecklistRoute = createChecklistPutRoute({
      db,
      getSession: async () => session,
    });
    const content = fixtureContent();
    const otherProjectId = await seedProject(db, userId);
    const otherGuide = await seedGuide(db, otherProjectId, content);

    const unknownGuide = await putProgressRoute(
      jsonRequest('PUT', `/api/projects/${projectId}/progress`, {
        guideId: crypto.randomUUID(),
        stepKey: content.steps[0]!.key,
        status: 'doing',
      }),
      routeContext(projectId),
    );
    expect(unknownGuide.status).toBe(404);

    const unknownStep = await putProgressRoute(
      jsonRequest('PUT', `/api/projects/${projectId}/progress`, {
        guideId,
        stepKey: 'step-that-does-not-exist',
        status: 'doing',
      }),
      routeContext(projectId),
    );
    expect(unknownStep.status).toBe(404);

    const otherProjectGuide = await putProgressRoute(
      jsonRequest('PUT', `/api/projects/${projectId}/progress`, {
        guideId: otherGuide.id,
        stepKey: content.steps[0]!.key,
        status: 'doing',
      }),
      routeContext(projectId),
    );
    expect(otherProjectGuide.status).toBe(404);

    const otherProjectChecklist = await putChecklistRoute(
      jsonRequest('PUT', `/api/projects/${projectId}/checklist`, {
        guideId: otherGuide.id,
        kind: 'tool',
        itemKey: content.tools[0]!.key,
        checked: true,
      }),
      routeContext(projectId),
    );
    expect(otherProjectChecklist.status).toBe(404);

    const unknownQueryGuide = await getProgressRoute(
      jsonRequest(
        'GET',
        `/api/projects/${projectId}/progress?guideId=${crypto.randomUUID()}`,
        undefined,
        { origin: null },
      ),
      routeContext(projectId),
    );
    expect(unknownQueryGuide.status).toBe(404);
  });

  it('stores checklist ticks through the routes, returns the full checklist and ignores an older client stamp', async () => {
    const session = makeSessionUser(userId);
    const putRoute = createChecklistPutRoute({
      db,
      getSession: async () => session,
    });
    const getRoute = createChecklistGetRoute({
      db,
      getSession: async () => session,
    });
    const content = fixtureContent();
    const itemKey = content.tools[0]!.key;
    const checklistPath = `/api/projects/${projectId}/checklist`;

    const first = await putRoute(
      jsonRequest('PUT', checklistPath, {
        guideId,
        kind: 'tool',
        itemKey,
        checked: true,
      }),
      routeContext(projectId),
    );
    expect(first.status).toBe(200);
    const firstBody = (await first.json()) as {
      item?: { itemKey?: string; checked?: boolean; guideId?: string | null };
      checklist?: Array<{ itemKey: string; checked: boolean }>;
      ignored?: boolean;
    };
    expect(firstBody.item?.itemKey).toBe(itemKey);
    expect(firstBody.item?.checked).toBe(true);
    expect(
      firstBody.checklist?.some(
        (item) => item.itemKey === itemKey && item.checked === true,
      ),
    ).toBe(true);

    const repeated = await putRoute(
      jsonRequest('PUT', checklistPath, {
        guideId,
        kind: 'tool',
        itemKey,
        checked: true,
      }),
      routeContext(projectId),
    );
    expect(repeated.status).toBe(200);
    const rows = await db
      .select()
      .from(schema.checklistItems)
      .where(
        and(
          eq(schema.checklistItems.projectId, projectId),
          eq(schema.checklistItems.kind, 'tool'),
          eq(schema.checklistItems.itemKey, itemKey),
        ),
      );
    expect(rows).toHaveLength(1);

    const stale = await putRoute(
      jsonRequest('PUT', checklistPath, {
        guideId,
        kind: 'tool',
        itemKey,
        checked: false,
        clientUpdatedAt: '2020-01-01T00:00:00.000Z',
      }),
      routeContext(projectId),
    );
    expect(stale.status).toBe(200);
    const staleBody = (await stale.json()) as { ignored?: boolean };
    expect(staleBody.ignored).toBe(true);

    const read = await getRoute(
      jsonRequest('GET', checklistPath, undefined, { origin: null }),
      routeContext(projectId),
    );
    expect(read.status).toBe(200);
    const readBody = (await read.json()) as {
      checklist?: Array<{ itemKey: string; checked: boolean }>;
    };
    expect(
      readBody.checklist?.find((item) => item.itemKey === itemKey)?.checked,
    ).toBe(true);
  });

  it('requires confirmation for open earlier steps and refuses make-safe skips through routes', async () => {
    const putRoute = createProgressPutRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const content = fixtureContent();
    const first = content.steps[0]!;
    const second = content.steps[1]!;
    const progressPath = `/api/projects/${projectId}/progress`;

    const skipMakeSafe = await putRoute(
      jsonRequest('PUT', progressPath, {
        guideId,
        stepKey: first.key,
        status: 'skipped',
      }),
      routeContext(projectId),
    );
    expect(skipMakeSafe.status).toBe(409);
    const skipBody = (await skipMakeSafe.json()) as {
      error?: { details?: { code?: string } };
    };
    expect(skipBody.error?.details?.code).toBe('make_safe_cannot_be_skipped');

    const confirmLater = await putRoute(
      jsonRequest('PUT', progressPath, {
        guideId,
        stepKey: second.key,
        status: 'done',
        confirmOpenEarlier: true,
      }),
      routeContext(projectId),
    );
    expect(confirmLater.status).toBe(409);
    const confirmBody = (await confirmLater.json()) as {
      error?: { details?: { code?: string } };
    };
    expect(confirmBody.error?.details?.code).toBe('make_safe_step_open');

    const makeSafeDone = await putRoute(
      jsonRequest('PUT', progressPath, {
        guideId,
        stepKey: first.key,
        status: 'done',
      }),
      routeContext(projectId),
    );
    expect(makeSafeDone.status).toBe(200);

    const laterDone = await putRoute(
      jsonRequest('PUT', progressPath, {
        guideId,
        stepKey: second.key,
        status: 'done',
      }),
      routeContext(projectId),
    );
    expect(laterDone.status).toBe(200);
    const laterBody = (await laterDone.json()) as {
      step?: { status?: string };
    };
    expect(laterBody.step?.status).toBe('done');

    const confirmContent = fixtureContent();
    confirmContent.steps[0]!.kind = 'work';
    const confirmProject = await seedProject(db, userId);
    const confirmGuide = await seedGuide(db, confirmProject, confirmContent);
    const confirmProgressPath = `/api/projects/${confirmProject}/progress`;

    const earlyDone = await putRoute(
      jsonRequest('PUT', confirmProgressPath, {
        guideId: confirmGuide.id,
        stepKey: confirmContent.steps[1]!.key,
        status: 'done',
      }),
      routeContext(confirmProject),
    );
    expect(earlyDone.status).toBe(409);
    const earlyBody = (await earlyDone.json()) as {
      error?: { details?: { code?: string } };
    };
    expect(earlyBody.error?.details?.code).toBe('earlier_steps_open');

    const confirmed = await putRoute(
      jsonRequest('PUT', confirmProgressPath, {
        guideId: confirmGuide.id,
        stepKey: confirmContent.steps[1]!.key,
        status: 'done',
        confirmOpenEarlier: true,
      }),
      routeContext(confirmProject),
    );
    expect(confirmed.status).toBe(200);
  });

  it('records stopped events through the route and rejects other event types', async () => {
    const session = makeSessionUser(userId);
    const postRoute = createProjectEventsPostRoute({
      db,
      getSession: async () => session,
    });
    const getRoute = createProjectEventsGetRoute({
      db,
      getSession: async () => session,
    });
    const content = fixtureContent();
    const eventsPath = `/api/projects/${projectId}/events`;
    const stepKey = content.steps[0]!.key;

    const posted = await postRoute(
      jsonRequest('POST', eventsPath, {
        type: 'stopped',
        guideId,
        stepKey,
        reason: 'Water will not stop',
      }),
      routeContext(projectId),
    );
    expect(posted.status).toBe(200);
    expect(await posted.json()).toEqual({ ok: true, type: 'stopped' });

    const read = await getRoute(
      jsonRequest('GET', eventsPath, undefined, { origin: null }),
      routeContext(projectId),
    );
    expect(read.status).toBe(200);
    const readBody = (await read.json()) as {
      events?: Array<{ type: string; data?: Record<string, unknown> }>;
    };
    const stopped = readBody.events?.find((event) => event.type === 'stopped');
    expect(stopped?.data).toMatchObject({
      guideId,
      stepKey,
      reason: 'Water will not stop',
    });

    const otherType = await postRoute(
      jsonRequest('POST', eventsPath, { type: 'created' }),
      routeContext(projectId),
    );
    expect(otherType.status).toBe(400);

    const extraField = await postRoute(
      jsonRequest('POST', eventsPath, { type: 'stopped', extra: true }),
      routeContext(projectId),
    );
    expect(extraField.status).toBe(400);
  });

  it('rejects progress updates on an old guide version', async () => {
    const content = fixtureContent();
    const first = content.steps[0]!;
    const putRoute = createProgressPutRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const oldGuideId = guideId;
    const v2 = await seedGuide(db, projectId, content, 'second');
    expect(v2.version).toBe(2);

    const response = await putRoute(
      jsonRequest('PUT', `/api/projects/${projectId}/progress`, {
        guideId: oldGuideId,
        stepKey: first.key,
        status: 'done',
      }),
      routeContext(projectId),
    );
    expect(response.status).toBeGreaterThanOrEqual(400);

    const oldProgress = await getProgress(projectId, {
      db,
      guideId: oldGuideId,
    });
    expect(oldProgress.byStepKey[first.key]?.status).toBe('todo');
    const activeProgress = await getProgress(projectId, { db, guideId: v2.id });
    expect(activeProgress.byStepKey[first.key]?.status).toBe('todo');
  });

  it('rejects checklist updates on an old guide version', async () => {
    const content = fixtureContent();
    const itemKey = content.tools[0]!.key;
    const putRoute = createChecklistPutRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const oldGuideId = guideId;
    const v2 = await seedGuide(db, projectId, content, 'second');
    expect(v2.version).toBe(2);

    const response = await putRoute(
      jsonRequest('PUT', `/api/projects/${projectId}/checklist`, {
        guideId: oldGuideId,
        kind: 'tool',
        itemKey,
        checked: true,
      }),
      routeContext(projectId),
    );
    expect(response.status).toBeGreaterThanOrEqual(400);

    const checklist = await getChecklist(projectId, { db });
    expect(
      checklist.some(
        (item) =>
          item.guideId === oldGuideId &&
          item.kind === 'tool' &&
          item.itemKey === itemKey &&
          item.checked,
      ),
    ).toBe(false);
  });

  it('keeps the newest-change guard over HTTP for an older client stamp', async () => {
    const session = makeSessionUser(userId);
    const putRoute = createProgressPutRoute({
      db,
      getSession: async () => session,
    });
    const getRoute = createProgressGetRoute({
      db,
      getSession: async () => session,
    });
    const content = fixtureContent();
    const stepKey = content.steps[0]!.key;
    const progressPath = `/api/projects/${projectId}/progress`;

    const saved = await putRoute(
      jsonRequest('PUT', progressPath, {
        guideId,
        stepKey,
        status: 'done',
        note: 'Valve closed and tap drained',
      }),
      routeContext(projectId),
    );
    expect(saved.status).toBe(200);

    const stale = await putRoute(
      jsonRequest('PUT', progressPath, {
        guideId,
        stepKey,
        status: 'doing',
        note: 'Stale offline change',
        clientUpdatedAt: '2020-01-01T00:00:00.000Z',
      }),
      routeContext(projectId),
    );
    expect(stale.status).toBe(200);
    const staleBody = (await stale.json()) as {
      ignored?: boolean;
      step?: { status?: string; note?: string | null };
    };
    expect(staleBody.ignored).toBe(true);
    expect(staleBody.step?.status).toBe('done');
    expect(staleBody.step?.note).toBe('Valve closed and tap drained');

    const read = await getRoute(
      jsonRequest(
        'GET',
        `${progressPath}?guideId=${encodeURIComponent(guideId)}`,
        undefined,
        { origin: null },
      ),
      routeContext(projectId),
    );
    expect(read.status).toBe(200);
    const readBody = (await read.json()) as {
      statuses?: Record<string, string>;
    };
    expect(readBody.statuses?.[stepKey]).toBe('done');
  });

  it('rejects an empty or repeated guideId query parameter', async () => {
    const getRoute = createProgressGetRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const empty = await getRoute(
      jsonRequest(
        'GET',
        `/api/projects/${projectId}/progress?guideId=`,
        undefined,
        { origin: null },
      ),
      routeContext(projectId),
    );
    expect(empty.status).toBe(400);

    const repeated = await getRoute(
      jsonRequest(
        'GET',
        `/api/projects/${projectId}/progress?guideId=${guideId}&guideId=${guideId}`,
        undefined,
        { origin: null },
      ),
      routeContext(projectId),
    );
    expect(repeated.status).toBe(400);
  });
});
