import 'server-only';
import { asc, eq, inArray } from 'drizzle-orm';
import {
  practicalReviews,
  practicalSubmissions,
} from '@/db/schema';
import { getAchievementsForUser } from './achievement-views';
import { getSkillProfile } from './service-profile';
import {
  resolveSkillsDb,
  type DbOrSkillsOptions,
} from './service-helpers';
import { toLearnerSubmissionView } from './service-submissions';

export async function exportUserSkillData(
  userId: string,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<{
  profile: Awaited<ReturnType<typeof getSkillProfile>>;
  achievements: Awaited<ReturnType<typeof getAchievementsForUser>>;
  submissions: Array<
    ReturnType<typeof toLearnerSubmissionView> & {
      decisions: Array<{
        id: string;
        decision: string;
        marking: unknown;
        feedback: string | null;
        createdAt: string;
      }>;
    }
  >;
}> {
  const db = await resolveSkillsDb(dbOrOptions);
  const profile = await getSkillProfile(userId, { db });
  const achievements = await getAchievementsForUser(userId, { db });
  const rows = await db
    .select()
    .from(practicalSubmissions)
    .where(eq(practicalSubmissions.userId, userId))
    .orderBy(asc(practicalSubmissions.createdAt), asc(practicalSubmissions.id));
  const ids = rows.map((row) => row.id);
  const reviewRows =
    ids.length > 0
      ? await db
          .select()
          .from(practicalReviews)
          .where(inArray(practicalReviews.submissionId, ids))
          .orderBy(asc(practicalReviews.createdAt), asc(practicalReviews.id))
      : [];
  const reviewsBySubmission = new Map<string, typeof reviewRows>();
  for (const review of reviewRows) {
    const list = reviewsBySubmission.get(review.submissionId) ?? [];
    list.push(review);
    reviewsBySubmission.set(review.submissionId, list);
  }
  const submissions = rows.map((row) => ({
    ...toLearnerSubmissionView(row),
    decisions: (reviewsBySubmission.get(row.id) ?? []).map((review) => ({
      id: review.id,
      decision: review.decision,
      marking: review.marking,
      feedback: review.feedback,
      createdAt: review.createdAt.toISOString(),
    })),
  }));
  return { profile, achievements, submissions };
}
