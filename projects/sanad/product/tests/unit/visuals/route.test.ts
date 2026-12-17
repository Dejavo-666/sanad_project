import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { saveGuideVersion } from '@/modules/guides/service';
import { guideContentSchema } from '@/modules/guides/types';
import { createProject } from '@/modules/projects/service';
import type { SessionUser } from '@/server/auth';
import {
  resetStorageForTests,
  setStorageForTests,
  type Storage,
} from '@/server/storage';
import fs from 'node:fs';
import path from 'node:path';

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
import * as uploadRoute from '@/app/api/uploads/[id]/route';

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
  method: 'GET' | 'POST',
  requestPath: string,
  body?: unknown,
): Request {
  const headers: Record<string, string> = {
    Origin: ORIGIN,
    'Content-Type': 'application/json',
    'x-locale': 'en',
  };
  return new Request(`${ORIGIN}${requestPath}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function context(params: Record<string, string>) {
  return { params: Promise.resolve(params) };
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
      throw new Error('missing');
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

async function seedUser(db: Db): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Visuals Route User',
    email: `visuals-route-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale: 'en',
    units: 'metric',
    experience: 'beginner',
  });
  return userId;
}

describe('visuals HTTP route and picture access', () => {
  const originalAppUrl = process.env.APP_URL;
  const originalSecret = process.env.BETTER_AUTH_SECRET;
  let db: Db;
  let storage: MemoryStorage;
  let ownerId: string;
  let otherId: string;
  let projectId: string;
  let guideId: string;
  let stepKey: string;

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET =
      'sanad-visuals-route-test-secret-0123456789abcd';
    resetEnvForTests();
    dbRef.current = await createTestDb();
    sessionRef.current = null;
    storage = new MemoryStorage();
    setStorageForTests(storage);
    db = dbRef.current;
    ownerId = await seedUser(db);
    otherId = await seedUser(db);
    const project = await createProject(
      ownerId,
      {
        goal: 'Replace the leaking kitchen tap cartridge under the sink',
        kind: 'repair',
        categorySlug: 'plumbing',
      },
      { db },
    );
    projectId = project.id;
    const raw = fs.readFileSync(
      path.join(process.cwd(), 'tests', 'fixtures', 'guides', 'plumbing.en.json'),
      'utf8',
    );
    const content = guideContentSchema.parse(JSON.parse(raw) as unknown);
    const guide = await saveGuideVersion(projectId, content, 'test', { db });
    guideId = guide.id;
    stepKey = content.steps[0]!.key;
  });

  afterEach(() => {
    sessionRef.current = null;
    resetStorageForTests();
    if (originalAppUrl === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = originalAppUrl;
    if (originalSecret === undefined) delete process.env.BETTER_AUTH_SECRET;
    else process.env.BETTER_AUTH_SECRET = originalSecret;
    resetEnvForTests();
  });

  it('requires sign-in and returns 404 when another user asks for project pictures', async () => {
    const visualId = crypto.randomUUID();
    await db.insert(schema.visuals).values({
      id: visualId,
      projectId,
      guideId,
      stepKey,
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

    sessionRef.current = null;
    const signedOut = await visualsRoute.GET(
      request('GET', `/api/projects/${projectId}/visuals`),
      context({ id: projectId }),
    );
    expect(signedOut.status).toBe(401);

    sessionRef.current = makeSessionUser(otherId);
    const other = await visualsRoute.GET(
      request('GET', `/api/projects/${projectId}/visuals?guideId=${guideId}&stepKey=${stepKey}`),
      context({ id: projectId }),
    );
    expect(other.status).toBe(404);

    const otherHide = await visualsRoute.POST(
      request('POST', `/api/projects/${projectId}/visuals`, {
        action: 'hide_mark',
        visualId,
        markIndex: 0,
      }),
      context({ id: projectId }),
    );
    expect(otherHide.status).toBe(404);

    sessionRef.current = makeSessionUser(ownerId);
    const mine = await visualsRoute.GET(
      request('GET', `/api/projects/${projectId}/visuals?guideId=${guideId}&stepKey=${stepKey}`),
      context({ id: projectId }),
    );
    expect(mine.status).toBe(200);
    const payload = (await mine.json()) as {
      visuals: Array<{ id: string; kind: string }>;
    };
    expect(payload.visuals).toHaveLength(1);
    expect(payload.visuals[0]?.id).toBe(visualId);
    expect(payload.visuals[0]?.kind).toBe('diagram');
  });

  it('lets another user read a shared tool illustration but not a project photo', async () => {
    const sharedUploadId = crypto.randomUUID();
    const privateUploadId = crypto.randomUUID();
    for (const [id, owner] of [
      [sharedUploadId, ownerId],
      [privateUploadId, ownerId],
    ] as const) {
      const storageKey = `${owner}/${id}/file.png`;
      await storage.put(storageKey, Buffer.from('png-bytes'), 'image/png');
      await db.insert(schema.uploads).values({
        id,
        userId: owner,
        kind: 'image',
        mime: 'image/png',
        size: 9,
        storageKey,
        originalName: `${id}.png`,
        sha256: id,
      });
    }
    await db.insert(schema.visuals).values([
      {
        id: crypto.randomUUID(),
        projectId: null,
        guideId: null,
        stepKey: null,
        kind: 'illustration',
        uploadId: sharedUploadId,
        spec: { brief: 'A spanner by itself.', alt: 'Spanner' },
        label: 'Adjustable spanner',
        nameKey: 'tool:spanner|adjustable spanner',
        status: 'ready',
      },
      {
        id: crypto.randomUUID(),
        projectId,
        guideId,
        stepKey,
        kind: 'annotated_photo',
        uploadId: privateUploadId,
        spec: {
          marks: [{ label: 'Valve', box: [100, 100, 400, 400], kind: 'part' }],
        },
        status: 'ready',
      },
    ]);

    sessionRef.current = makeSessionUser(otherId);
    const shared = await uploadRoute.GET(
      request('GET', `/api/uploads/${sharedUploadId}`),
      context({ id: sharedUploadId }),
    );
    expect(shared.status).toBe(200);
    expect(Buffer.from(await shared.arrayBuffer()).toString()).toBe('png-bytes');

    const privateFile = await uploadRoute.GET(
      request('GET', `/api/uploads/${privateUploadId}`),
      context({ id: privateUploadId }),
    );
    expect(privateFile.status).toBe(404);
  });
});
