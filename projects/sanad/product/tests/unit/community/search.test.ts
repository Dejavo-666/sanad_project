import { describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import {
  blockUser,
  followUser,
} from '@/modules/community/service';
import { communitySearchProvider, searchCommunityPostRows } from '@/modules/community/search-provider';
import { search } from '@/modules/search/service';
import {
  seedProfile,
  seedPublishedPost,
  seedUser,
} from './helpers';

describe('community search provider', () => {
  it('finds visible word matches and hides followers-only, blocked and pending posts', async () => {
    const db = await createTestDb();
    const rana = await seedUser(db, { email: 's1@example.com', name: 'Rana' });
    await seedProfile(db, rana.id, { handle: 'srana' });
    const omar = await seedUser(db, { email: 's2@example.com', name: 'Omar' });
    await seedProfile(db, omar.id, { handle: 'somar' });

    const publicId = await seedPublishedPost(db, {
      userId: rana.id,
      title: 'Wrap thread tape clockwise',
      share: {
        title: 'Wrap thread tape clockwise',
        outcome: 'solved',
        description: 'Wrap thread tape clockwise, the way the fitting tightens.',
      },
    });
    const followersId = await seedPublishedPost(db, {
      userId: rana.id,
      title: 'Thread tape on followers post',
      audience: 'followers',
      share: {
        title: 'Thread tape on followers post',
        outcome: 'solved',
        description: 'Secret thread tape details.',
      },
    });
    const pendingId = await seedPublishedPost(db, {
      userId: rana.id,
      title: 'Thread tape pending',
      status: 'pending',
    });

    const rows = await searchCommunityPostRows(
      { id: omar.id, locale: 'en' },
      'thread tape',
      10,
      { db },
    );
    expect(rows.map((row) => row.id)).toEqual([publicId]);

    await followUser(omar.id, { handle: 'srana' }, { db });
    const followedRows = await searchCommunityPostRows(
      { id: omar.id, locale: 'en' },
      'thread tape',
      10,
      { db },
    );
    expect(followedRows.map((row) => row.id)).toEqual(
      expect.arrayContaining([publicId, followersId]),
    );
    expect(followedRows.map((row) => row.id)).not.toContain(pendingId);

    await blockUser(rana.id, { handle: 'somar' }, { db });
    expect(
      await searchCommunityPostRows(
        { id: omar.id, locale: 'en' },
        'thread tape',
        10,
        { db },
      ),
    ).toEqual([]);

    const result = await search(
      { id: rana.id, locale: 'en' },
      'thread tape',
      { type: 'community' },
      { db, disableMeaning: true },
    );
    expect(result.hits.map((hit) => hit.href)).toContain(
      `/en/community/${publicId}`,
    );

    const hits = await communitySearchProvider.search(
      { id: rana.id, locale: 'en' },
      {
        raw: 'thread tape',
        cleaned: 'thread tape',
        text: 'thread tape',
        normalized: 'thread tape',
        words: ['thread', 'tape'],
        meaningWords: ['thread', 'tape'],
        codes: [],
        sizes: [],
        manufacturers: [],
        categories: [],
        tools: [],
        localTerms: [],
      },
      10,
      {
        db,
        queryVector: null,
        queryContext: { manufacturers: [], categories: [], localTerms: [] },
        filters: { onlyMine: false, sort: 'best' },
        locale: 'en',
        country: null,
        now: new Date(),
      },
    );
    expect(hits.map((hit) => hit.href)).toContain(`/en/community/${publicId}`);
  });
});
