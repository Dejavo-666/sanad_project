import 'server-only';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import type { Db } from '@/db/client';
import { AppError } from '@/lib/errors';
import type { SessionUser } from '@/server/auth';
import { apiRoute } from '@/server/http';
import type { Storage } from '@/server/storage';
import {
  decideSubmission,
  getLearnerSubmission,
  listLearnerSubmissions,
  submitPractical,
  withdrawSubmission,
} from './service';
import { getAchievementsForUser } from './achievement-views';
import { setAchievementVisibility } from './service-certificates';
import { getSkillProfile } from './service-profile';
import {
  getReviewSubmissionForReviewer,
  listReviewQueue,
} from './service-review-view';
import {
  achievementVisibilitySchema,
  practicalSubmitSchema,
  reviewDecisionSchema,
  reviewWithdrawSchema,
} from './types';

export type SkillsRouteDeps = {
  db?: Db;
  storage?: Storage;
  getSession?: (req: Request) => Promise<SessionUser | null>;
};

const submissionsQuerySchema = z.object({
  submissionId: z.string().trim().min(1).optional(),
});

function requireParam(
  params: Record<string, string>,
  name: string,
): string {
  const value = params[name]?.trim();
  if (!value) throw new AppError('not_found', 404);
  return value;
}

export function createSkillsGetRoute(deps: SkillsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user }) => ({
      profile: await getSkillProfile(user.id, { db: deps.db }),
    }),
  );
}

export function createAchievementsGetRoute(deps: SkillsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user }) => ({
      achievements: await getAchievementsForUser(user.id, { db: deps.db }),
    }),
  );
}

export function createAchievementVisibilityPatchRoute(
  deps: SkillsRouteDeps = {},
) {
  return apiRoute(
    {
      auth: 'user',
      body: achievementVisibilitySchema,
      getSession: deps.getSession,
    },
    async ({ user, body }) => ({
      achievement: await setAchievementVisibility(user.id, body, {
        db: deps.db,
      }),
    }),
  );
}

export function createPracticalSubmitPostRoute(deps: SkillsRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: practicalSubmitSchema,
      getSession: deps.getSession,
    },
    async ({ user, body, params }) => {
      const taskId = requireParam(params, 'id');
      const submission = await submitPractical(user.id, taskId, body, {
        db: deps.db,
      });
      return NextResponse.json({ submission }, { status: 201 });
    },
  );
}

export function createPracticalSubmissionsGetRoute(
  deps: SkillsRouteDeps = {},
) {
  return apiRoute(
    {
      auth: 'user',
      query: submissionsQuerySchema,
      getSession: deps.getSession,
    },
    async ({ user, query, params }) => {
      const taskId = requireParam(params, 'id');
      if (query.submissionId) {
        const submission = await getLearnerSubmission(
          user.id,
          query.submissionId,
          { db: deps.db },
        );
        if (submission.taskId !== taskId) {
          throw new AppError('not_found', 404);
        }
        return { submission };
      }
      return {
        submissions: await listLearnerSubmissions(user.id, taskId, {
          db: deps.db,
        }),
      };
    },
  );
}

export function createPracticalSubmissionGetRoute(
  deps: SkillsRouteDeps = {},
) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const taskId = requireParam(params, 'id');
      const submissionId = requireParam(params, 'submissionId');
      const submission = await getLearnerSubmission(
        user.id,
        submissionId,
        { db: deps.db },
      );
      if (submission.taskId !== taskId) {
        throw new AppError('not_found', 404);
      }
      return { submission };
    },
  );
}

export function createReviewQueueGetRoute(deps: SkillsRouteDeps = {}) {
  return apiRoute(
    { auth: 'reviewer', getSession: deps.getSession },
    async ({ user }) => ({
      items: await listReviewQueue(user.id, { db: deps.db }),
    }),
  );
}

export function createReviewDetailGetRoute(deps: SkillsRouteDeps = {}) {
  return apiRoute(
    { auth: 'reviewer', getSession: deps.getSession },
    async ({ user, params }) => ({
      submission: await getReviewSubmissionForReviewer(
        user.id,
        requireParam(params, 'id'),
        { db: deps.db },
      ),
    }),
  );
}

export function createReviewDecisionPostRoute(deps: SkillsRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'reviewer',
      body: reviewDecisionSchema,
      getSession: deps.getSession,
    },
    async ({ user, body, params }) => ({
      submission: await decideSubmission(
        user.id,
        requireParam(params, 'id'),
        body,
        { db: deps.db },
      ),
    }),
  );
}

export function createReviewWithdrawPostRoute(deps: SkillsRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'reviewer',
      body: reviewWithdrawSchema,
      getSession: deps.getSession,
    },
    async ({ user, body, params }) => ({
      submission: await withdrawSubmission(
        user.id,
        requireParam(params, 'id'),
        body,
        { db: deps.db },
      ),
    }),
  );
}
