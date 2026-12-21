import { afterEach, describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import { resetEnvForTests } from '@/lib/env';
import {
  createBookmarksDeleteRoute,
  createBookmarksGetRoute,
  createBookmarksPostRoute,
  createCommunityBlocksPostRoute,
  createCommunityPostCommentsPostRoute,
  createCommunityPostGetRoute,
  createCommunityPostPublishRoute,
  createCommunityPostsGetRoute,
  createCommunityPostsPostRoute,
  createCommunityPreviewPostRoute,
  createCommunityProfileByHandleGetRoute,
  createCommunityProfileGetRoute,
  createCommunityProfilePostRoute,
  createFollowsDeleteRoute,
  createFollowsPostRoute,
} from '@/modules/community/http';
import {
  createUploadByIdGetRoute,
  createUploadThumbGetRoute,
} from '@/modules/uploads/http';
import { acceptCommunityRules } from '@/modules/moderation/service';
import { resetStorageForTests, setStorageForTests } from '@/server/storage';
import {
  makeTempStorage,
  seedProfile,
  seedShareProject,
  seedUser,
} from './helpers';

const ORIGIN = 'http://localhost:3000';

function setTestEnv() {
  process.env.APP_URL = ORIGIN;
  process.env.BETTER_AUTH_SECRET = 'sanad-community-route-test-secret-0123456789';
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

afterEach(() => {
  resetStorageForTests();
});

describe('community API routes and privacy', () => {
  it('enforces route gates, profile DTO fields and direct upload access', async () => {
    setTestEnv();
    const db = await createTestDb();
    const temp = await makeTempStorage();
    setStorageForTests(temp.storage);
    try {
      const rana = await seedUser(db, {
        email: 'rana-route@example.com',
        name: 'Rana Account Secret Name',
        city: 'Zarqa',
      });
      const omar = await seedUser(db, {
        email: 'omar-route@example.com',
        name: 'Omar Account Secret Name',
      });
      await seedProfile(db, omar.id, { handle: 'omar-route' });
      const huda = await seedUser(db, {
        email: 'huda-route@example.com',
        name: 'Huda Account Secret Name',
        role: 'admin',
      });
      await seedProfile(db, huda.id, { handle: 'huda-route' });
      const project = await seedShareProject(db, temp.storage, rana.id);

      const ranaDeps = {
        db,
        storage: temp.storage,
        getSession: () => sessionOf(rana),
      };
      const omarDeps = {
        db,
        storage: temp.storage,
        getSession: () => sessionOf(omar),
      };
      const hudaDeps = {
        db,
        storage: temp.storage,
        getSession: () => sessionOf(huda),
      };

      const previewHandler = createCommunityPreviewPostRoute(ranaDeps);
      const previewResponse = await previewHandler(
        jsonRequest('/api/community/posts/preview', 'POST', {
          projectId: project.projectId,
          choices: { description: true, product: true, facts: true },
        }),
      );
      expect(previewResponse.status).toBe(200);
      const previewBody = (await previewResponse.json()) as Record<string, unknown>;
      expect(JSON.stringify(previewBody)).not.toContain('SN-4471-XK');
      expect(JSON.stringify(previewBody)).not.toContain('Tighten to 25');

      const createHandler = createCommunityPostsPostRoute(ranaDeps);
      const noProfileResponse = await createHandler(
        jsonRequest('/api/community/posts', 'POST', {
          kind: 'project',
          projectId: project.projectId,
          title: 'Mixer fix',
          audience: 'everyone',
        }),
      );
      expect(noProfileResponse.status).toBe(409);
      const noProfileBody = (await noProfileResponse.json()) as {
        error: { details: { detail: string } };
      };
      expect(noProfileBody.error.details.detail).toBe('profile_required');

      const profileHandler = createCommunityProfilePostRoute(ranaDeps);
      for (const [handle, status, detail] of [
        ['admin', 400, 'handle_reserved'],
        ['Rana_1', 400, 'handle_invalid'],
        ['--bad', 400, 'handle_invalid'],
      ] as const) {
        const response = await profileHandler(
          jsonRequest('/api/community/profile', 'POST', {
            handle,
            displayName: 'Rana Fixes',
            visibility: 'everyone',
          }),
        );
        expect(response.status).toBe(status);
        const body = (await response.json()) as {
          error: { details: { detail: string } };
        };
        expect(body.error.details.detail).toBe(detail);
      }
      const missingVisibility = await profileHandler(
        jsonRequest('/api/community/profile', 'POST', {
          handle: 'rana-route',
          displayName: 'Rana Fixes',
        }),
      );
      expect(missingVisibility.status).toBe(400);
      const createdProfile = await profileHandler(
        jsonRequest('/api/community/profile', 'POST', {
          handle: 'Rana-Route',
          displayName: 'Rana Fixes',
          bio: 'I fix kitchen mixers and taps.',
          visibility: 'everyone',
        }),
      );
      expect(createdProfile.status).toBe(201);
      const profilePayload = (await createdProfile.json()) as {
        profile: Record<string, unknown>;
      };
      expect(profilePayload.profile.handle).toBe('rana-route');
      expect(profilePayload.profile.visibility).toBe('everyone');
      expect(JSON.stringify(profilePayload)).not.toContain(rana.email);
      expect(JSON.stringify(profilePayload)).not.toContain(rana.name);
      await acceptCommunityRules(rana.id, { db });
      const ownProfileHandler = createCommunityProfileGetRoute(ranaDeps);
      const ownProfileResponse = await ownProfileHandler(
        jsonRequest('/api/community/profile', 'GET'),
      );
      expect(ownProfileResponse.status).toBe(200);

      const postResponse = await createHandler(
        jsonRequest('/api/community/posts', 'POST', {
          kind: 'project',
          projectId: project.projectId,
          title: 'Replaced the leaking kitchen mixer cartridge',
          audience: 'everyone',
          choices: { description: true, afterPhotos: true, notes: true },
          photoReminderChecked: true,
        }),
      );
      expect(postResponse.status).toBe(201);
      const postPayload = (await postResponse.json()) as {
        post: { id: string; status: string; media: Array<{ url: string }> };
      };
      expect(postPayload.post.status).toBe('pending');
      expect(postPayload.post.media).toHaveLength(1);
      const postId = postPayload.post.id;
      const copyId = postPayload.post.media[0]!.url.split('/').pop()!;

      const getPost = createCommunityPostGetRoute(omarDeps);
      const pendingGet = await getPost(
        jsonRequest(`/api/community/posts/${postId}`, 'GET'),
        { params: Promise.resolve({ id: postId }) },
      );
      expect(pendingGet.status).toBe(404);

      const uploadOmarGet = createUploadByIdGetRoute(omarDeps);
      const uploadOmarThumb = createUploadThumbGetRoute(omarDeps);
      const pendingFile = await uploadOmarGet(
        jsonRequest(`/api/uploads/${copyId}`, 'GET'),
        { params: Promise.resolve({ id: copyId }) },
      );
      expect(pendingFile.status).toBe(404);
      const pendingThumb = await uploadOmarThumb(
        jsonRequest(`/api/uploads/${copyId}/thumb`, 'GET'),
        { params: Promise.resolve({ id: copyId }) },
      );
      expect(pendingThumb.status).toBe(404);

      const publishHandler = createCommunityPostPublishRoute(omarDeps);
      const forbiddenPublish = await publishHandler(
        jsonRequest(`/api/community/posts/${postId}/publish`, 'POST', {
          status: 'published',
        }),
        { params: Promise.resolve({ id: postId }) },
      );
      expect(forbiddenPublish.status).toBe(403);
      const adminPublish = createCommunityPostPublishRoute(hudaDeps);
      const publishedResponse = await adminPublish(
        jsonRequest(`/api/community/posts/${postId}/publish`, 'POST', {
          status: 'published',
        }),
        { params: Promise.resolve({ id: postId }) },
      );
      expect(publishedResponse.status).toBe(200);
      const publishedGet = await getPost(
        jsonRequest(`/api/community/posts/${postId}`, 'GET'),
        { params: Promise.resolve({ id: postId }) },
      );
      expect(publishedGet.status).toBe(200);
      const detail = (await publishedGet.json()) as {
        post: Record<string, unknown>;
      };
      expect(detail.post.projectId).toBeUndefined();
      const detailText = JSON.stringify(detail);
      for (const secret of [rana.email, rana.name, omar.email, omar.name]) {
        expect(detailText).not.toContain(secret);
      }
      const visibleFile = await uploadOmarGet(
        jsonRequest(`/api/uploads/${copyId}`, 'GET'),
        { params: Promise.resolve({ id: copyId }) },
      );
      expect(visibleFile.status).toBe(200);
      const visibleThumb = await uploadOmarThumb(
        jsonRequest(`/api/uploads/${copyId}/thumb`, 'GET'),
        { params: Promise.resolve({ id: copyId }) },
      );
      expect(visibleThumb.status).toBe(200);

      await adminPublish(
        jsonRequest(`/api/community/posts/${postId}/publish`, 'POST', {
          status: 'rejected',
        }),
        { params: Promise.resolve({ id: postId }) },
      );
      const rejectedGet = await getPost(
        jsonRequest(`/api/community/posts/${postId}`, 'GET'),
        { params: Promise.resolve({ id: postId }) },
      );
      expect(rejectedGet.status).toBe(404);
      const rejectedFile = await uploadOmarGet(
        jsonRequest(`/api/uploads/${copyId}`, 'GET'),
        { params: Promise.resolve({ id: copyId }) },
      );
      expect(rejectedFile.status).toBe(404);
      await adminPublish(
        jsonRequest(`/api/community/posts/${postId}/publish`, 'POST', {
          status: 'published',
        }),
        { params: Promise.resolve({ id: postId }) },
      );

      const feedHandler = createCommunityPostsGetRoute(omarDeps);
      const feedResponse = await feedHandler(
        jsonRequest('/api/community/posts', 'GET'),
      );
      expect(feedResponse.status).toBe(200);
      const feedText = JSON.stringify(await feedResponse.json());
      for (const secret of [
        rana.email,
        rana.name,
        omar.email,
        omar.name,
        'SN-4471-XK',
      ]) {
        expect(feedText).not.toContain(secret);
      }

      const profileByHandle = createCommunityProfileByHandleGetRoute(omarDeps);
      const publicProfileResponse = await profileByHandle(
        jsonRequest('/api/community/profiles/rana-route', 'GET'),
        { params: Promise.resolve({ handle: 'rana-route' }) },
      );
      expect(publicProfileResponse.status).toBe(200);
      const publicProfileBody = (await publicProfileResponse.json()) as {
        profile: Record<string, unknown>;
      };
      expect(publicProfileBody.profile.handle).toBe('rana-route');
      expect(publicProfileBody.profile.visibility).toBeUndefined();
      const publicProfileText = JSON.stringify(publicProfileBody);
      expect(publicProfileText).not.toContain(rana.email);
      expect(publicProfileText).not.toContain(rana.name);

      const commentHandler = createCommunityPostCommentsPostRoute(omarDeps);
      const commentResponse = await commentHandler(
        jsonRequest(`/api/community/posts/${postId}/comments`, 'POST', {
          body: '<script>alert(1)</script> https://example.com',
          parentCommentId: null,
        }),
        { params: Promise.resolve({ id: postId }) },
      );
      expect(commentResponse.status).toBe(201);
      const commentBody = (await commentResponse.json()) as {
        comment: { body: string };
      };
      expect(commentBody.comment.body).toContain('<script>');
      expect(JSON.stringify(commentBody)).not.toContain(omar.email);

      const bookmarkPost = createBookmarksPostRoute(omarDeps);
      const bookmarkResponse = await bookmarkPost(
        jsonRequest('/api/bookmarks', 'POST', {
          targetType: 'post',
          targetId: postId,
        }),
      );
      expect(bookmarkResponse.status).toBe(200);
      const bookmarksGet = createBookmarksGetRoute(omarDeps);
      const bookmarksResponse = await bookmarksGet(
        jsonRequest('/api/bookmarks', 'GET'),
      );
      const bookmarksBody = (await bookmarksResponse.json()) as {
        items: Array<{ id: string }>;
      };
      expect(bookmarksBody.items.map((item) => item.id)).toContain(postId);
      const bookmarkDelete = createBookmarksDeleteRoute(omarDeps);
      const bookmarkDeleted = await bookmarkDelete(
        jsonRequest('/api/bookmarks', 'DELETE', {
          targetType: 'post',
          targetId: postId,
        }),
      );
      expect(bookmarkDeleted.status).toBe(200);

      const selfFollow = await createFollowsPostRoute(ranaDeps)(
        jsonRequest('/api/follows', 'POST', { handle: 'rana-route' }),
      );
      expect(selfFollow.status).toBe(400);
      const followPost = createFollowsPostRoute(omarDeps);
      const followResponse = await followPost(
        jsonRequest('/api/follows', 'POST', { handle: 'rana-route' }),
      );
      expect(followResponse.status).toBe(200);
      const followDelete = createFollowsDeleteRoute(omarDeps);
      const unfollowResponse = await followDelete(
        jsonRequest('/api/follows', 'DELETE', { handle: 'rana-route' }),
      );
      expect(unfollowResponse.status).toBe(200);

      const blockPost = createCommunityBlocksPostRoute(ranaDeps);
      const blockResponse = await blockPost(
        jsonRequest('/api/community/blocks', 'POST', { handle: 'omar-route' }),
      );
      expect(blockResponse.status).toBe(200);
      const blockedFeed = await feedHandler(
        jsonRequest('/api/community/posts', 'GET'),
      );
      const blockedFeedBody = (await blockedFeed.json()) as {
        items: Array<{ id: string }>;
      };
      expect(blockedFeedBody.items.map((item) => item.id)).not.toContain(postId);
    } finally {
      await temp.cleanup();
    }
  });
});
