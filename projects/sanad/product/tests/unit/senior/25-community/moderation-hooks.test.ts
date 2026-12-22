import { describe, expect, it, vi } from 'vitest';
import {
  createPost,
  getPostDetail,
  getPostForModeration,
  listFeed,
  onPostSubmitted,
  publishPost,
} from '@/modules/community/service';
import {
  seedProfile,
  seedPublishedPost,
  seedUser,
} from '../../community/helpers';
import { withCommunityDb } from './helpers';

describe('senior community moderation and post-submitted hooks', () => {
  it('lets only administrators moderate, keeps the first published date and hides non-published posts', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, { email: 'rana-mod@example.com', name: 'Rana Mod' });
      const omar = await seedUser(db, { email: 'omar-mod@example.com', name: 'Omar Mod' });
      const huda = await seedUser(db, {
        email: 'huda-mod@example.com',
        name: 'Huda Mod',
        role: 'admin',
      });
      await seedProfile(db, rana.id, { handle: 'rana-mod', displayName: 'Rana Fixes' });
      await seedProfile(db, omar.id, { handle: 'omar-mod', displayName: 'Omar Fixes' });
      await seedProfile(db, huda.id, { handle: 'huda-mod', displayName: 'Huda Admin' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Wrap thread tape clockwise on the fitting',
        body: 'Wrap thread tape clockwise, the way the fitting tightens.',
        status: 'pending',
        share: {
          title: 'Wrap thread tape clockwise on the fitting',
          outcome: 'solved',
          description: 'Wrap thread tape clockwise, the way the fitting tightens.',
        },
      });

      const moderationRow = await getPostForModeration(postId, { db });
      expect(moderationRow).toMatchObject({
        id: postId,
        userId: rana.id,
        status: 'pending',
        trust: 'community',
      });
      expect(moderationRow?.share).toMatchObject({ outcome: 'solved' });
      expect(await getPostForModeration('missing-post-id', { db })).toBeNull();

      await expect(
        publishPost({ id: omar.id, role: 'user' }, postId, 'published', { db }),
      ).rejects.toMatchObject({ code: 'forbidden', status: 403 });
      await expect(
        publishPost(
          { id: huda.id, role: 'admin' },
          postId,
          'limited' as never,
          { db },
        ),
      ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
      await expect(
        publishPost({ id: huda.id, role: 'admin' }, 'missing-post-id', 'published', { db }),
      ).rejects.toMatchObject({ code: 'not_found', status: 404 });
      await expect(getPostDetail(omar.id, postId, { db })).rejects.toMatchObject({
        code: 'not_found',
      });

      const firstPublished = new Date('2026-12-21T09:00:00.000Z');
      const published = await publishPost(
        { id: huda.id, role: 'admin' },
        postId,
        'published',
        { db, now: firstPublished },
      );
      expect(published.status).toBe('published');
      expect(published.publishedAt?.toISOString()).toBe(firstPublished.toISOString());
      expect((await getPostDetail(omar.id, postId, { db })).id).toBe(postId);
      expect((await listFeed(omar.id, {}, { db })).items.map((item) => item.id)).toContain(
        postId,
      );

      const republished = await publishPost(
        { id: huda.id, role: 'admin' },
        postId,
        'published',
        { db, now: new Date('2026-12-21T10:00:00.000Z') },
      );
      expect(republished.publishedAt?.toISOString()).toBe(firstPublished.toISOString());

      for (const status of ['rejected', 'removed'] as const) {
        const moderated = await publishPost(
          { id: huda.id, role: 'admin' },
          postId,
          status,
          { db, now: new Date('2026-12-21T11:00:00.000Z') },
        );
        expect(moderated.status).toBe(status);
        expect(moderated.publishedAt?.toISOString()).toBe(firstPublished.toISOString());
        await expect(getPostDetail(omar.id, postId, { db })).rejects.toMatchObject({
          code: 'not_found',
          status: 404,
        });
        expect((await listFeed(omar.id, {}, { db })).items.map((item) => item.id)).not.toContain(
          postId,
        );
      }
      expect((await getPostDetail(rana.id, postId, { db })).status).toBe('removed');
    });
  });

  it('calls onPostSubmitted hooks after saving and logs a failing hook without blocking the post', async () => {
    await withCommunityDb(async ({ db, storage }) => {
      const rana = await seedUser(db, { email: 'rana-hook@example.com', name: 'Rana Hook' });
      await seedProfile(db, rana.id, { handle: 'rana-hook', displayName: 'Rana Fixes' });
      const originalHooks = [...onPostSubmitted];
      const seen: string[] = [];
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      onPostSubmitted.length = 0;
      onPostSubmitted.push(async (post) => {
        seen.push(post.id);
        throw new Error('moderation queue unavailable');
      });
      onPostSubmitted.push(async (post) => {
        seen.push(`${post.kind}:${post.status}`);
      });
      try {
        const created = await createPost(
          rana.id,
          {
            kind: 'tip',
            title: 'Wrap thread tape clockwise on the fitting',
            audience: 'everyone',
            tip: 'Wrap thread tape clockwise, the way the fitting tightens, or it unwinds.',
          },
          { db, storage },
        );
        expect(created.status).toBe('pending');
        expect(seen).toEqual([created.id, 'tip:pending']);
        expect(errorSpy).toHaveBeenCalled();
        expect((await getPostForModeration(created.id, { db }))?.status).toBe('pending');
      } finally {
        onPostSubmitted.length = 0;
        onPostSubmitted.push(...originalHooks);
        errorSpy.mockRestore();
      }
    });
  });
});
