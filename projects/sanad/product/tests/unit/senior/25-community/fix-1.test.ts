import { describe, expect, it } from 'vitest';
import { createUpload } from '@/modules/uploads/service';
import { createPost, listFeed } from '@/modules/community/service';
import { searchCommunityPostRows } from '@/modules/community/search-provider';
import {
  createTestImageUpload,
  seedProfile,
  seedPublishedPost,
  seedUser,
} from '../../community/helpers';
import { makeWebm, withCommunityDb } from './helpers';

describe('senior community fix round 1', () => {
  it('re-reads a WebM container when a generic upload supplied a short duration', async () => {
    await withCommunityDb(async ({ db, storage }) => {
      const rana = await seedUser(db, {
        email: 'rana-fix-webm@example.com',
        name: 'Rana WebM',
      });
      await seedProfile(db, rana.id, {
        handle: 'rana-fix-webm',
        displayName: 'Rana Fixes',
      });
      const video = await createUpload(
        {
          userId: rana.id,
          data: makeWebm({ seconds: 61 }),
          originalName: 'leaking-mixer.webm',
          durationS: 10,
        },
        { db, storage },
      );
      const posterUploadId = await createTestImageUpload(db, storage, rana.id);
      await expect(
        createPost(
          rana.id,
          {
            kind: 'video',
            title: 'Shows the leaking kitchen mixer valve',
            audience: 'everyone',
            videoDescription:
              'A short clip showing the mixer valve leaking under the sink.',
            videoUploadId: video.id,
            posterUploadId,
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        status: 400,
        details: { detail: 'too_long' },
      });
    });
  });

  it('searches share values but not nested keys, and rejects unknown categories on tips', async () => {
    await withCommunityDb(async ({ db, storage }) => {
      const rana = await seedUser(db, {
        email: 'rana-fix-search@example.com',
        name: 'Rana Search',
      });
      const omar = await seedUser(db, {
        email: 'omar-fix-search@example.com',
        name: 'Omar Search',
      });
      await seedProfile(db, rana.id, {
        handle: 'rana-fix-search',
        displayName: 'Rana Fixes',
      });
      await seedProfile(db, omar.id, {
        handle: 'omar-fix-search',
        displayName: 'Omar Fixes',
      });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Repaired the shower mixer valve',
        share: {
          title: 'Repaired the shower mixer valve',
          outcome: 'solved',
          problems: [
            {
              problem: 'Shower ran cold',
              cause: 'Worn valve',
              solution: 'Fitted a new cartridge',
            },
          ],
        },
      });

      expect(
        await searchCommunityPostRows(
          { id: omar.id, locale: 'en' },
          'solution',
          10,
          { db },
        ),
      ).toEqual([]);
      const rows = await searchCommunityPostRows(
        { id: omar.id, locale: 'en' },
        'cartridge',
        10,
        { db },
      );
      expect(rows.map((row) => row.id)).toContain(postId);

      await expect(
        createPost(
          rana.id,
          {
            kind: 'tip',
            title: 'Wrap thread tape clockwise on the fitting',
            audience: 'everyone',
            tip: 'Wrap thread tape clockwise, the way the fitting tightens.',
            categorySlug: 'not-a-real-category',
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        status: 400,
      });
      expect((await listFeed(omar.id, { q: 'shower' }, { db })).items.map((item) => item.id))
        .toContain(postId);
    });
  });
});
