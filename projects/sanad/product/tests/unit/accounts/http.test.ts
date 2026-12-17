import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { resetEnvForTests } from '@/lib/env';
import type { SessionUser } from '@/server/auth';
import { apiRoute, MAX_JSON_BODY_BYTES } from '@/server/http';

function makeSessionUser(
  overrides: Partial<SessionUser> = {},
): SessionUser {
  const role = overrides.role ?? 'user';
  const locale = overrides.locale ?? 'en';
  return {
    id: overrides.id ?? 'user-1',
    email: overrides.email ?? 'member@example.com',
    name: overrides.name ?? 'Member User',
    role,
    locale,
    profile: overrides.profile ?? {
      userId: overrides.id ?? 'user-1',
      role,
      country: 'JO',
      city: 'Amman',
      locale,
      units: 'metric',
      currency: 'JOD',
      experience: 'beginner',
      interests: [],
      adultConfirmedAt: new Date('2026-12-14T10:00:00.000Z'),
      onboardedAt: new Date('2026-12-14T10:05:00.000Z'),
      planId: 'free',
    },
  };
}

describe('apiRoute', () => {
  const originalAppUrl = process.env.APP_URL;

  beforeEach(() => {
    process.env.APP_URL = 'http://localhost:3000';
    resetEnvForTests();
  });

  afterEach(() => {
    if (originalAppUrl === undefined) {
      delete process.env.APP_URL;
    } else {
      process.env.APP_URL = originalAppUrl;
    }
    resetEnvForTests();
    vi.restoreAllMocks();
  });

  it('awaits route params and validates query and body with Zod', async () => {
    const handler = apiRoute(
      {
        auth: 'public',
        query: z.object({ page: z.coerce.number().int().positive() }),
        body: z.object({ title: z.string().min(2) }),
        getSession: async () => null,
      },
      async ({ params, query, body }) => ({
        id: params.id,
        page: query.page,
        title: body.title,
      }),
    );

    const req = new Request('http://localhost:3000/api/items/42?page=2', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'http://localhost:3000',
      },
      body: JSON.stringify({ title: 'Wrench' }),
    });

    const res = await handler(req, { params: Promise.resolve({ id: '42' }) });
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({
      id: '42',
      page: 2,
      title: 'Wrench',
    });
  });

  it('turns Zod validation errors into 400 bad_request with field paths and respects locale', async () => {
    const handler = apiRoute(
      {
        auth: 'public',
        body: z.object({
          nested: z.object({ count: z.number().min(5) }),
        }),
        getSession: async () => null,
      },
      async () => ({ ok: true }),
    );

    const req = new Request('http://localhost:3000/api/test', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'http://localhost:3000',
        'x-locale': 'ar',
      },
      body: JSON.stringify({ nested: { count: 1 } }),
    });

    const res = await handler(req);
    expect(res.status).toBe(400);
    const json = (await res.json()) as {
      error: {
        code: string;
        message: string;
        details?: { fields?: { path: string; message: string }[] };
      };
    };
    expect(json.error.code).toBe('bad_request');
    expect(json.error.message).toMatch(/[\u0600-\u06FF]/);
    expect(json.error.details?.fields?.[0]?.path).toBe('nested.count');
  });

  it('rejects JSON bodies over 1 MB with 413 too_large', async () => {
    const handler = apiRoute(
      {
        auth: 'public',
        body: z.object({ text: z.string() }),
        getSession: async () => null,
      },
      async () => ({ ok: true }),
    );

    const oversizedPayload = JSON.stringify({
      text: 'x'.repeat(MAX_JSON_BODY_BYTES + 128),
    });

    const req = new Request('http://localhost:3000/api/test', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'http://localhost:3000',
      },
      body: oversizedPayload,
    });

    const res = await handler(req);
    expect(res.status).toBe(413);
    const json = (await res.json()) as { error: { code: string } };
    expect(json.error.code).toBe('too_large');
  });

  it('turns unknown errors into 500 internal with a logged reference and no internal detail', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const handler = apiRoute(
      {
        auth: 'public',
        getSession: async () => null,
      },
      async () => {
        throw new Error('secret-database-connection-string');
      },
    );

    const res = await handler(new Request('http://localhost:3000/api/test'));
    expect(res.status).toBe(500);
    const text = await res.text();
    expect(text).not.toContain('secret-database-connection-string');

    const json = JSON.parse(text) as {
      error: { code: string; details?: { reference?: string } };
    };
    expect(json.error.code).toBe('internal');
    expect(json.error.details?.reference).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(String(errorSpy.mock.calls[0]?.[0])).toContain(
      json.error.details?.reference ?? '',
    );
  });

  it('enforces Origin and Sec-Fetch-Site checks on changing methods', async () => {
    const handler = apiRoute(
      {
        auth: 'public',
        getSession: async () => null,
      },
      async () => ({ ok: true }),
    );

    // Foreign Origin rejected
    const foreignRes = await handler(
      new Request('http://localhost:3000/api/test', {
        method: 'POST',
        headers: { Origin: 'https://evil.example' },
      }),
    );
    expect(foreignRes.status).toBe(403);

    // Missing Origin and missing Sec-Fetch-Site rejected
    const missingBothRes = await handler(
      new Request('http://localhost:3000/api/test', {
        method: 'PATCH',
      }),
    );
    expect(missingBothRes.status).toBe(403);

    // Missing Origin with cross-site Sec-Fetch-Site rejected
    const crossSiteRes = await handler(
      new Request('http://localhost:3000/api/test', {
        method: 'DELETE',
        headers: { 'Sec-Fetch-Site': 'cross-site' },
      }),
    );
    expect(crossSiteRes.status).toBe(403);

    // Missing Origin with same-origin Sec-Fetch-Site allowed
    const sameOriginFetchRes = await handler(
      new Request('http://localhost:3000/api/test', {
        method: 'POST',
        headers: { 'Sec-Fetch-Site': 'same-origin' },
      }),
    );
    expect(sameOriginFetchRes.status).toBe(200);

    // Matching Origin allowed
    const matchingOriginRes = await handler(
      new Request('http://localhost:3000/api/test', {
        method: 'PUT',
        headers: { Origin: 'http://localhost:3000' },
      }),
    );
    expect(matchingOriginRes.status).toBe(200);

    // GET without Origin allowed
    const getRes = await handler(new Request('http://localhost:3000/api/test'));
    expect(getRes.status).toBe(200);
  });

  it('enforces role hierarchy user < reviewer < admin and prefers profile locale for errors', async () => {
    const adminRoute = apiRoute(
      {
        auth: 'admin',
        getSession: async () => makeSessionUser({ role: 'user', locale: 'ar' }),
      },
      async () => ({ ok: true }),
    );
    const userOnAdminRes = await adminRoute(
      new Request('http://localhost:3000/api/admin/test'),
    );
    expect(userOnAdminRes.status).toBe(403);
    const forbiddenJson = (await userOnAdminRes.json()) as {
      error: { code: string; message: string };
    };
    expect(forbiddenJson.error.code).toBe('forbidden');
    expect(forbiddenJson.error.message).toMatch(/[\u0600-\u06FF]/);

    const reviewerOnAdminRoute = apiRoute(
      {
        auth: 'admin',
        getSession: async () => makeSessionUser({ role: 'reviewer' }),
      },
      async () => ({ ok: true }),
    );
    expect(
      (
        await reviewerOnAdminRoute(
          new Request('http://localhost:3000/api/admin/test'),
        )
      ).status,
    ).toBe(403);

    const adminOnReviewerRoute = apiRoute(
      {
        auth: 'reviewer',
        getSession: async () => makeSessionUser({ role: 'admin' }),
      },
      async ({ user }) => ({ role: user.role }),
    );
    const adminRes = await adminOnReviewerRoute(
      new Request('http://localhost:3000/api/review/test'),
    );
    expect(adminRes.status).toBe(200);
    await expect(adminRes.json()).resolves.toEqual({ role: 'admin' });

    const anonOnUserRoute = apiRoute(
      {
        auth: 'user',
        getSession: async () => null,
      },
      async () => ({ ok: true }),
    );
    expect(
      (await anonOnUserRoute(new Request('http://localhost:3000/api/me')))
        .status,
    ).toBe(401);
  });
});
