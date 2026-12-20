import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { and, eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  decideSubmission,
  getAchievementsForUser,
  getLearningRecord,
  getSkillProfile,
  lookupPublicCertificate,
  submitPractical,
  withdrawSubmission,
} from '@/modules/skills/service';
import {
  markingFor,
  markLevelDone,
  restoreEnv,
  seedApprovedSubmission,
  seedProject,
  seedSkillsUser,
  seedUploadRows,
  setupScriptedEnv,
  tasksForField,
  type SavedEnv,
  type SeededUser,
} from './helpers';

describe('senior practical review edge cases', () => {
  let db: Db;
  let saved: SavedEnv;
  const automotive = tasksForField('automotive');
  const taskId = automotive[0]!.id;
  const notes =
    'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V and DOT date 2319.';

  beforeAll(async () => {
    saved = setupScriptedEnv();
    db = await createTestDb();
  });

  afterAll(() => {
    restoreEnv(saved);
  });

  async function submitFor(
    user: SeededUser,
    task = taskId,
  ): Promise<{ id: string; uploadIds: string[] }> {
    const uploadIds = await seedUploadRows(db, user.id, 'image', 2);
    const submission = await submitPractical(
      user.id,
      task,
      { uploadIds, notes, ownWorkConfirmed: true },
      { db },
    );
    return { id: submission.id, uploadIds };
  }

  it('rejects incomplete, duplicate, negative, out-of-range and unknown marking answers before approving', async () => {
    const learner = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const submission = await submitFor(learner);
    const full = markingFor(taskId);
    expect(full.length).toBeGreaterThanOrEqual(3);

    const badInputs = [
      { decision: 'approved' as const, marking: [] },
      {
        decision: 'approved' as const,
        marking: [full[0]!, full[0]!],
      },
      {
        decision: 'approved' as const,
        marking: [...full.slice(0, -1), { index: full.length, result: 'met' as const }],
      },
      {
        decision: 'approved' as const,
        marking: [{ index: -1, result: 'met' as const }, ...full.slice(1)],
      },
      {
        decision: 'approved' as const,
        marking: full.map((entry) => ({
          index: entry.index,
          result: 'maybe' as unknown as 'met',
        })),
      },
      {
        decision: 'approved' as const,
        marking: full.slice(0, -1),
      },
      {
        decision: 'approved' as const,
        marking: full,
        feedback: 'z'.repeat(4001),
      },
    ];
    for (const input of badInputs) {
      await expect(
        decideSubmission(reviewer.id, submission.id, input, { db }),
      ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    }
    const [rowBefore] = await db
      .select({ status: schema.practicalSubmissions.status })
      .from(schema.practicalSubmissions)
      .where(eq(schema.practicalSubmissions.id, submission.id));
    expect(rowBefore?.status).toBe('submitted');

    const approved = await decideSubmission(
      reviewer.id,
      submission.id,
      { decision: 'approved', marking: full },
      { db },
    );
    expect(approved.status).toBe('approved');
    expect(approved.decisions).toHaveLength(1);
    expect(approved.decisions[0]?.marking).toEqual(full);
  });

  it('requires ten trimmed characters of feedback when returning and records the trimmed feedback once', async () => {
    const learner = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const submission = await submitFor(learner);

    for (const feedback of [
      null,
      '   ',
      '  123456789  ',
      'a'.repeat(4001),
    ]) {
      await expect(
        decideSubmission(
          reviewer.id,
          submission.id,
          { decision: 'returned', feedback },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    }

    const returned = await decideSubmission(
      reviewer.id,
      submission.id,
      {
        decision: 'returned',
        feedback:
          '  The date code is cut off at the right edge. Retake it so all four digits show.  ',
      },
      { db },
    );
    expect(returned.status).toBe('returned');
    expect(returned.feedback).toBe(
      'The date code is cut off at the right edge. Retake it so all four digits show.',
    );
    expect(returned.decisions).toHaveLength(1);
    expect(returned.decisions[0]?.feedback).toBe(returned.feedback);
    await expect(
      decideSubmission(
        reviewer.id,
        submission.id,
        { decision: 'returned', feedback: 'A second return is not allowed.' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });
  });

  it('refuses self-review for reviewers and admins and refuses non-reviewers on every decision path', async () => {
    const reviewerLearner = await seedSkillsUser(db, { role: 'reviewer' });
    const adminLearner = await seedSkillsUser(db, { role: 'admin' });
    const reviewerA = await seedSkillsUser(db, { role: 'reviewer' });
    const reviewerB = await seedSkillsUser(db, { role: 'admin' });
    const plain = await seedSkillsUser(db);

    const reviewerOwn = await submitFor(reviewerLearner);
    await expect(
      decideSubmission(
        reviewerLearner.id,
        reviewerOwn.id,
        { decision: 'approved', marking: markingFor(taskId) },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'forbidden',
      status: 403,
      details: { reason: 'self_review' },
    });

    const adminOwn = await submitFor(adminLearner);
    await expect(
      decideSubmission(
        adminLearner.id,
        adminOwn.id,
        { decision: 'returned', feedback: 'I cannot review my own work.' },
        { db },
      ),
    ).rejects.toMatchObject({ details: { reason: 'self_review' } });

    const approvedForSelfWithdraw = await seedApprovedSubmission(
      db,
      reviewerLearner.id,
      taskId,
      reviewerA.id,
    );
    await expect(
      withdrawSubmission(
        reviewerLearner.id,
        approvedForSelfWithdraw,
        { reason: 'I want to withdraw my own lesson evidence.' },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'forbidden',
      status: 403,
      details: { reason: 'self_review' },
    });

    const otherSubmission = await submitFor(plain);
    await expect(
      decideSubmission(
        plain.id,
        otherSubmission.id,
        { decision: 'returned', feedback: 'A plain user cannot review this.' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'forbidden', status: 403 });
    await expect(
      withdrawSubmission(
        plain.id,
        approvedForSelfWithdraw,
        { reason: 'A plain user cannot withdraw this.' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'forbidden', status: 403 });
    await expect(
      decideSubmission(
        reviewerA.id,
        'missing-submission',
        { decision: 'returned', feedback: 'This submission does not exist.' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      withdrawSubmission(
        reviewerA.id,
        'missing-submission',
        { reason: 'This submission does not exist.' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    const adminDecided = await decideSubmission(
      reviewerB.id,
      otherSubmission.id,
      { decision: 'approved', marking: markingFor(taskId) },
      { db },
    );
    expect(adminDecided.status).toBe('approved');
    const adminWithdrew = await withdrawSubmission(
      reviewerB.id,
      otherSubmission.id,
      { reason: 'The evidence shows a different car than the one named.' },
      { db },
    );
    expect(adminWithdrew.status).toBe('withdrawn');
  });

  it('only withdraws approved work and logs returned, approved and withdrawn decisions immutably', async () => {
    const learner = await seedSkillsUser(db);
    const reviewerA = await seedSkillsUser(db, { role: 'reviewer' });
    const reviewerB = await seedSkillsUser(db, { role: 'reviewer' });
    const first = await submitFor(learner);

    await expect(
      withdrawSubmission(
        reviewerA.id,
        first.id,
        { reason: 'The work is still waiting for review.' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    await decideSubmission(
      reviewerA.id,
      first.id,
      {
        decision: 'returned',
        feedback:
          'The date code is cut off at the right edge. Retake it so all four digits can be read.',
      },
      { db },
    );
    await expect(
      withdrawSubmission(
        reviewerA.id,
        first.id,
        { reason: 'Returned work cannot be withdrawn.' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    const secondUploads = await seedUploadRows(db, learner.id, 'image', 2);
    const second = await submitPractical(
      learner.id,
      taskId,
      { uploadIds: secondUploads, notes, ownWorkConfirmed: true },
      { db },
    );
    const marking = markingFor(taskId);
    await decideSubmission(
      reviewerA.id,
      second.id,
      { decision: 'approved', marking },
      { db },
    );

    await expect(
      withdrawSubmission(
        reviewerB.id,
        second.id,
        { reason: '   \n  ' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    const reason =
      'The close-up was taken from a different car; this approval is withdrawn.';
    const withdrawn = await withdrawSubmission(
      reviewerB.id,
      second.id,
      { reason: `  ${reason}  ` },
      { db },
    );
    expect(withdrawn.status).toBe('withdrawn');
    expect(withdrawn.feedback).toBe(reason);
    expect(withdrawn.decisions.map((entry) => entry.decision).sort()).toEqual([
      'approved',
      'withdrawn',
    ]);
    const approvedDecision = withdrawn.decisions.find(
      (entry) => entry.decision === 'approved',
    );
    const withdrawnDecision = withdrawn.decisions.find(
      (entry) => entry.decision === 'withdrawn',
    );
    expect(approvedDecision?.marking).toEqual(marking);
    expect(withdrawnDecision?.marking).toEqual(marking);
    expect(withdrawnDecision?.feedback).toBe(reason);
    await expect(
      withdrawSubmission(
        reviewerA.id,
        second.id,
        { reason: 'A second withdrawal should conflict.' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    const reviewRows = await db
      .select()
      .from(schema.practicalReviews)
      .where(eq(schema.practicalReviews.submissionId, second.id));
    expect(reviewRows).toHaveLength(2);
    expect(reviewRows.map((row) => row.decision).sort()).toEqual([
      'approved',
      'withdrawn',
    ]);
    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(
        and(
          eq(schema.auditLog.action, 'practical_reviewed'),
          eq(schema.auditLog.target, `practical:${second.id}`),
        ),
      );
    expect(audits.map((row) => row.data.decision).sort()).toEqual([
      'approved',
      'withdrawn',
    ]);
  });

  it('records exactly one decision when an approval and a return happen at the same time', async () => {
    const learner = await seedSkillsUser(db);
    const reviewerA = await seedSkillsUser(db, { role: 'reviewer' });
    const reviewerB = await seedSkillsUser(db, { role: 'reviewer' });
    const submission = await submitFor(learner);

    const results = await Promise.allSettled([
      decideSubmission(
        reviewerA.id,
        submission.id,
        { decision: 'approved', marking: markingFor(taskId) },
        { db },
      ),
      decideSubmission(
        reviewerB.id,
        submission.id,
        {
          decision: 'returned',
          feedback: 'The blurred photo needs to be retaken in good daylight.',
        },
        { db },
      ),
    ]);
    expect(results.filter((entry) => entry.status === 'fulfilled')).toHaveLength(1);
    const rejected = results.filter(
      (entry): entry is PromiseRejectedResult => entry.status === 'rejected',
    );
    expect(rejected).toHaveLength(1);
    expect(rejected[0]!.reason).toMatchObject({ code: 'conflict', status: 409 });

    const rows = await db
      .select()
      .from(schema.practicalReviews)
      .where(eq(schema.practicalReviews.submissionId, submission.id));
    expect(rows).toHaveLength(1);
    const [stored] = await db
      .select({ status: schema.practicalSubmissions.status })
      .from(schema.practicalSubmissions)
      .where(eq(schema.practicalSubmissions.id, submission.id));
    expect(stored?.status).toBe(rows[0]?.decision);
    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(
        and(
          eq(schema.auditLog.action, 'practical_reviewed'),
          eq(schema.auditLog.target, `practical:${submission.id}`),
        ),
      );
    expect(audits).toHaveLength(1);
  });

  it('records one withdrawal when two reviewers withdraw at the same time', async () => {
    const learner = await seedSkillsUser(db);
    const reviewerA = await seedSkillsUser(db, { role: 'reviewer' });
    const reviewerB = await seedSkillsUser(db, { role: 'admin' });
    const submissionId = await seedApprovedSubmission(
      db,
      learner.id,
      taskId,
      reviewerA.id,
    );
    const results = await Promise.allSettled([
      withdrawSubmission(
        reviewerA.id,
        submissionId,
        { reason: 'The evidence belonged to another learner in the workshop.' },
        { db },
      ),
      withdrawSubmission(
        reviewerB.id,
        submissionId,
        { reason: 'The close-up was taken from a different vehicle.' },
        { db },
      ),
    ]);
    expect(results.filter((entry) => entry.status === 'fulfilled')).toHaveLength(1);
    const rejected = results.filter(
      (entry): entry is PromiseRejectedResult => entry.status === 'rejected',
    );
    expect(rejected).toHaveLength(1);
    expect(rejected[0]!.reason).toMatchObject({ code: 'conflict', status: 409 });
    const rows = await db
      .select()
      .from(schema.practicalReviews)
      .where(eq(schema.practicalReviews.submissionId, submissionId));
    expect(rows.map((row) => row.decision).sort()).toEqual([
      'approved',
      'withdrawn',
    ]);
  });

  it('revokes the practical achievement, lowers the level, invalidates the code and issues a new code after resubmission', async () => {
    const isolated = await createTestDb();
    const learner = await seedSkillsUser(isolated);
    const reviewerA = await seedSkillsUser(isolated, { role: 'reviewer' });
    const reviewerB = await seedSkillsUser(isolated, { role: 'admin' });
    await markLevelDone(isolated, learner.id, 'automotive', 1);
    await markLevelDone(isolated, learner.id, 'automotive', 2);
    await markLevelDone(isolated, learner.id, 'automotive', 3);
    for (let index = 0; index < 4; index += 1) {
      await seedProject(isolated, learner.id, {
        categorySlug: 'automotive-brakes',
        status: 'completed',
        outcome: 'solved',
      });
    }
    const uploadIds = await seedUploadRows(isolated, learner.id, 'image', 2);
    const submitted = await submitPractical(
      learner.id,
      taskId,
      { uploadIds, notes, ownWorkConfirmed: true },
      { db: isolated },
    );
    await decideSubmission(
      reviewerA.id,
      submitted.id,
      { decision: 'approved', marking: markingFor(taskId) },
      { db: isolated },
    );
    const before = await getSkillProfile(learner.id, { db: isolated });
    expect(
      before.categories.find((entry) => entry.slug === 'automotive')?.level,
    ).toBe('advanced');
    const firstAchievement = before.achievements.find(
      (entry) => entry.kind === 'practical' && entry.refId === submitted.id,
    )!;
    const firstCode = firstAchievement.publicCode!;
    expect(await lookupPublicCertificate(firstCode, 'en', { db: isolated })).not.toBeNull();

    await withdrawSubmission(
      reviewerB.id,
      submitted.id,
      { reason: 'The sidewall photo was copied from a different car listing.' },
      { db: isolated },
    );
    const after = await getSkillProfile(learner.id, { db: isolated });
    expect(
      after.categories.find((entry) => entry.slug === 'automotive')?.level,
    ).toBe('intermediate');
    expect(
      after.achievements.find((entry) => entry.id === firstAchievement.id)?.revokedAt,
    ).not.toBeNull();
    expect(await lookupPublicCertificate(firstCode, 'en', { db: isolated })).toBeNull();
    const record = await getLearningRecord(learner.id, 'en', { db: isolated });
    expect(record.practicalsWithdrawn.map((entry) => entry.id)).toContain(
      firstAchievement.id,
    );
    expect(record.practicalsApproved.map((entry) => entry.id)).not.toContain(
      firstAchievement.id,
    );

    const second = await submitPractical(
      learner.id,
      taskId,
      {
        uploadIds: await seedUploadRows(isolated, learner.id, 'image', 2),
        notes: `${notes} Retaken in daylight so every DOT digit is sharp.`,
        ownWorkConfirmed: true,
      },
      { db: isolated },
    );
    expect(second.status).toBe('submitted');
    await decideSubmission(
      reviewerA.id,
      second.id,
      { decision: 'approved', marking: markingFor(taskId) },
      { db: isolated },
    );
    const again = await getSkillProfile(learner.id, { db: isolated });
    expect(
      again.categories.find((entry) => entry.slug === 'automotive')?.level,
    ).toBe('advanced');
    const secondAchievement = (
      await getAchievementsForUser(learner.id, { db: isolated })
    ).find((entry) => entry.kind === 'practical' && entry.refId === second.id)!;
    expect(secondAchievement.publicCode).toBeTruthy();
    expect(secondAchievement.publicCode).not.toBe(firstCode);
    expect(
      await lookupPublicCertificate(secondAchievement.publicCode!, 'en', {
        db: isolated,
      }),
    ).not.toBeNull();
  });

});
