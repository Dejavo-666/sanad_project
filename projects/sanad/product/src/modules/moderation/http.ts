import 'server-only';
import { NextResponse } from 'next/server';
import type { Db } from '@/db/client';
import { AppError } from '@/lib/errors';
import type { SessionUser } from '@/server/auth';
import { apiRoute } from '@/server/http';
import {
  acceptCommunityRules,
  decideModerationCase,
  listModerationCases,
  markNoticeSeen,
  requestReview,
  unverifyPost,
  verifyPost,
} from './service';
import {
  moderationCaseQuerySchema,
  moderationDecisionBodySchema,
  moderationRequestSchema,
  verifyPostBodySchema,
} from './types';

export type ModerationRouteDeps = {
  db?: Db;
  getSession?: (req: Request) => Promise<SessionUser | null>;
  now?: Date;
};

export function createCommunityRulesAcceptRoute(deps: ModerationRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user }) => {
      const result = await acceptCommunityRules(user.id, {
        db: deps.db,
        now: deps.now,
      });
      return NextResponse.json(result, { status: 200 });
    },
  );
}

export function createModerationRequestPostRoute(deps: ModerationRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: moderationRequestSchema,
      getSession: deps.getSession,
    },
    async ({ user, body }) => {
      const result = await requestReview(
        user.id,
        body.targetType,
        body.targetId,
        { db: deps.db, now: deps.now },
      );
      return NextResponse.json(result, { status: 201 });
    },
  );
}

export function createModerationNoticeSeenPostRoute(deps: ModerationRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const id = params.id?.trim() ?? '';
      if (!id) {
        throw new AppError('not_found', 404);
      }
      return markNoticeSeen(user.id, id, {
        db: deps.db,
        now: deps.now,
      });
    },
  );
}

export function createAdminModerationCasesGetRoute(deps: ModerationRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'reviewer',
      query: moderationCaseQuerySchema,
      getSession: deps.getSession,
    },
    async ({ user, query }) => {
      return listModerationCases(
        { id: user.id, role: user.role, locale: user.locale },
        query ?? {},
        { db: deps.db },
      );
    },
  );
}

export function createAdminModerationDecisionPostRoute(deps: ModerationRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'reviewer',
      body: moderationDecisionBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const caseId = params.id?.trim() ?? '';
      const result = await decideModerationCase(
        { id: user.id, role: user.role },
        caseId,
        body,
        { db: deps.db, now: deps.now },
      );
      return {
        ok: true,
        outcome: result.outcome,
        action: result.action,
        case: {
          id: result.case.id,
          status: result.case.status,
          outcome: result.case.outcome,
          decidedBy: result.case.decidedBy,
          decidedAt: result.case.decidedAt,
        },
      };
    },
  );
}

export function createAdminModerationVerifyPostRoute(deps: ModerationRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'reviewer',
      body: verifyPostBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const postId = params.id?.trim() ?? '';
      const post = await verifyPost(
        { id: user.id, role: user.role },
        postId,
        body.checks,
        { db: deps.db, now: deps.now },
      );
      return { post };
    },
  );
}

export function createAdminModerationVerifyDeleteRoute(deps: ModerationRouteDeps = {}) {
  return apiRoute(
    { auth: 'reviewer', getSession: deps.getSession },
    async ({ user, params }) => {
      const postId = params.id?.trim() ?? '';
      const post = await unverifyPost(
        { id: user.id, role: user.role },
        postId,
        { db: deps.db, now: deps.now },
      );
      return { post };
    },
  );
}
