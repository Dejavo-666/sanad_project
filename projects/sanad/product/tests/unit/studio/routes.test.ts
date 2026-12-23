import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import type { SessionUser } from '@/server/auth';

const ORIGIN = 'http://localhost:3000';
const dbRef = vi.hoisted(() => ({ current: null as Db | null }));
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

import * as overviewRoute from '@/app/api/admin/overview/route';
import * as settingsRoute from '@/app/api/admin/settings/route';
import * as usersRoute from '@/app/api/admin/users/route';
import * as usageRoute from '@/app/api/admin/usage/route';
import * as plansRoute from '@/app/api/admin/plans/route';
import * as domainsRoute from '@/app/api/admin/domains/route';
import * as sourcesRoute from '@/app/api/admin/sources/route';
import * as regionalRoute from '@/app/api/admin/regional/route';
import * as lessonPicturesRoute from '@/app/api/admin/lesson-pictures/route';
import * as pictureImportRoute from '@/app/api/admin/lesson-pictures/import/route';
import * as contentRoute from '@/app/api/admin/content/route';
import * as contentLessonsRoute from '@/app/api/admin/content/lessons/route';
import * as contentFixesRoute from '@/app/api/admin/content/fixes/route';
import * as pieceDetailRoute from '@/app/api/admin/content/[id]/route';
import * as fixDetailRoute from '@/app/api/admin/content/fixes/[id]/route';
import * as lessonEditorRoute from '@/app/api/admin/lessons/[slug]/route';
import * as lessonVersionsRoute from '@/app/api/admin/lessons/[slug]/versions/route';
import * as reviewsRoute from '@/app/api/admin/reviews/route';
import * as reviewDetailRoute from '@/app/api/admin/reviews/[id]/route';
import * as moderationCasesRoute from '@/app/api/admin/moderation/cases/route';

type RouteHandler = (
  req: Request,
  context?: { params?: Promise<Record<string, string>> },
) => Promise<Response>;

type GetRoute = {
  name: string;
  handler: RouteHandler;
  adminOnly: boolean;
  params?: Record<string, string>;
};

async function seedUser(
  db: Db,
  role: 'user' | 'reviewer' | 'admin',
  email: string,
  name: string,
): Promise<SessionUser> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.user).values({
    id,
    name,
    email,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role,
    country: 'JO',
    locale: 'en',
    planId: 'free',
    adultConfirmedAt: now,
    onboardedAt: now,
  });
  return {
    id,
    email,
    name,
    role,
    locale: 'en',
    profile: {
      userId: id,
      role,
      country: 'JO',
      locale: 'en',
      planId: 'free',
    } as SessionUser['profile'],
  };
}

function getRequest(path: string): Request {
  return new Request(`${ORIGIN}${path}`, {
    method: 'GET',
    headers: { 'x-locale': 'en' },
  });
}

describe('admin API route permissions and privacy', () => {
  const originalEnv = {
    APP_URL: process.env.APP_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  };
  let db: Db;
  let user: SessionUser;
  let reviewer: SessionUser;
  let admin: SessionUser;
  let pieceId: string;
  let lessonSlug: string;
  const secrets = [
    'PRIVATE_PROJECT_TITLE_WORD',
    'PRIVATE_PROJECT_GOAL_WORD',
    'PRIVATE_CONVERSATION_TITLE_WORD',
    'PRIVATE_MESSAGE_WORD',
    'PRIVATE_DOCUMENT_WORD',
    'PRIVATE_RECORD_WORD',
  ];

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET = 'sanad-studio-routes-test-secret-0123456789';
    resetEnvForTests();
    db = await createTestDb();
    dbRef.current = db;
    sessionRef.current = null;
    user = await seedUser(db, 'user', 'user@example.com', 'Normal User');
    reviewer = await seedUser(
      db,
      'reviewer',
      'reviewer@example.com',
      'Huda Reviewer',
    );
    admin = await seedUser(db, 'admin', 'admin@example.com', 'Laila Admin');

    pieceId = crypto.randomUUID();
    await db.insert(schema.studioPieces).values({
      id: pieceId,
      kind: 'tool_guide',
      categorySlug: 'plumbing',
      level: 1,
      slug: `studio-test-${pieceId.slice(0, 8)}`,
      riskLevel: 'low',
      status: 'review',
      trust: 'general_ai',
      brief: {
        title: { en: 'Check tap washer', ar: 'افحص حشوة الحنفية' },
        objectives: { en: ['Check', 'Refit'], ar: ['افحص', 'أعد'] },
        languageFirst: 'en',
        documentIds: [],
      },
    });
    const [lesson] = await db
      .select({ slug: schema.lessons.slug })
      .from(schema.lessons)
      .limit(1);
    lessonSlug = lesson?.slug ?? 'missing-lesson';

    const projectId = crypto.randomUUID();
    await db.insert(schema.projects).values({
      id: projectId,
      userId: user.id,
      title: 'PRIVATE_PROJECT_TITLE_WORD',
      goal: 'PRIVATE_PROJECT_GOAL_WORD',
      categorySlug: 'plumbing',
      kind: 'repair',
      status: 'active',
    });
    const conversationId = crypto.randomUUID();
    await db.insert(schema.conversations).values({
      id: conversationId,
      userId: user.id,
      title: 'PRIVATE_CONVERSATION_TITLE_WORD',
    });
    await db.insert(schema.messages).values({
      id: crypto.randomUUID(),
      conversationId,
      role: 'user',
      content: { text: 'PRIVATE_MESSAGE_WORD' },
      uploadIds: [],
    });
    await db.insert(schema.documents).values({
      id: crypto.randomUUID(),
      ownerId: user.id,
      title: 'PRIVATE_DOCUMENT_WORD',
      sourceType: 'user',
      sourceUrl: null,
      status: 'ready',
    });
    await db.insert(schema.projectRecords).values({
      id: crypto.randomUUID(),
      projectId,
      userId: user.id,
      summary: { summary: 'PRIVATE_RECORD_WORD' },
    });
  });

  afterEach(() => {
    dbRef.current = null;
    sessionRef.current = null;
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  function routes(): GetRoute[] {
    const lessonCtx = { slug: lessonSlug };
    return [
      { name: 'overview', handler: overviewRoute.GET, adminOnly: true },
      { name: 'settings', handler: settingsRoute.GET, adminOnly: true },
      { name: 'users', handler: usersRoute.GET, adminOnly: true },
      { name: 'usage', handler: usageRoute.GET, adminOnly: true },
      { name: 'plans', handler: plansRoute.GET, adminOnly: true },
      { name: 'domains', handler: domainsRoute.GET, adminOnly: true },
      { name: 'sources', handler: sourcesRoute.GET, adminOnly: true },
      { name: 'regional', handler: regionalRoute.GET, adminOnly: true },
      { name: 'lesson-pictures', handler: lessonPicturesRoute.GET, adminOnly: true },
      { name: 'picture-import', handler: pictureImportRoute.GET, adminOnly: true },
      { name: 'lessons-editor', handler: lessonEditorRoute.GET, adminOnly: true, params: lessonCtx },
      { name: 'lesson-versions', handler: lessonVersionsRoute.GET, adminOnly: true, params: lessonCtx },
      { name: 'content', handler: contentRoute.GET, adminOnly: false },
      { name: 'content-lessons', handler: contentLessonsRoute.GET, adminOnly: false },
      { name: 'content-fixes', handler: contentFixesRoute.GET, adminOnly: false },
      {
        name: 'piece-detail',
        handler: pieceDetailRoute.GET,
        adminOnly: false,
        params: { id: pieceId },
      },
      {
        name: 'fix-detail',
        handler: fixDetailRoute.GET,
        adminOnly: false,
        params: { id: crypto.randomUUID() },
      },
      { name: 'reviews', handler: reviewsRoute.GET, adminOnly: false },
      {
        name: 'review-detail',
        handler: reviewDetailRoute.GET,
        adminOnly: false,
        params: { id: crypto.randomUUID() },
      },
      { name: 'moderation-cases', handler: moderationCasesRoute.GET, adminOnly: false },
    ];
  }

  async function callRoute(route: GetRoute): Promise<Response> {
    const context = route.params
      ? { params: Promise.resolve(route.params) }
      : undefined;
    return route.handler(getRequest(`/api/admin/${route.name}`), context);
  }

  it('refuses nobody with 401, users with 403, and reviewers on admin-only routes with 403', async () => {
    for (const route of routes()) {
      sessionRef.current = null;
      const nobody = await callRoute(route);
      expect(nobody.status, `${route.name} nobody`).toBe(401);
      sessionRef.current = user;
      const normal = await callRoute(route);
      expect(normal.status, `${route.name} user`).toBe(403);
    }
    sessionRef.current = reviewer;
    for (const route of routes().filter((item) => item.adminOnly)) {
      const response = await callRoute(route);
      expect(response.status, `${route.name} reviewer`).toBe(403);
    }
  });

  it('lets an administrator open every GET admin route without exposing private words', async () => {
    sessionRef.current = admin;
    for (const route of routes()) {
      const response = await callRoute(route);
      expect([401, 403], `${route.name} admin status ${response.status}`).not.toContain(
        response.status,
      );
      const raw = await response.text();
      for (const secret of secrets) {
        expect(raw, `${route.name} leaked ${secret}`).not.toContain(secret);
      }
    }
  });
});
