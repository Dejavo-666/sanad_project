import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  createPost,
  createProfile,
  getPostDetail,
} from '@/modules/community/service';
import {
  createAdminModerationCasesGetRoute,
  createAdminModerationDecisionPostRoute,
  createAdminModerationVerifyDeleteRoute,
  createAdminModerationVerifyPostRoute,
  createCommunityRulesAcceptRoute,
  createModerationNoticeSeenPostRoute,
  createModerationRequestPostRoute,
} from '@/modules/moderation/http';
import { runModerationJob } from '@/modules/moderation/service';
import { resetStorageForTests, setStorageForTests } from '@/server/storage';
import { makeTempStorage, seedProfile, seedPublishedPost, seedUser } from '../community/helpers';

const ORIGIN = 'http://localhost:3000';

function setTestEnv() {
  process.env.APP_URL = ORIGIN;
  process.env.BETTER_AUTH_SECRET = 'sanad-moderation-route-test-secret-0123456789';
  resetEnvForTests();
}

function jsonRequest(path: string, method: string, body?: unknown): Request {
  return new Request(`${ORIGIN}${path}`, {
    method,
    headers: {
      ...(method !== 'GET' ? { Origin: ORIGIN } : {}),
      'Content-Type': 'application/json',
      'x-locale': 'en',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function sessionOf(user: {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'reviewer' | 'admin';
}) {
  return Promise.resolve({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    locale: 'en' as const,
    profile: {
      userId: user.id,
      role: user.role,
      country: 'JO',
      city: 'Zarqa',
      locale: 'en' as const,
      units: 'metric' as const,
      currency: 'JOD',
      experience: 'beginner' as const,
      interests: [],
      adultConfirmedAt: new Date(),
      onboardedAt: new Date(),
      planId: 'free',
    },
  });
}

function params(id: string) {
  return { params: Promise.resolve({ id }) };
}

afterEach(() => {
  resetStorageForTests();
  resetEnvForTests();
});

describe('moderation API routes', () => {
  it('handles rules acceptance, review requests, notices and queue filters', async () => {
    setTestEnv();
    const db = await createTestDb();
    const temp = await makeTempStorage();
    setStorageForTests(temp.storage);
    try {
      const rana = await seedUser(db, { email: 'rana-mod-route@example.com', name: 'Rana' });
      await createProfile(
        rana.id,
        { handle: 'rana-mod-route', displayName: 'Rana', visibility: 'everyone' },
        { db },
      );
      const omar = await seedUser(db, { email: 'omar-mod-route@example.com', name: 'Omar' });
      await seedProfile(db, omar.id, { handle: 'omar-mod-route' });
      const huda = await seedUser(db, {
        email: 'huda-mod-route@example.com',
        name: 'Huda',
        role: 'reviewer',
      });
      await seedProfile(db, huda.id, { handle: 'huda-mod-route' });

      const ranaDeps = { db, storage: temp.storage, getSession: () => sessionOf(rana) };
      const omarDeps = { db, storage: temp.storage, getSession: () => sessionOf(omar) };
      const hudaDeps = { db, storage: temp.storage, getSession: () => sessionOf(huda) };

      const acceptRoute = createCommunityRulesAcceptRoute(ranaDeps);
      const acceptResponse = await acceptRoute(
        jsonRequest('/api/community/rules/accept', 'POST'),
      );
      expect(acceptResponse.status).toBe(200);
      const [profile] = await db
        .select()
        .from(schema.communityProfiles)
        .where(eq(schema.communityProfiles.userId, rana.id));
      expect(profile?.rulesAcceptedAt).not.toBeNull();
      expect(profile?.rulesVersion).toBe(1);

      const post = await createPost(
        rana.id,
        {
          kind: 'tip',
          title: 'Dangerous route tip',
          audience: 'everyone',
          tip: 'My RCD keeps tripping, so I swapped it for a plain isolator switch.',
        },
        { db, storage: temp.storage },
      );
      await runModerationJob(
        { targetType: 'post', targetId: post.id, version: 1 },
        {
          db,
          storage: temp.storage,
          ai: {
            generate: async () => ({
              categories: [
                {
                  kind: 'dangerous_advice',
                  severity: 3,
                  quote: 'swapped it for a plain isolator switch',
                  why: 'No RCD protection.',
                },
              ],
              technicalIssues: [],
              suggestion: 'Refit the RCD.',
            }),
          } as never,
        },
      );
      const requestRoute = createModerationRequestPostRoute(ranaDeps);
      const requested = await requestRoute(
        jsonRequest('/api/moderation/requests', 'POST', {
          targetType: 'post',
          targetId: post.id,
        }),
      );
      expect(requested.status).toBe(201);
      const second = await requestRoute(
        jsonRequest('/api/moderation/requests', 'POST', {
          targetType: 'post',
          targetId: post.id,
        }),
      );
      expect(second.status).toBe(409);
      const secondBody = (await second.json()) as {
        error: { details: { detail: string } };
      };
      expect(secondBody.error.details.detail).toBe('review_already_requested');
      const notAuthor = await createModerationRequestPostRoute(omarDeps)(
        jsonRequest('/api/moderation/requests', 'POST', {
          targetType: 'post',
          targetId: post.id,
        }),
      );
      expect(notAuthor.status).toBe(404);

      const casesRoute = createAdminModerationCasesGetRoute(hudaDeps);
      const forbiddenCases = await createAdminModerationCasesGetRoute(omarDeps)(
        jsonRequest('/api/admin/moderation/cases', 'GET'),
      );
      expect(forbiddenCases.status).toBe(403);
      const casesResponse = await casesRoute(
        jsonRequest('/api/admin/moderation/cases?type=post&reason=request', 'GET'),
      );
      expect(casesResponse.status).toBe(200);
      const casesBody = (await casesResponse.json()) as {
        items: Array<{ trigger: string; id: string }>;
      };
      expect(casesBody.items.some((item) => item.trigger === 'review_request')).toBe(true);

      const noticeId = crypto.randomUUID();
      await db.insert(schema.moderationNotices).values({
        id: noticeId,
        userId: rana.id,
        kind: 'warning',
        reason: 'A reviewer sent a warning about safety steps.',
      });
      const seenRoute = createModerationNoticeSeenPostRoute(ranaDeps);
      const otherSeen = await createModerationNoticeSeenPostRoute(omarDeps)(
        jsonRequest(`/api/moderation/notices/${noticeId}/seen`, 'POST'),
        params(noticeId),
      );
      expect(otherSeen.status).toBe(404);
      const seen = await seenRoute(
        jsonRequest(`/api/moderation/notices/${noticeId}/seen`, 'POST'),
        params(noticeId),
      );
      expect(seen.status).toBe(200);
      const [notice] = await db
        .select()
        .from(schema.moderationNotices)
        .where(eq(schema.moderationNotices.id, noticeId));
      expect(notice?.seenAt).not.toBeNull();
    } finally {
      await temp.cleanup();
    }
  });

  it('handles decisions, own content, double decisions, suspension and verification routes', async () => {
    setTestEnv();
    const db = await createTestDb();
    const temp = await makeTempStorage();
    setStorageForTests(temp.storage);
    try {
      const rana = await seedUser(db, { email: 'rana-dec@example.com', name: 'Rana Dec' });
      await seedProfile(db, rana.id, { handle: 'rana-dec' });
      const omar = await seedUser(db, { email: 'omar-dec@example.com', name: 'Omar Dec' });
      await seedProfile(db, omar.id, { handle: 'omar-dec' });
      const huda = await seedUser(db, {
        email: 'huda-dec@example.com',
        name: 'Huda Dec',
        role: 'reviewer',
      });
      await seedProfile(db, huda.id, { handle: 'huda-dec' });
      const layla = await seedUser(db, {
        email: 'layla-dec@example.com',
        name: 'Layla Dec',
        role: 'admin',
      });
      await seedProfile(db, layla.id, { handle: 'layla-dec' });
      const depsFor = (user: typeof rana) => ({
        db,
        storage: temp.storage,
        getSession: () => sessionOf(user),
      });

      const projectPostId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Verified route project',
        kind: 'project',
        share: {
          title: 'Verified route project',
          outcome: 'solved',
          description: 'Replaced the mixer cartridge and tested for leaks.',
          problems: [{ cause: 'Worn cartridge', solution: 'Replaced cartridge' }],
        },
      });
      const decisionRoute = createAdminModerationDecisionPostRoute(depsFor(huda));
      const caseId = crypto.randomUUID();
      await db.insert(schema.moderationCases).values({
        id: caseId,
        targetType: 'post',
        targetId: projectPostId,
        version: 1,
        authorId: rana.id,
        status: 'waiting',
        trigger: 'submitted',
        quick: {},
      });
      const shortReason = await decisionRoute(
        jsonRequest(`/api/admin/moderation/cases/${caseId}/decision`, 'POST', {
          action: 'dismiss',
          reason: 'no',
        }),
        params(caseId),
      );
      expect(shortReason.status).toBe(400);
      const ownPostId = await seedPublishedPost(db, {
        userId: huda.id,
        title: 'Huda own route post',
        kind: 'tip',
      });
      const ownCaseId = crypto.randomUUID();
      await db.insert(schema.moderationCases).values({
        id: ownCaseId,
        targetType: 'post',
        targetId: ownPostId,
        version: 1,
        authorId: huda.id,
        status: 'waiting',
        trigger: 'submitted',
        quick: {},
      });
      const own = await decisionRoute(
        jsonRequest(`/api/admin/moderation/cases/${ownCaseId}/decision`, 'POST', {
          action: 'dismiss',
          reason: 'This is my own post and should not be decided by me.',
        }),
        params(ownCaseId),
      );
      expect(own.status).toBe(403);
      const ownBody = (await own.json()) as { error: { details: { detail: string } } };
      expect(ownBody.error.details.detail).toBe('own_content');

      const first = await decisionRoute(
        jsonRequest(`/api/admin/moderation/cases/${caseId}/decision`, 'POST', {
          action: 'dismiss',
          reason: 'The reports do not show a real problem.',
        }),
        params(caseId),
      );
      expect(first.status).toBe(200);
      const firstBody = (await first.json()) as { outcome: string };
      expect(firstBody.outcome).toBe('published');
      const again = await decisionRoute(
        jsonRequest(`/api/admin/moderation/cases/${caseId}/decision`, 'POST', {
          action: 'reject',
          reason: 'Another reviewer tried to change the same case.',
        }),
        params(caseId),
      );
      expect(again.status).toBe(409);
      const againBody = (await again.json()) as { error: { details: { detail: string } } };
      expect(againBody.error.details.detail).toBe('already_decided');

      const suspendCaseId = crypto.randomUUID();
      const suspendPostId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Post for suspension route',
        kind: 'tip',
      });
      await db.insert(schema.moderationCases).values({
        id: suspendCaseId,
        targetType: 'post',
        targetId: suspendPostId,
        version: 1,
        authorId: rana.id,
        status: 'waiting',
        trigger: 'reports',
        quick: {},
      });
      const reviewerSuspend = await decisionRoute(
        jsonRequest(`/api/admin/moderation/cases/${suspendCaseId}/decision`, 'POST', {
          action: 'suspend',
          reason: 'Pausing sharing for repeated unsafe advice.',
          days: 7,
        }),
        params(suspendCaseId),
      );
      expect(reviewerSuspend.status).toBe(403);
      const adminSuspend = await createAdminModerationDecisionPostRoute(
        depsFor(layla),
      )(
        jsonRequest(`/api/admin/moderation/cases/${suspendCaseId}/decision`, 'POST', {
          action: 'suspend',
          reason: 'Pausing sharing for repeated unsafe advice.',
          days: 7,
        }),
        params(suspendCaseId),
      );
      expect(adminSuspend.status).toBe(200);
      const [suspendedProfile] = await db
        .select()
        .from(schema.communityProfiles)
        .where(eq(schema.communityProfiles.userId, rana.id));
      expect(suspendedProfile?.sharingSuspendedUntil).not.toBeNull();

      const verifyPostRoute = createAdminModerationVerifyPostRoute(depsFor(huda));
      const verifyDeleteRoute = createAdminModerationVerifyDeleteRoute(depsFor(huda));
      const badChecks = await verifyPostRoute(
        jsonRequest(`/api/admin/moderation/posts/${projectPostId}/verify`, 'POST', {
          checks: {
            causeFitsSymptoms: true,
            stepsSafeComplete: false,
            partsFit: true,
            valuesSourced: true,
          },
        }),
        params(projectPostId),
      );
      expect(badChecks.status).toBe(400);
      const verified = await verifyPostRoute(
        jsonRequest(`/api/admin/moderation/posts/${projectPostId}/verify`, 'POST', {
          checks: {
            causeFitsSymptoms: true,
            stepsSafeComplete: true,
            partsFit: true,
            valuesSourced: true,
          },
        }),
        params(projectPostId),
      );
      expect(verified.status).toBe(200);
      expect((await getPostDetail(omar.id, projectPostId, { db })).verified).toBe(true);
      const unverified = await verifyDeleteRoute(
        jsonRequest(`/api/admin/moderation/posts/${projectPostId}/verify`, 'DELETE'),
        params(projectPostId),
      );
      expect(unverified.status).toBe(200);
      expect((await getPostDetail(omar.id, projectPostId, { db })).verified).toBe(false);
      const userVerify = await createAdminModerationVerifyPostRoute(depsFor(omar))(
        jsonRequest(`/api/admin/moderation/posts/${projectPostId}/verify`, 'POST', {
          checks: {
            causeFitsSymptoms: true,
            stepsSafeComplete: true,
            partsFit: true,
            valuesSourced: true,
          },
        }),
        params(projectPostId),
      );
      expect(userVerify.status).toBe(403);
    } finally {
      await temp.cleanup();
    }
  });
});
