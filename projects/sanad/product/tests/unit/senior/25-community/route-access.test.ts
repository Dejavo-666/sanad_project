import { describe, expect, it } from 'vitest';
import { resetEnvForTests } from '@/lib/env';
import {
  createCommunityPostsPostRoute,
  createCommunityPostGetRoute,
  createCommunityPostPublishRoute,
  createCommunityProfileByHandleGetRoute,
  createCommunityProfileGetRoute,
  createCommunityProfilePostRoute,
} from '@/modules/community/http';
import {
  createUploadByIdGetRoute,
  createUploadThumbGetRoute,
} from '@/modules/uploads/http';
import {
  blockUser,
  followUser,
  getOwnProfile,
  updateProfile,
} from '@/modules/community/service';
import {
  seedProfile,
  seedShareProject,
  seedUser,
  type SeededUser,
} from '../../community/helpers';
import { withCommunityDb } from './helpers';

const ORIGIN = 'http://localhost:3000';

function request(path: string, method = 'GET', body?: unknown): Request {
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

function sessionOf(user: SeededUser) {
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

function setTestEnv(): void {
  process.env.APP_URL = ORIGIN;
  process.env.BETTER_AUTH_SECRET = 'sanad-community-senior-route-secret-0123456789';
  resetEnvForTests();
}

describe('senior community route access and profile privacy', () => {
  it('hides follower-only post files and thumbnails until following and again after a block', async () => {
    await withCommunityDb(async ({ db, storage }) => {
      setTestEnv();
      try {
        const rana = await seedUser(db, { email: 'rana-route@example.com', name: 'Rana Account Secret' });
        const omar = await seedUser(db, { email: 'omar-route@example.com', name: 'Omar Account Secret' });
        const layla = await seedUser(db, {
          email: 'layla-route@example.com',
          name: 'Layla Route Admin',
          role: 'admin',
        });
        await seedProfile(db, rana.id, { handle: 'rana-route', displayName: 'Rana Fixes' });
        await seedProfile(db, omar.id, { handle: 'omar-route', displayName: 'Omar Fixes' });
        const project = await seedShareProject(db, storage, rana.id);
        const ranaDeps = { db, storage, getSession: () => sessionOf(rana) };
        const omarDeps = { db, storage, getSession: () => sessionOf(omar) };
        const adminDeps = { db, storage, getSession: () => sessionOf(layla) };

        const createResponse = await createCommunityPostsPostRoute(ranaDeps)(
          request('/api/community/posts', 'POST', {
            kind: 'project',
            projectId: project.projectId,
            title: 'Replaced the leaking kitchen mixer cartridge',
            audience: 'followers',
            choices: { afterPhotos: true },
            photoReminderChecked: true,
          }),
        );
        expect(createResponse.status).toBe(201);
        const created = (await createResponse.json()) as {
          post: { id: string; media: Array<{ url: string }> };
        };
        const postId = created.post.id;
        const copyId = created.post.media[0]!.url.split('/').pop()!;
        const publishResponse = await createCommunityPostPublishRoute(adminDeps)(
          request(`/api/community/posts/${postId}/publish`, 'POST', { status: 'published' }),
          { params: Promise.resolve({ id: postId }) },
        );
        expect(publishResponse.status).toBe(200);

        const omarPost = createCommunityPostGetRoute(omarDeps);
        const omarUpload = createUploadByIdGetRoute(omarDeps);
        const omarThumb = createUploadThumbGetRoute(omarDeps);
        const pendingView = await omarPost(request(`/api/community/posts/${postId}`), {
          params: Promise.resolve({ id: postId }),
        });
        expect(pendingView.status).toBe(404);
        const hiddenFile = await omarUpload(request(`/api/uploads/${copyId}`), {
          params: Promise.resolve({ id: copyId }),
        });
        expect(hiddenFile.status).toBe(404);
        const hiddenThumb = await omarThumb(request(`/api/uploads/${copyId}/thumb`), {
          params: Promise.resolve({ id: copyId }),
        });
        expect(hiddenThumb.status).toBe(404);

        await followUser(omar.id, { handle: 'rana-route' }, { db });
        const followedView = await omarPost(request(`/api/community/posts/${postId}`), {
          params: Promise.resolve({ id: postId }),
        });
        expect(followedView.status).toBe(200);
        const visibleFile = await omarUpload(request(`/api/uploads/${copyId}`), {
          params: Promise.resolve({ id: copyId }),
        });
        expect(visibleFile.status).toBe(200);
        const visibleThumb = await omarThumb(request(`/api/uploads/${copyId}/thumb`), {
          params: Promise.resolve({ id: copyId }),
        });
        expect(visibleThumb.status).toBe(200);

        await blockUser(rana.id, { handle: 'omar-route' }, { db });
        const blockedView = await omarPost(request(`/api/community/posts/${postId}`), {
          params: Promise.resolve({ id: postId }),
        });
        expect(blockedView.status).toBe(404);
        const blockedFile = await omarUpload(request(`/api/uploads/${copyId}`), {
          params: Promise.resolve({ id: copyId }),
        });
        expect(blockedFile.status).toBe(404);
        const blockedThumb = await omarThumb(request(`/api/uploads/${copyId}/thumb`), {
          params: Promise.resolve({ id: copyId }),
        });
        expect(blockedThumb.status).toBe(404);
      } finally {
        resetEnvForTests();
      }
    });
  });

  it('keeps account email, account name and raw user ids out of community profile answers', async () => {
    await withCommunityDb(async ({ db }) => {
      setTestEnv();
      try {
        const rana = await seedUser(db, {
          email: 'rana-profile-route@example.com',
          name: 'Rana Account Secret Name',
        });
        const omar = await seedUser(db, {
          email: 'omar-profile-route@example.com',
          name: 'Omar Account Secret Name',
        });
        await seedProfile(db, omar.id, { handle: 'omar-profile-route' });
        const ranaDeps = { db, getSession: () => sessionOf(rana) };
        const omarDeps = { db, getSession: () => sessionOf(omar) };
        const createResponse = await createCommunityProfilePostRoute(ranaDeps)(
          request('/api/community/profile', 'POST', {
            handle: 'rana-profile-route',
            displayName: 'Rana Fixes',
            bio: 'I fix kitchen mixers and taps.',
            visibility: 'followers',
          }),
        );
        expect(createResponse.status).toBe(201);
        const createdText = JSON.stringify(await createResponse.json());
        for (const secret of [rana.email, rana.name, rana.id]) {
          expect(createdText).not.toContain(secret);
        }

        const ownResponse = await createCommunityProfileGetRoute(ranaDeps)(
          request('/api/community/profile'),
        );
        expect(ownResponse.status).toBe(200);
        const ownBody = (await ownResponse.json()) as { profile: Record<string, unknown> };
        expect(ownBody.profile.visibility).toBe('followers');
        const ownText = JSON.stringify(ownBody);
        for (const secret of [rana.email, rana.name]) {
          expect(ownText).not.toContain(secret);
        }

        const byHandle = createCommunityProfileByHandleGetRoute(omarDeps);
        const hiddenResponse = await byHandle(
          request('/api/community/profiles/rana-profile-route'),
          { params: Promise.resolve({ handle: 'rana-profile-route' }) },
        );
        expect(hiddenResponse.status).toBe(404);

        await updateProfile(rana.id, { visibility: 'everyone' }, { db });
        const publicResponse = await byHandle(
          request('/api/community/profiles/rana-profile-route'),
          { params: Promise.resolve({ handle: 'rana-profile-route' }) },
        );
        expect(publicResponse.status).toBe(200);
        const publicBody = (await publicResponse.json()) as {
          profile: Record<string, unknown>;
        };
        expect(publicBody.profile.handle).toBe('rana-profile-route');
        expect(publicBody.profile.visibility).toBeUndefined();
        expect(publicBody.profile.userId).toBeUndefined();
        const publicText = JSON.stringify(publicBody);
        for (const secret of [rana.email, rana.name, omar.email, omar.name]) {
          expect(publicText).not.toContain(secret);
        }
        expect((await getOwnProfile(rana.id, { db }))?.visibility).toBe('everyone');
      } finally {
        resetEnvForTests();
      }
    });
  });
});
