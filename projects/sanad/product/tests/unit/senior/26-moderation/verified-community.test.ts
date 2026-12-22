import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  resetStorageForTests,
  setStorageForTests,
} from '@/server/storage';
import {
  findVerifiedCommunitySolutions,
} from '@/modules/community/similar-provider';
import {
  communitySearchProvider,
  searchCommunityPostRows,
} from '@/modules/community/search-provider';
import {
  unverifyPost,
  verifyPost,
} from '@/modules/moderation/service';
import {
  canonicalVerificationPayload,
  computeVerifiedHash,
  isVerifiedHashValid,
} from '@/modules/moderation/verify-hash';
import {
  formatVerifiedCommunityPrompt,
  getUserHistoryPrompt,
} from '@/modules/records/similar';
import { VERIFIED_COMMUNITY_PROMPT_HEADER } from '@/modules/records/prompts';
import {
  renderAssistantContextText,
  type AssistantContext,
} from '@/modules/assistant/context';
import {
  makeTempStorage,
  seedProfile,
  seedPublishedPost,
  seedUser,
} from '../../community/helpers';

const ALL_CHECKS = {
  causeFitsSymptoms: true,
  stepsSafeComplete: true,
  partsFit: true,
  valuesSourced: true,
};

async function setup(): Promise<{
  db: Db;
  cleanup: () => Promise<void>;
}> {
  const db = await createTestDb();
  const temp = await makeTempStorage();
  setStorageForTests(temp.storage);
  return { db, cleanup: temp.cleanup };
}

afterEach(() => {
  resetStorageForTests();
});

async function seedPeople(db: Db) {
  const rana = await seedUser(db, { email: 'rana-ver@example.com', name: 'Rana' });
  const omar = await seedUser(db, { email: 'omar-ver@example.com', name: 'Omar' });
  const huda = await seedUser(db, {
    email: 'huda-ver@example.com',
    name: 'Huda',
    role: 'reviewer',
  });
  await seedProfile(db, rana.id, { handle: 'rana-ver' });
  await seedProfile(db, omar.id, { handle: 'omar-ver' });
  await seedProfile(db, huda.id, { handle: 'huda-ver' });
  return { rana, omar, huda };
}

describe('senior verified community solutions', () => {
  it('hashes canonical post fields stable by key order and sensitive to any change', () => {
    const fields = {
      title: 'Replaced the leaking kitchen mixer cartridge',
      body: 'The hot side dripped; I replaced the cartridge.',
      share: { b: 2, a: { d: 4, c: 3 } },
      videoDescription: 'A short clip of the finished repair.',
      version: 1,
    };
    const reordered = {
      ...fields,
      share: { a: { c: 3, d: 4 }, b: 2 },
    };
    const hash = computeVerifiedHash(fields);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(computeVerifiedHash(reordered)).toBe(hash);
    expect(canonicalVerificationPayload(fields)).toContain('"share"');
    expect(computeVerifiedHash({ ...fields, title: 'Changed' })).not.toBe(hash);
    expect(computeVerifiedHash({ ...fields, body: 'Changed' })).not.toBe(hash);
    expect(computeVerifiedHash({ ...fields, version: 2 })).not.toBe(hash);
    expect(
      computeVerifiedHash({
        ...fields,
        share: { ...fields.share, b: 3 },
      }),
    ).not.toBe(hash);
    const valid = {
      ...fields,
      verifiedAt: new Date(),
      verifiedHash: hash,
    };
    expect(isVerifiedHashValid(valid)).toBe(true);
    expect(isVerifiedHashValid({ ...valid, body: 'Changed later' })).toBe(false);
    expect(isVerifiedHashValid({ ...valid, verifiedAt: null })).toBe(false);
    expect(isVerifiedHashValid({ ...valid, verifiedHash: null })).toBe(false);
  });

  it('verifies and unverifies idempotently and records one decision per change', async () => {
    const { db, cleanup } = await setup();
    try {
      const { rana, huda } = await seedPeople(db);
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Replaced the leaking kitchen mixer cartridge',
        body: 'The hot side dripped; I replaced the cartridge.',
        kind: 'project',
        share: {
          title: 'Replaced the leaking kitchen mixer cartridge',
          outcome: 'solved',
          description: 'The hot side dripped; I replaced the cartridge.',
        },
      });
      const first = await verifyPost(huda.id, postId, ALL_CHECKS, { db });
      const second = await verifyPost(huda.id, postId, ALL_CHECKS, { db });
      expect(second.verifiedHash).toBe(first.verifiedHash);
      expect(second.trust).toBe('expert');
      const verifyDecisions = await db
        .select()
        .from(schema.moderationDecisions)
        .where(eq(schema.moderationDecisions.targetId, postId));
      expect(verifyDecisions.filter((row) => row.decision === 'verify')).toHaveLength(1);
      const removed = await unverifyPost(huda.id, postId, { db });
      const removedAgain = await unverifyPost(huda.id, postId, { db });
      expect(removed.verifiedAt).toBeNull();
      expect(removedAgain.verifiedAt).toBeNull();
      expect(removedAgain.trust).toBe('community');
      const decisionsAfter = await db
        .select()
        .from(schema.moderationDecisions)
        .where(eq(schema.moderationDecisions.targetId, postId));
      expect(decisionsAfter.filter((row) => row.decision === 'verify')).toHaveLength(1);
      expect(decisionsAfter.filter((row) => row.decision === 'unverify')).toHaveLength(1);
    } finally {
      await cleanup();
    }
  });

  it('finds Arabic verified solutions when query and post both use the definite article', async () => {
    const { db, cleanup } = await setup();
    try {
      const { rana, omar, huda } = await seedPeople(db);
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'الخرطوشة',
        body: 'الخرطوشة',
        kind: 'project',
        share: {
          title: 'الخرطوشة',
          outcome: 'solved',
          description: 'الخرطوشة',
        },
      });
      await verifyPost(huda.id, postId, ALL_CHECKS, { db });
      const results = await findVerifiedCommunitySolutions(
        omar.id,
        { text: 'الخرطوشة' },
        { db },
      );
      expect(results.map((result) => result.id)).toContain(`post:${postId}`);
    } finally {
      await cleanup();
    }
  });

  it('scores a verified solution from the query word share and enforces the 30 percent floor', async () => {
    const { db, cleanup } = await setup();
    try {
      const { rana, omar, huda } = await seedPeople(db);
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Kitchen mixer cartridge replacement',
        body: 'Kitchen mixer cartridge replacement steps.',
        kind: 'project',
        share: {
          title: 'Kitchen mixer cartridge replacement',
          outcome: 'solved',
          description: 'Kitchen mixer cartridge replacement steps.',
          problems: [
            {
              problem: 'Hot side drip',
              cause: 'Worn ceramic cartridge',
              solution: 'Replaced the cartridge',
            },
          ],
          tools: [
            { name: 'Hex key', spec: '2.5 mm', quantity: '1' },
          ],
        },
      });
      await verifyPost(huda.id, postId, ALL_CHECKS, { db });

      const atFloor = await findVerifiedCommunitySolutions(
        omar.id,
        {
          text: 'kitchen mixer cartridge alpha beta gamma delta epsilon zeta eta',
        },
        { db },
      );
      expect(atFloor).toHaveLength(1);
      expect(atFloor[0]).toMatchObject({
        id: `post:${postId}`,
        providerKey: 'verified-community',
        fault: 'Kitchen mixer cartridge replacement steps.',
        cause: 'Worn ceramic cartridge',
        solution: 'Replaced the cartridge',
      });
      expect(atFloor[0]!.score).toBeCloseTo(0.685, 5);
      expect(atFloor[0]!.parts?.[0]?.name).toBe('Hex key');
      expect(atFloor[0]!.tools?.[0]?.name).toBe('Hex key');

      const belowFloor = await findVerifiedCommunitySolutions(
        omar.id,
        {
          text: 'kitchen mixer alpha beta gamma delta epsilon zeta eta theta',
        },
        { db },
      );
      expect(belowFloor).toEqual([]);
    } finally {
      await cleanup();
    }
  });

  it('leaves out own, limited, held and unverified posts from verified community results', async () => {
    const { db, cleanup } = await setup();
    try {
      const { rana, omar, huda } = await seedPeople(db);
      const ownId = await seedPublishedPost(db, {
        userId: omar.id,
        title: 'zqxwown verified project',
        body: 'zqxwown own body',
        kind: 'project',
      });
      await verifyPost(huda.id, ownId, ALL_CHECKS, { db });

      const limitedId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'zqxwlimited verified project',
        body: 'zqxwlimited body',
        kind: 'project',
      });
      await verifyPost(huda.id, limitedId, ALL_CHECKS, { db });
      await db
        .update(schema.posts)
        .set({ status: 'limited' })
        .where(eq(schema.posts.id, limitedId));

      const heldId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'zqxwheld verified project',
        body: 'zqxwheld body',
        kind: 'project',
      });
      await verifyPost(huda.id, heldId, ALL_CHECKS, { db });
      await db
        .update(schema.posts)
        .set({ heldAt: new Date() })
        .where(eq(schema.posts.id, heldId));

      await seedPublishedPost(db, {
        userId: rana.id,
        title: 'zqxwplain unverified project',
        body: 'zqxwplain body',
        kind: 'project',
      });

      const validId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'zqxwvalid verified project',
        body: 'zqxwvalid body',
        kind: 'project',
      });
      await verifyPost(huda.id, validId, ALL_CHECKS, { db });

      for (const text of ['zqxwown', 'zqxwlimited', 'zqxwheld', 'zqxwplain']) {
        expect(
          await findVerifiedCommunitySolutions(omar.id, { text }, { db }),
        ).toEqual([]);
      }
      const found = await findVerifiedCommunitySolutions(
        omar.id,
        { text: 'zqxwvalid' },
        { db },
      );
      expect(found.map((result) => result.id)).toEqual([`post:${validId}`]);
    } finally {
      await cleanup();
    }
  });

  it('searches published and verified posts with 1.05 weight and leaves out limited and held posts', async () => {
    const { db, cleanup } = await setup();
    try {
      const { rana, omar, huda } = await seedPeople(db);
      const unverifiedId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'zorp unverified tip',
        body: 'zorp body one',
        kind: 'project',
      });
      const verifiedId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'zorp verified tip',
        body: 'zorp body two',
        kind: 'project',
      });
      await verifyPost(huda.id, verifiedId, ALL_CHECKS, { db });
      const limitedId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'zorp limited tip',
        body: 'zorp body three',
        kind: 'project',
      });
      await db
        .update(schema.posts)
        .set({ status: 'limited' })
        .where(eq(schema.posts.id, limitedId));
      const heldId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'zorp held tip',
        body: 'zorp body four',
        kind: 'project',
      });
      await db
        .update(schema.posts)
        .set({ heldAt: new Date() })
        .where(eq(schema.posts.id, heldId));

      const rows = await searchCommunityPostRows(
        { id: omar.id, locale: 'en' },
        'zorp',
        10,
        { db },
      );
      expect(rows.map((row) => row.id).sort()).toEqual(
        [unverifiedId, verifiedId].sort(),
      );

      const hits = await communitySearchProvider.search(
        { id: omar.id, locale: 'en' },
        {
          raw: 'zorp',
          cleaned: 'zorp',
          text: 'zorp',
          normalized: 'zorp',
          words: ['zorp'],
          meaningWords: ['zorp'],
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
      const verifiedHit = hits.find(
        (hit) => hit.href === `/en/community/${verifiedId}`,
      );
      const unverifiedHit = hits.find(
        (hit) => hit.href === `/en/community/${unverifiedId}`,
      );
      expect(verifiedHit?.trust).toBe('expert');
      expect(unverifiedHit?.trust).toBe('community');
      expect(verifiedHit?.score ?? 0).toBeGreaterThan(unverifiedHit?.score ?? 0);
      expect(hits.map((hit) => hit.href)).not.toContain(
        `/en/community/${limitedId}`,
      );
      expect(hits.map((hit) => hit.href)).not.toContain(
        `/en/community/${heldId}`,
      );
    } finally {
      await cleanup();
    }
  });

  it('adds verified community solutions to guide prompts and assistant context without calling them manufacturer information', async () => {
    const { db, cleanup } = await setup();
    try {
      const { rana, omar, huda } = await seedPeople(db);
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Replaced the kitchen mixer cartridge',
        body: 'The hot side dripped; I replaced the cartridge.',
        kind: 'project',
        share: {
          title: 'Replaced the kitchen mixer cartridge',
          outcome: 'solved',
          description: 'The hot side dripped; I replaced the cartridge.',
          problems: [
            {
              problem: 'Hot side drip',
              cause: 'Worn cartridge',
              solution: 'Replaced cartridge',
            },
          ],
        },
      });
      await verifyPost(huda.id, postId, ALL_CHECKS, { db });

      const prompt = await getUserHistoryPrompt(
        omar.id,
        { text: 'leaking kitchen mixer cartridge drip' },
        { db },
      );
      expect(prompt).toContain(VERIFIED_COMMUNITY_PROMPT_HEADER);
      expect(prompt).toContain('never manufacturer information');
      expect(prompt).toContain('Replaced the kitchen mixer cartridge');
      expect(prompt).toMatch(/user history, unverified/i);

      expect(formatVerifiedCommunityPrompt([], 'en')).toContain(
        '(none)',
      );
      expect(formatVerifiedCommunityPrompt([], 'ar')).toContain(
        'حلول مجتمعية',
      );

      const context: AssistantContext = {
        projectId: 'project-1',
        projectTitle: 'Kitchen mixer repair',
        projectGoal: 'Stop the hot side dripping',
        conversationId: null,
        locale: 'en',
        question: 'Why does my mixer drip?',
        stepKey: null,
        guideId: null,
        guide: null,
        step: null,
        otherSteps: [],
        product: null,
        risk: null,
        riskLevel: 'low',
        measurements: [],
        farmDesign: null,
        facts: [],
        notes: [],
        projectProblems: [],
        tickedItems: [],
        tickedTools: [],
        tickedMaterials: [],
        summary: null,
        recentMessages: [],
        passages: [],
        verifiedCommunity: [
          {
            id: `post:${postId}`,
            providerKey: 'verified-community',
            title: 'Replaced the kitchen mixer cartridge',
            fault: 'Hot side drip',
            cause: 'Worn cartridge',
            solution: 'Replaced cartridge',
            parts: [{ name: 'Cartridge 35 mm' }],
            tools: [{ name: 'Hex key' }],
            outcome: 'solved',
          },
        ],
        photos: {
          newUploadIds: [],
          earlierStepPhotoId: null,
          expectedPhotoUploadId: null,
          expectedVisualId: null,
          expectedVisualLabels: [],
        },
        imageUploadIds: [],
        allowedNumbers: [],
        failedAttempts: 0,
        safetyChecks: [],
        physicalChecks: [],
        allSafetyTicked: false,
        text: '',
        tokenEstimate: 0,
      };
      const rendered = renderAssistantContextText(context);
      expect(rendered).toContain(`12. ${VERIFIED_COMMUNITY_PROMPT_HEADER}`);
      expect(rendered).toContain('Replaced the kitchen mixer cartridge');
      expect(rendered).toContain('Worn cartridge');
      expect(rendered).not.toMatch(/manufacturer document/i);
    } finally {
      await cleanup();
    }
  });
});
