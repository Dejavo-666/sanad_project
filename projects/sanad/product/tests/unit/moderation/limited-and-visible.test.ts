import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import * as schema from '@/db/schema';
import { createComment, getPostDetail, listComments } from '@/modules/community/service';
import { exportCommunityUserData } from '@/modules/community/user-data';
import { getHeldFix } from '@/modules/fixes/held';
import {
  afterReport,
  decideModerationCase,
  listModerationCases,
  requestReview,
  verifyPost,
} from '@/modules/moderation/service';
import type { ModerationDecisionAction } from '@/modules/moderation/types';
import { cleanAi } from '../senior/26-moderation/helpers';
import {
  cleanUp,
  REASON,
  setup,
  insertPost,
  insertCase,
  postRow,
  waitingIds,
} from './decision-helpers';

afterEach(cleanUp);

describe('limited and verified content', () => {
  it('shows a limited comment with its warning, keeps it after a dismissed report, and lets the author ask once', async () => {
    const { db, person, rana, huda } = await setup();
    const omar = await person('omar');
    const postId = await insertPost(db, omar.id);
    const comment = await createComment(
      rana.id,
      postId,
      { body: 'I opened the gas water heater and cleaned the burner myself.' },
      { db },
    );
    const [opened] = await db
      .select()
      .from(schema.moderationCases)
      .where(eq(schema.moderationCases.targetId, comment.id));
    await db
      .update(schema.moderationCases)
      .set({ status: 'waiting' })
      .where(eq(schema.moderationCases.id, opened!.id));
    const limited = await decideModerationCase(
      huda.id,
      opened!.id,
      { action: 'limit', reason: REASON },
      { db },
    );
    expect(limited.outcome).toBe('limited');
    const seenBy = async (viewerId: string) =>
      (await listComments(db, viewerId, postId, omar.id)).find(
        (item) => item.id === comment.id,
      );
    const others = await seenBy(omar.id);
    expect(others?.limited).toBe(true);
    expect(others?.moderation).toBeNull();
    expect(JSON.stringify(others)).not.toContain(REASON);
    const own = await seenBy(rana.id);
    expect(own?.moderation).toMatchObject({ status: 'limited', canRequestReview: true });

    await requestReview(rana.id, 'comment', comment.id, { db });
    await expect(
      requestReview(rana.id, 'comment', comment.id, { db }),
    ).rejects.toMatchObject({ details: { detail: 'review_already_requested' } });

    // A plain comment is unchanged: no warning.
    const plain = await createComment(
      rana.id,
      postId,
      { body: 'Thanks, this helped with my tap.' },
      { db },
    );
    const plainView = (await listComments(db, omar.id, postId, omar.id)).find(
      (item) => item.id === plain.id,
    );
    expect(plainView?.limited).toBe(false);
  });

  it('keeps the warning on a limited comment when reports on it are dismissed', async () => {
    const { db, person, rana, huda } = await setup();
    const omar = await person('omar');
    const postId = await insertPost(db, omar.id);
    const comment = await createComment(
      rana.id,
      postId,
      { body: 'Tighten the union nut by hand, then a quarter turn.' },
      { db },
    );
    await db
      .update(schema.comments)
      .set({ status: 'hidden', moderationReason: { code: 'reviewer', why: REASON } })
      .where(eq(schema.comments.id, comment.id));
    const caseId = await insertCase(db, {
      targetType: 'comment',
      targetId: comment.id,
      authorId: rana.id,
      trigger: 'reports',
    });
    const result = await decideModerationCase(
      huda.id,
      caseId,
      { action: 'dismiss', reason: 'The reports do not show a real problem.' },
      { db },
    );
    expect(result.outcome).toBe('limited');
    const view = (await listComments(db, omar.id, postId, omar.id))[0];
    expect(view).toMatchObject({ status: 'published', limited: true });
  });

  it.each(['limit', 'reject', 'remove'] as const)(
    'takes the reviewed mark off a post when a reviewer chooses "%s"',
    async (action: ModerationDecisionAction) => {
      const { db, rana, huda } = await setup();
      const postId = await insertPost(db, rana.id, { kind: 'project' });
      await verifyPost(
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
      expect((await getPostDetail(rana.id, postId, { db })).verified).toBe(true);
      const exported = JSON.stringify(await exportCommunityUserData(rana.id, db));
      expect(exported).not.toContain(huda.id);
      const caseId = await insertCase(db, {
        targetType: 'post',
        targetId: postId,
        authorId: rana.id,
        trigger: 'reports',
      });
      await decideModerationCase(huda.id, caseId, { action, reason: REASON }, { db });
      expect((await getPostDetail(rana.id, postId, { db })).verified).toBe(false);
      expect(await postRow(db, postId)).toMatchObject({
        verifiedAt: null,
        verifiedBy: null,
        verifiedHash: null,
        trust: 'community',
      });
    },
  );
});

describe('what reviewers can open and see', () => {
  it('lets a reviewer open a waiting or held post, but not a turned-down one, and nobody else', async () => {
    const { db, person, rana, huda } = await setup();
    const omar = await person('omar');
    const waiting = await insertPost(db, rana.id, { status: 'pending' });
    const held = await insertPost(db, rana.id, { heldAt: new Date() });
    const rejected = await insertPost(db, rana.id, { status: 'rejected' });
    for (const id of [waiting, held]) {
      expect((await getPostDetail(huda.id, id, { db })).canModerate).toBe(true);
      await expect(getPostDetail(omar.id, id, { db })).rejects.toMatchObject({
        code: 'not_found',
      });
    }
    await expect(getPostDetail(huda.id, rejected, { db })).rejects.toMatchObject({
      code: 'not_found',
    });
  });

  it('returns the content of a held fix only while it is held', async () => {
    const { db, person, rana, huda } = await setup();
    const fixId = crypto.randomUUID();
    await db.insert(schema.fixLibrary).values({
      id: fixId,
      categorySlug: 'plumbing',
      productType: 'Kitchen mixer',
      faultKey: 'Drips from the hot side',
      symptoms: ['Drips when closed'],
      topics: ['cartridge'],
      locale: 'en',
      content: {},
      riskLevel: 'low',
      trust: 'general_ai',
      sourceUserId: rana.id,
      status: 'active',
    });
    expect(await getHeldFix(fixId, db)).toBeNull();
    for (const name of ['omar', 'sami', 'nora']) {
      const reporter = await person(name);
      await db.insert(schema.reports).values({
        id: crypto.randomUUID(),
        reporterId: reporter.id,
        targetType: 'fix',
        targetId: fixId,
        reason: 'wrong',
      });
      await afterReport('fix', fixId, reporter.id, { db });
    }
    expect(await getHeldFix(fixId, db)).toMatchObject({
      symptoms: ['Drips when closed'],
      status: 'review',
    });
    // A warning does not settle a held fix, so its case stays in the queue.
    const [heldCase] = await waitingIds(db, huda);
    await decideModerationCase(huda.id, heldCase!, { action: 'warn', reason: REASON }, { db });
    expect(await waitingIds(db, huda)).toEqual([heldCase]);
  });

  it('hides the evidence and report texts of the reviewer\'s own post', async () => {
    const { db, person, rana, huda } = await setup();
    const omar = await person('omar');
    const postId = await insertPost(db, huda.id, { heldAt: new Date() });
    await db.insert(schema.reports).values({
      id: crypto.randomUUID(),
      reporterId: omar.id,
      targetType: 'post',
      targetId: postId,
      reason: 'wrong',
      details: "The photo shows the car's number plate",
    });
    await insertCase(db, {
      targetType: 'post',
      targetId: postId,
      authorId: huda.id,
      trigger: 'reports',
      quick: { safetyLevel: 'high', links: ['example.com'] },
      ai: cleanAi,
    });
    const own = (
      await listModerationCases({ id: huda.id, role: 'reviewer' }, {}, { db })
    ).items[0]!;
    expect(own).toMatchObject({
      isOwn: true,
      quick: null,
      ai: null,
      reason: null,
      allowedHumanActions: [],
      reports: { count: 1, items: [] },
    });
    expect(JSON.stringify(own)).not.toContain('number plate');
    const other = (
      await listModerationCases({ id: rana.id, role: 'reviewer' }, {}, { db })
    ).items[0]!;
    expect(other.reports.items[0]?.details).toContain('number plate');
    expect(other.quick?.safetyLevel).toBe('high');
  });
});
