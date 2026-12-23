import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { sql } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import { resetEnvForTests } from '@/lib/env';
import type { SessionUser } from '@/server/auth';
import { getRouteAuth } from '@/server/http';
import { seedOwnershipFixture } from './authorization-fixtures';
import {
  EXPECTED_ROUTE_ACCESS,
  ROUTE_ACCESS_EXCEPTIONS,
  type RouteAccess,
} from './authorization-table';

const ORIGIN = 'http://localhost:3000';
const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD'] as const;

const sessionRef = vi.hoisted(() => ({
  current: null as SessionUser | null,
}));
const dbRef = vi.hoisted(() => ({ current: null as Db | null }));

vi.mock('@/db/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/db/client')>();
  return {
    ...actual,
    getDb: async () => {
      if (!dbRef.current) {
        throw new Error('No test database is active.');
      }
      return dbRef.current;
    },
  };
});

vi.mock('@/server/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/server/auth')>();
  return {
    ...actual,
    getSessionUserFromHeaders: async () => sessionRef.current,
    getSessionUser: async () => sessionRef.current,
    requireUser: async () => {
      if (!sessionRef.current) throw new Error('Not signed in');
      return sessionRef.current;
    },
    requireRole: async () => {
      if (!sessionRef.current) throw new Error('Not signed in');
      return sessionRef.current;
    },
  };
});

const routeModules = (
  import.meta as unknown as {
    glob: (
      pattern: string,
    ) => Record<string, () => Promise<Record<string, unknown>>>;
  }
).glob('../../src/app/api/**/route.ts');

function routeKey(modulePath: string): string {
  return modulePath.replace(/^.*\/src\/app\/api\//, '');
}

function makeSession(
  role: 'user' | 'reviewer' | 'admin',
  id = `session-${role}-user`,
): SessionUser {
  return {
    id,
    email: `${role}@example.com`,
    name: `${role} user`,
    role,
    locale: 'en',
    profile: {
      userId: id,
      role,
      country: 'JO',
      city: 'Amman',
      locale: 'en',
      units: 'metric',
      currency: 'JOD',
      experience: 'beginner',
      interests: [],
      adultConfirmedAt: new Date(),
      onboardedAt: new Date(),
      planId: 'free',
    },
  };
}

function buildUrl(route: string): string {
  const path = route
    .replace(/\/route\.ts$/, '')
    .split('/')
    .map((segment) => {
      if (segment === '[...all]') return 'session';
      const dynamic = /^\[([^\]]+)\]$/.exec(segment);
      return dynamic ? `missing-${dynamic[1]}` : segment;
    })
    .join('/');
  return `${ORIGIN}/api/${path}`;
}

function buildParams(route: string): Record<string, string> {
  const params: Record<string, string> = {};
  for (const segment of route.split('/')) {
    if (segment === '[...all]') {
      params.all = 'session';
      continue;
    }
    const dynamic = /^\[([^\]]+)\]$/.exec(segment);
    if (dynamic?.[1]) {
      params[dynamic[1]] = `missing-${dynamic[1]}`;
    }
  }
  return params;
}

function buildRequest(
  route: string,
  method: string,
  opts: { origin?: string; body?: string } = {},
): Request {
  const headers: Record<string, string> = {
    'x-locale': 'en',
  };
  if (MUTATING.has(method)) {
    headers.origin = opts.origin ?? ORIGIN;
    if (opts.body !== undefined) {
      headers['content-type'] = 'application/json';
    }
  }
  return new Request(buildUrl(route), {
    method,
    headers,
    ...(opts.body !== undefined && MUTATING.has(method)
      ? { body: opts.body }
      : {}),
  });
}

function expectedRoleFor(access: RouteAccess): 'user' | 'reviewer' | 'admin' {
  if (access === 'admin') return 'admin';
  if (access === 'reviewer') return 'reviewer';
  return 'user';
}

describe('API authorization registry', () => {
  beforeAll(() => {
    expect(Object.keys(routeModules).length).toBeGreaterThan(120);
  });

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET =
      'sanad-authorization-test-secret-0123456789abcdef';
    resetEnvForTests();
    dbRef.current = await createTestDb();
    sessionRef.current = null;
  });

  afterEach(() => {
    sessionRef.current = null;
    dbRef.current = null;
    resetEnvForTests();
  });

  it('has a table row for every route file and every method, with apiRoute access markers', async () => {
    const actualFiles = Object.keys(routeModules).map(routeKey).sort();
    const tableFiles = Object.keys(EXPECTED_ROUTE_ACCESS).sort();
    expect(
      tableFiles.filter((file) => !actualFiles.includes(file)),
      'Table rows without a route file',
    ).toEqual([]);
    expect(
      actualFiles.filter((file) => !tableFiles.includes(file)),
      'Route files missing from the access table',
    ).toEqual([]);

    for (const [modulePath, load] of Object.entries(routeModules)) {
      const file = routeKey(modulePath);
      const table = EXPECTED_ROUTE_ACCESS[file];
      expect(table, `Missing table for ${file}`).toBeDefined();
      const loaded = await load();
      const exportedMethods = HTTP_METHODS.filter(
        (method) => typeof loaded[method] === 'function',
      );
      expect(exportedMethods.sort()).toEqual(Object.keys(table!).sort());

      const exception = ROUTE_ACCESS_EXCEPTIONS[file];
      if (exception) {
        expect(table![exportedMethods[0]!]).toBe('exception');
        expect(exception.length).toBeGreaterThan(20);
        continue;
      }

      for (const method of exportedMethods) {
        const handler = loaded[method];
        const expected = table![method]!;
        expect(expected, `Unmarked method ${method} ${file}`).not.toBe(
          'exception',
        );
        const markerExpected = expected === 'owner' ? 'user' : expected;
        expect(
          getRouteAuth(handler),
          `${method} ${file} marker`,
        ).toBe(markerExpected);
      }
    }
  });

  it('answers without a session with 401 on every protected route and allows public GET routes', async () => {
    for (const [modulePath, load] of Object.entries(routeModules)) {
      const file = routeKey(modulePath);
      const table = EXPECTED_ROUTE_ACCESS[file]!;
      if (ROUTE_ACCESS_EXCEPTIONS[file]) {
        if (file === 'health/route.ts') {
          const loaded = await load();
          const response = await (loaded.GET as (req: Request) => Promise<Response>)(
            buildRequest(file, 'GET'),
          );
          expect(response.status).toBe(200);
        }
        continue;
      }
      const loaded = await load();
      for (const [method, access] of Object.entries(table)) {
        if (
          access !== 'public' &&
          access !== 'user' &&
          access !== 'owner' &&
          access !== 'reviewer' &&
          access !== 'admin'
        ) {
          continue;
        }
        sessionRef.current = null;
        const handler = loaded[method] as (
          req: Request,
          context: { params: Promise<Record<string, string>> },
        ) => Promise<Response>;
        const response = await handler(buildRequest(file, method), {
          params: Promise.resolve(buildParams(file)),
        });
        if (access === 'public') {
          expect(response.status, `${method} ${file} public route`).not.toBe(401);
        } else {
          expect(response.status, `${method} ${file} without a session`).toBe(
            401,
          );
        }
      }
    }
  });

  it('answers normal users 403 on reviewer routes and reviewers 403 on admin routes', async () => {
    for (const [modulePath, load] of Object.entries(routeModules)) {
      const file = routeKey(modulePath);
      const table = EXPECTED_ROUTE_ACCESS[file]!;
      if (ROUTE_ACCESS_EXCEPTIONS[file]) continue;
      const loaded = await load();
      for (const [method, access] of Object.entries(table)) {
        if (access === 'reviewer') {
          sessionRef.current = makeSession('user');
          const response = await (
            loaded[method] as (
              req: Request,
              context: { params: Promise<Record<string, string>> },
            ) => Promise<Response>
          )(
            buildRequest(file, method),
            { params: Promise.resolve(buildParams(file)) },
          );
          expect(response.status, `normal user on ${method} ${file}`).toBe(403);
        } else if (access === 'admin') {
          for (const role of ['user', 'reviewer'] as const) {
            sessionRef.current = makeSession(role);
            const response = await (
              loaded[method] as (
                req: Request,
                context: { params: Promise<Record<string, string>> },
              ) => Promise<Response>
            )(
              buildRequest(file, method),
              { params: Promise.resolve(buildParams(file)) },
            );
            expect(response.status, `${role} on ${method} ${file}`).toBe(403);
          }
        }
      }
    }
  });

  it('refuses every mutating route from another website', async () => {
    for (const [modulePath, load] of Object.entries(routeModules)) {
      const file = routeKey(modulePath);
      const table = EXPECTED_ROUTE_ACCESS[file]!;
      if (ROUTE_ACCESS_EXCEPTIONS[file]) continue;
      const loaded = await load();
      for (const [method, access] of Object.entries(table)) {
        if (!MUTATING.has(method)) continue;
        if (access === 'exception') continue;
        sessionRef.current = makeSession(expectedRoleFor(access));
        const response = await (
          loaded[method] as (
            req: Request,
            context: { params: Promise<Record<string, string>> },
          ) => Promise<Response>
        )(buildRequest(file, method, { origin: 'https://evil.example' }), {
          params: Promise.resolve(buildParams(file)),
        });
        expect(response.status, `cross-site ${method} ${file}`).toBe(403);
      }
    }
  });

  it('refuses another user every owned record without changing rows or naming them', async () => {
    const db = dbRef.current!;
    const fixture = await seedOwnershipFixture(db);
    const routesByKey = new Map(
      Object.entries(routeModules).map(([path, load]) => [routeKey(path), load]),
    );
    const before = await snapshotOwnedTables(db);
    const cases: Array<{
      file: string;
      method: string;
      params: Record<string, string>;
      body?: unknown;
    }> = [
      { file: 'documents/[id]/route.ts', method: 'GET', params: { id: fixture.documentId } },
      {
        file: 'documents/[id]/route.ts',
        method: 'PATCH',
        params: { id: fixture.documentId },
        body: { title: 'Stolen title' },
      },
      { file: 'documents/[id]/route.ts', method: 'DELETE', params: { id: fixture.documentId } },
      { file: 'documents/[id]/file/route.ts', method: 'GET', params: { id: fixture.documentId } },
      { file: 'jobs/[id]/route.ts', method: 'GET', params: { id: fixture.jobId } },
      { file: 'uploads/[id]/route.ts', method: 'GET', params: { id: fixture.uploadId } },
      { file: 'uploads/[id]/route.ts', method: 'DELETE', params: { id: fixture.uploadId } },
      { file: 'uploads/[id]/thumb/route.ts', method: 'GET', params: { id: fixture.uploadId } },
      { file: 'conversations/[id]/route.ts', method: 'GET', params: { id: fixture.conversationId } },
      {
        file: 'conversations/[id]/route.ts',
        method: 'PATCH',
        params: { id: fixture.conversationId },
        body: { title: 'Stolen conversation' },
      },
      {
        file: 'conversations/[id]/route.ts',
        method: 'DELETE',
        params: { id: fixture.conversationId },
      },
      {
        file: 'conversations/[id]/messages/route.ts',
        method: 'POST',
        params: { id: fixture.conversationId },
        body: { text: 'Hello from another account', uploadIds: [] },
      },
      { file: 'projects/[id]/route.ts', method: 'GET', params: { id: fixture.projectId } },
      {
        file: 'projects/[id]/route.ts',
        method: 'PATCH',
        params: { id: fixture.projectId },
        body: { title: 'Stolen project' },
      },
      { file: 'projects/[id]/route.ts', method: 'DELETE', params: { id: fixture.projectId } },
      { file: 'projects/[id]/assistant/route.ts', method: 'GET', params: { id: fixture.projectId } },
      { file: 'projects/[id]/checklist/route.ts', method: 'GET', params: { id: fixture.projectId } },
      {
        file: 'projects/[id]/checklist/route.ts',
        method: 'PUT',
        params: { id: fixture.projectId },
        body: { kind: 'tool', itemKey: 'screwdriver', checked: true },
      },
      { file: 'projects/[id]/documents/route.ts', method: 'GET', params: { id: fixture.projectId } },
      { file: 'projects/[id]/events/route.ts', method: 'GET', params: { id: fixture.projectId } },
      { file: 'projects/[id]/export/route.ts', method: 'GET', params: { id: fixture.projectId } },
      { file: 'projects/[id]/farm-design/route.ts', method: 'GET', params: { id: fixture.projectId } },
      { file: 'projects/[id]/guides/route.ts', method: 'GET', params: { id: fixture.projectId } },
      { file: 'projects/[id]/identify/route.ts', method: 'GET', params: { id: fixture.projectId } },
      {
        file: 'projects/[id]/identify/route.ts',
        method: 'POST',
        params: { id: fixture.projectId },
        body: {},
      },
      { file: 'projects/[id]/maintenance/route.ts', method: 'GET', params: { id: fixture.projectId } },
      { file: 'projects/[id]/manual-search/route.ts', method: 'GET', params: { id: fixture.projectId } },
      { file: 'projects/[id]/measurements/route.ts', method: 'GET', params: { id: fixture.projectId } },
      {
        file: 'projects/[id]/measurements/route.ts',
        method: 'POST',
        params: { id: fixture.projectId },
        body: { name: 'Width', value: 10, unit: 'cm' },
      },
      { file: 'projects/[id]/progress/route.ts', method: 'GET', params: { id: fixture.projectId } },
      { file: 'projects/[id]/record/route.ts', method: 'GET', params: { id: fixture.projectId } },
      { file: 'projects/[id]/risk/route.ts', method: 'GET', params: { id: fixture.projectId } },
      {
        file: 'projects/[id]/uploads/route.ts',
        method: 'POST',
        params: { id: fixture.projectId },
        body: { uploadIds: [fixture.uploadId] },
      },
      { file: 'projects/[id]/visuals/route.ts', method: 'GET', params: { id: fixture.projectId } },
      {
        file: 'moderation/notices/[id]/seen/route.ts',
        method: 'POST',
        params: { id: fixture.noticeId },
      },
      {
        file: 'community/comments/[id]/route.ts',
        method: 'PATCH',
        params: { id: fixture.commentId },
        body: { body: 'Stolen comment' },
      },
      {
        file: 'community/comments/[id]/route.ts',
        method: 'DELETE',
        params: { id: fixture.commentId },
      },
      {
        file: 'community/posts/[id]/route.ts',
        method: 'PATCH',
        params: { id: fixture.postId },
        body: { title: 'Stolen post' },
      },
      {
        file: 'community/posts/[id]/route.ts',
        method: 'DELETE',
        params: { id: fixture.postId },
      },
      {
        file: 'plans/group/invites/[id]/route.ts',
        method: 'DELETE',
        params: { id: fixture.inviteId },
      },
      {
        file: 'plans/group/members/[id]/route.ts',
        method: 'DELETE',
        params: { id: fixture.userA },
      },
    ];

    try {
      for (const entry of cases) {
        sessionRef.current = makeSession('user', fixture.userB);
        const load = routesByKey.get(entry.file);
        expect(load, `Route module missing: ${entry.file}`).toBeDefined();
        const loaded = await load!();
        const handler = loaded[entry.method];
        expect(typeof handler, `Missing ${entry.method} ${entry.file}`).toBe(
          'function',
        );
        const params = Promise.resolve(entry.params);
        const request = new Request(
          `${ORIGIN}/api/${entry.file
            .replace(/\/route\.ts$/, '')
            .split('/')
            .map((segment) => {
              const match = /^\[([^\]]+)\]$/.exec(segment);
              return match
                ? encodeURIComponent(entry.params[match[1]!] ?? '')
                : segment;
            })
            .join('/')}`,
          {
            method: entry.method,
            headers: {
              'x-locale': 'en',
              origin: ORIGIN,
              ...(entry.body !== undefined
                ? { 'content-type': 'application/json' }
                : {}),
            },
            ...(entry.body !== undefined
              ? { body: JSON.stringify(entry.body) }
              : {}),
          },
        );
        const response = await (
          handler as (
            req: Request,
            context: { params: Promise<Record<string, string>> },
          ) => Promise<Response>
        )(request, { params });
        const text = await response.text();
        expect(
          [403, 404],
          `${entry.method} ${entry.file} for user B returned ${response.status}: ${text.slice(0, 120)}`,
        ).toContain(response.status);
        expect(text, `${entry.method} ${entry.file} leaked marker`).not.toContain(
          fixture.marker,
        );
        expect(
          text,
          `${entry.method} ${entry.file} leaked owner id`,
        ).not.toContain(fixture.userA);
      }
    } finally {
      sessionRef.current = null;
    }
    expect(await snapshotOwnedTables(db)).toEqual(before);
  });
});

function extractRows<T>(result: unknown): T[] {
  if (
    typeof result === 'object' &&
    result !== null &&
    'rows' in result &&
    Array.isArray((result as { rows: unknown }).rows)
  ) {
    return (result as { rows: T[] }).rows;
  }
  throw new Error('Unexpected execute result without rows.');
}

async function snapshotOwnedTables(db: Db): Promise<Record<string, string>> {
  const tables = [
    'projects',
    'project_uploads',
    'documents',
    'uploads',
    'jobs',
    'conversations',
    'messages',
    'moderation_notices',
    'posts',
    'comments',
    'community_profiles',
    'organizations',
    'organization_invites',
    'organization_members',
    'measurements',
    'project_records',
    'guide_progress',
    'checklist_items',
    'rate_limits',
  ];
  const snapshot: Record<string, string> = {};
  for (const table of tables) {
    const rows = extractRows<Record<string, unknown>>(
      await db.execute(sql.raw(`SELECT * FROM "${table}"`)),
    );
    snapshot[table] = rows
      .map((row) =>
        JSON.stringify(row, (_key, value: unknown) =>
          typeof value === 'bigint' ? value.toString() : value,
        ),
      )
      .sort()
      .join('\n');
  }
  return snapshot;
}
