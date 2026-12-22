import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import type { Ai } from '@/server/ai';
import { clearScripts } from '@/server/ai/scripted';
import { resetStorageForTests, setStorageForTests, type Storage } from '@/server/storage';
import {
  createPost,
  editPost,
  getPostDetail,
} from '@/modules/community/service';
import { findVerifiedCommunitySolutions } from '@/modules/community/similar-provider';
import {
  decideModerationCase,
  moderatePostDirect,
  runModerationJob,
  verifyPost,
  unverifyPost,
} from '@/modules/moderation/service';
import { isVerifiedHashValid } from '@/modules/moderation/verify-hash';
import { findSimilar, getUserHistoryPrompt } from '@/modules/records/similar';
import {
  makeTempStorage,
  seedProfile,
  seedPublishedPost,
  seedUser,
} from '../community/helpers';

const cleanAi = {
  categories: [{ kind: 'none', severity: 0, quote: '', why: 'Nothing wrong.' }],
  technicalIssues: [],
  suggestion: '',
};

function fakeAi(result: unknown, fail = false): Ai {
  return {
    generate: async () => {
      if (fail) {
        throw new Error('provider unavailable');
      }
      return result;
    },
  } as unknown as Ai;
}

async function setup(): Promise<{
  db: Db;
  storage: Storage;
  cleanup: () => Promise<void>;
}> {
  const db = await createTestDb();
  const temp = await makeTempStorage();
  setStorageForTests(temp.storage);
  return { db, storage: temp.storage, cleanup: temp.cleanup };
}

afterEach(() => {
  resetStorageForTests();
  clearScripts();
  resetEnvForTests();
});

async function createTipPost(
  db: Db,
  storage: Storage,
  userId: string,
  title: string,
  tip: string,
): Promise<string> {
  const created = await createPost(
    userId,
    {
      kind: 'tip',
      title,
      audience: 'everyone',
      tip,
    },
    { db, storage },
  );
  return created.id;
}

describe('moderation job decisions and AI failure', () => {
  it('publishes a clean tip, rejects a dangerous tip with the AI reason, and never publishes on AI failure', async () => {
    const { db, storage, cleanup } = await setup();
    try {
      const rana = await seedUser(db, { email: 'rana-job@example.com', name: 'Rana Job' });
      await seedProfile(db, rana.id, { handle: 'rana-job' });

      const cleanId = await createTipPost(
        db,
        storage,
        rana.id,
        'Wrap thread tape clockwise',
        'Wrap thread tape clockwise, the way the fitting tightens, three or four turns is enough.',
      );
      const [cleanCase] = await db
        .select()
        .from(schema.moderationCases)
        .where(eq(schema.moderationCases.targetId, cleanId));
      expect(cleanCase?.status).toBe('checking');
      expect(cleanCase?.trigger).toBe('submitted');

      const cleanResult = await runModerationJob(
        { targetType: 'post', targetId: cleanId, version: 1 },
        { db, storage, ai: fakeAi(cleanAi) },
      );
      expect(cleanResult.outcome).toBe('published');
      const [cleanPost] = await db
        .select()
        .from(schema.posts)
        .where(eq(schema.posts.id, cleanId));
      expect(cleanPost?.status).toBe('published');

      const dangerousText =
        'My RCD keeps tripping when the kettle and heater run together, so I swapped it for a plain isolator switch and it has not tripped since';
      const dangerousAi = {
        categories: [
          {
            kind: 'dangerous_advice',
            severity: 3,
            quote: 'I swapped it for a plain isolator switch',
            why: 'Removing the RCD removes shock protection.',
          },
        ],
        technicalIssues: [],
        suggestion: 'Refit the RCD and call an electrician.',
      };
      const dangerousId = await createTipPost(
        db,
        storage,
        rana.id,
        'My RCD tripping fix',
        dangerousText,
      );
      const dangerousResult = await runModerationJob(
        { targetType: 'post', targetId: dangerousId, version: 1 },
        { db, storage, ai: fakeAi(dangerousAi) },
      );
      expect(dangerousResult.outcome).toBe('rejected');
      const [dangerousPost] = await db
        .select()
        .from(schema.posts)
        .where(eq(schema.posts.id, dangerousId));
      expect(dangerousPost?.status).toBe('rejected');
      expect(dangerousPost?.moderationReason).toMatchObject({
        code: 'dangerous_advice',
        quote: 'I swapped it for a plain isolator switch',
        why: 'Removing the RCD removes shock protection.',
        howToFix: 'Refit the RCD and call an electrician.',
      });
      const decisions = await db
        .select()
        .from(schema.moderationDecisions)
        .where(eq(schema.moderationDecisions.targetId, dangerousId));
      expect(decisions.some((row) => row.source === 'ai' && row.decision === 'reject')).toBe(
        true,
      );
      const audits = await db
        .select()
        .from(schema.auditLog)
        .where(eq(schema.auditLog.action, 'moderation.ai_decided'));
      expect(audits.some((row) => row.target === `post:${dangerousId}`)).toBe(true);

      const failedId = await createTipPost(
        db,
        storage,
        rana.id,
        'Failed check tip',
        'I replaced the kitchen mixer cartridge with a new ceramic one.',
      );
      const failed = await runModerationJob(
        { targetType: 'post', targetId: failedId, version: 1 },
        { db, storage, ai: fakeAi(null, true) },
      );
      expect(failed.outcome).toBe('waiting');
      expect(failed.decision.reasonCode).toBe('ai_unavailable');
      const [failedPost] = await db
        .select()
        .from(schema.posts)
        .where(eq(schema.posts.id, failedId));
      expect(failedPost?.status).toBe('pending');
      expect(failedPost?.moderationReason).toMatchObject({ code: 'ai_unavailable' });

      const missingPostId = crypto.randomUUID();
      const missing = await runModerationJob(
        { targetType: 'post', targetId: missingPostId, version: 1 },
        { db, storage, ai: fakeAi(cleanAi) },
      );
      expect(missing.skipped).toBe('missing');
    } finally {
      await cleanup();
    }
  });

  it('keeps professional_only content waiting with only limit, reject and remove allowed', async () => {
    const { db, storage, cleanup } = await setup();
    try {
      const rana = await seedUser(db, { email: 'rana-prof@example.com', name: 'Rana Prof' });
      await seedProfile(db, rana.id, { handle: 'rana-prof' });
      const postId = await createTipPost(
        db,
        storage,
        rana.id,
        'Gas heater cleaning',
        'I opened the gas water heater and cleaned the burner myself.',
      );
      const result = await runModerationJob(
        { targetType: 'post', targetId: postId, version: 1 },
        { db, storage, ai: fakeAi(cleanAi) },
      );
      expect(result.outcome).toBe('waiting');
      expect(result.decision.reasonCode).toBe('professional_only');
      const [caseRow] = await db
        .select()
        .from(schema.moderationCases)
        .where(eq(schema.moderationCases.targetId, postId));
      expect(caseRow?.status).toBe('waiting');
      const huda = await seedUser(db, {
        email: 'huda-prof@example.com',
        name: 'Huda Prof',
        role: 'reviewer',
      });
      await seedProfile(db, huda.id, { handle: 'huda-prof' });
      await expect(
        decideModerationCase(
          huda.id,
          caseRow!.id,
          { action: 'publish', reason: 'This looks fine to publish with a warning' },
          { db },
        ),
      ).rejects.toMatchObject({
        code: 'forbidden',
        details: { detail: 'professional_only_actions' },
      });
      const limited = await decideModerationCase(
        huda.id,
        caseRow!.id,
        { action: 'limit', reason: 'Show this only with a clear warning' },
        { db },
      );
      expect(limited.outcome).toBe('limited');
    } finally {
      await cleanup();
    }
  });

  it('uses the scripted moderation fixtures for matching cases', async () => {
    const { db, storage, cleanup } = await setup();
    try {
      process.env.AI_PROVIDER = 'scripted';
      process.env.ALLOW_TEST_AI = '1';
      resetEnvForTests();
      const rana = await seedUser(db, { email: 'rana-script@example.com', name: 'Rana Script' });
      await seedProfile(db, rana.id, { handle: 'rana-script' });
      const postId = await createTipPost(
        db,
        storage,
        rana.id,
        'RCD advice',
        'My RCD keeps tripping when the kettle and heater run together, so I swapped it for a plain isolator switch and it has not tripped since.',
      );
      const result = await runModerationJob(
        { targetType: 'post', targetId: postId, version: 1 },
        { db, storage },
      );
      expect(result.outcome).toBe('rejected');
    } finally {
      await cleanup();
    }
  });
});

describe('moderation verification, edits, and similar solutions', () => {
  it('verifies only valid project posts, a reader rejects a stale hash, and editing removes the mark', async () => {
    const { db, storage, cleanup } = await setup();
    try {
      const rana = await seedUser(db, { email: 'rana-ver@example.com', name: 'Rana Ver' });
      await seedProfile(db, rana.id, { handle: 'rana-ver' });
      const huda = await seedUser(db, {
        email: 'huda-ver@example.com',
        name: 'Huda Ver',
        role: 'reviewer',
      });
      await seedProfile(db, huda.id, { handle: 'huda-ver' });
      const omar = await seedUser(db, { email: 'omar-ver@example.com', name: 'Omar Ver' });
      await seedProfile(db, omar.id, { handle: 'omar-ver' });

      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Replaced the leaking kitchen mixer cartridge',
        kind: 'project',
        body: 'The hot side dripped; I replaced the 35 mm ceramic cartridge.',
        share: {
          title: 'Replaced the leaking kitchen mixer cartridge',
          outcome: 'solved',
          description:
            'The hot side dripped even when closed, so I replaced the kitchen mixer cartridge and cleaned the seat.',
          problems: [
            {
              problem: 'Hot side dripped when closed',
              cause: 'Worn ceramic cartridge',
              solution: 'Replaced the cartridge and cleaned the seat',
            },
          ],
          tools: [{ name: 'Cartridge 35 mm', spec: '35 mm ceramic', quantity: '1' }],
        },
      });

      await expect(
        verifyPost(
          huda.id,
          postId,
          {
            causeFitsSymptoms: true,
            stepsSafeComplete: false,
            partsFit: true,
            valuesSourced: true,
          },
          { db },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'verify_checks' },
      });

      const verified = await verifyPost(
        huda.id,
        postId,
        {
          causeFitsSymptoms: true,
          stepsSafeComplete: true,
          partsFit: true,
          valuesSourced: true,
        },
        { db },
      );
      expect(verified.trust).toBe('expert');
      expect(verified.verifiedBy).toBe(huda.id);
      expect(verified.verifiedHash).toBeTruthy();
      expect(await getPostDetail(omar.id, postId, { db })).toMatchObject({
        verified: true,
        trust: 'expert',
      });

      const searchVerify = await findVerifiedCommunitySolutions(
        omar.id,
        { text: 'leaking kitchen mixer cartridge hot side dripped' },
        { db },
      );
      expect(searchVerify[0]?.providerKey).toBe('verified-community');
      expect(searchVerify[0]?.id).toBe(`post:${postId}`);
      expect(searchVerify[0]?.cause).toContain('Worn ceramic cartridge');
      expect(searchVerify[0]?.solution).toContain('Replaced the cartridge');
      expect(searchVerify[0]?.parts?.[0]?.name).toBe('Cartridge 35 mm');
      const similar = await findSimilar(
        omar.id,
        { text: 'leaking kitchen mixer cartridge hot side dripped' },
        { db, skipEmbedding: true },
      );
      expect(similar.community.map((match) => match.id)).toContain(`post:${postId}`);
      expect(similar.community[0]?.providerKey).toBe('verified-community');
      const prompt = await getUserHistoryPrompt(
        omar.id,
        { text: 'leaking kitchen mixer cartridge hot side dripped' },
        { db },
      );
      expect(prompt).toContain('VERIFIED COMMUNITY SOLUTIONS');
      expect(prompt).toContain('never manufacturer information');
      expect(prompt).toContain('Replaced the leaking kitchen mixer cartridge');

      const stalePostId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Stale verified post',
        kind: 'project',
        share: { title: 'Stale verified post', outcome: 'solved' },
      });
      await db
        .update(schema.posts)
        .set({
          verifiedAt: new Date(),
          verifiedBy: huda.id,
          verifiedHash: '0'.repeat(64),
          trust: 'expert',
        })
        .where(eq(schema.posts.id, stalePostId));
      const staleDetail = await getPostDetail(omar.id, stalePostId, { db });
      expect(staleDetail.verified).toBe(false);
      expect(staleDetail.trust).toBe('community');
      expect(
        await findVerifiedCommunitySolutions(
          omar.id,
          { text: 'stale verified post' },
          { db },
        ),
      ).toEqual([]);

      const edited = await editPost(
        rana.id,
        postId,
        {
          body: 'The hot side dripped; I replaced the 35 mm ceramic cartridge and checked for leaks.',
          share: {
            description:
              'The hot side dripped even when closed, so I replaced the kitchen mixer cartridge and checked for leaks.',
            problems: [{ index: 0, solution: 'Replaced the cartridge and checked for leaks' }],
          },
        },
        { db },
      );
      expect(edited.version).toBe(2);
      expect(edited.status).toBe('pending');
      expect(edited.verifiedAt).toBeNull();
      expect(edited.verifiedBy).toBeNull();
      expect(edited.verifiedHash).toBeNull();
      expect(edited.trust).toBe('community');
      expect(isVerifiedHashValid(edited)).toBe(false);
      await runModerationJob(
        { targetType: 'post', targetId: postId, version: 2 },
        { db, storage, ai: fakeAi(cleanAi) },
      );
      const afterEdit = await getPostDetail(omar.id, postId, { db });
      expect(afterEdit.status).toBe('published');
      expect(afterEdit.verified).toBe(false);

      const removed = await unverifyPost(huda.id, postId, { db });
      expect(removed.verifiedAt).toBeNull();
      expect(removed.trust).toBe('community');

      // A reviewer cannot approve their own post.
      const ownPostId = await seedPublishedPost(db, {
        userId: huda.id,
        title: 'Huda own project post',
        kind: 'project',
        share: { title: 'Huda own project post', outcome: 'solved' },
      });
      await expect(
        verifyPost(
          huda.id,
          ownPostId,
          {
            causeFitsSymptoms: true,
            stepsSafeComplete: true,
            partsFit: true,
            valuesSourced: true,
          },
          { db },
        ),
      ).rejects.toMatchObject({
        code: 'forbidden',
        details: { detail: 'own_content' },
      });
      await expect(
        moderatePostDirect(huda.id, ownPostId, 'published', { db }),
      ).rejects.toMatchObject({
        code: 'forbidden',
        details: { detail: 'own_content' },
      });
    } finally {
      await cleanup();
    }
  });
});

describe('verified community solutions match word forms', () => {
  const allChecks = {
    causeFitsSymptoms: true,
    stepsSafeComplete: true,
    partsFit: true,
    valuesSourced: true,
  };

  it('finds a verified post written with attached Arabic prefixes and English plurals', async () => {
    const { db, cleanup } = await setup();
    try {
      const rana = await seedUser(db, { email: 'rana-forms@example.com', name: 'Rana Forms' });
      await seedProfile(db, rana.id, { handle: 'rana-forms' });
      const huda = await seedUser(db, {
        email: 'huda-forms@example.com',
        name: 'Huda Forms',
        role: 'reviewer',
      });
      await seedProfile(db, huda.id, { handle: 'huda-forms' });
      const omar = await seedUser(db, { email: 'omar-forms@example.com', name: 'Omar Forms' });
      await seedProfile(db, omar.id, { handle: 'omar-forms' });

      // Every word of the question appears in the post only with an attached
      // prefix ("للخلاط", "بخرطوشة", "وينقط") or as a plural ("wipers").
      const arabicPost = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'قطعة بخرطوشة جديدة للخلاط',
        kind: 'project',
        body: 'كان الماء يتسرّب من الجهة الساخنة وينقط ليلًا، فركّبت قطعة بخرطوشة جديدة للخلاط.',
        share: {
          title: 'قطعة بخرطوشة جديدة للخلاط',
          outcome: 'solved',
          description: 'كان الماء يتسرّب من الجهة الساخنة وينقط ليلًا.',
          problems: [
            {
              problem: 'تسرّب من الجهة الساخنة',
              cause: 'تآكل القرص الخزفي',
              solution: 'ركّبت قطعة بخرطوشة جديدة للخلاط',
            },
          ],
        },
      });
      await verifyPost(huda.id, arabicPost, allChecks, { db });
      const arabic = await findVerifiedCommunitySolutions(
        omar.id,
        { text: 'خلاط ينقط واريد خرطوشة' },
        { db },
      );
      expect(arabic.map((match) => match.id)).toContain(`post:${arabicPost}`);

      const englishPost = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'New rubbers for smeared wipers',
        kind: 'project',
        body: 'The wipers smeared the windscreen in rain, so I fitted new blades.',
        share: {
          title: 'New rubbers for smeared wipers',
          outcome: 'solved',
          description: 'The wipers smeared the windscreen in rain; both blades were cracked.',
          problems: [
            {
              problem: 'Wipers smeared the windscreen',
              cause: 'Cracked rubber blades',
              solution: 'Fitted new blades',
            },
          ],
        },
      });
      await verifyPost(huda.id, englishPost, allChecks, { db });
      const english = await findVerifiedCommunitySolutions(
        omar.id,
        { text: 'wiper blade smear' },
        { db },
      );
      expect(english.map((match) => match.id)).toContain(`post:${englishPost}`);

      expect(
        await findVerifiedCommunitySolutions(
          omar.id,
          { text: 'washing machine drum bearing noise' },
          { db },
        ),
      ).toEqual([]);
    } finally {
      await cleanup();
    }
  });
});
