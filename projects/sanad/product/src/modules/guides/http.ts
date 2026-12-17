import 'server-only';
import { z } from 'zod';
import type { Db } from '@/db/client';
import { AppError } from '@/lib/errors';
import type { SessionUser } from '@/server/auth';
import { apiRoute } from '@/server/http';
import {
  getChecklist,
  getProgress,
  setChecklistItem,
  setStepStatus,
} from './progress';

export type GuideWorkspaceRouteDeps = {
  db?: Db;
  getSession?: (req: Request) => Promise<SessionUser | null>;
};

const timestampSchema = z.union([z.string().max(80), z.number()]);

export const progressPutBodySchema = z
  .object({
    guideId: z.string().trim().min(1).max(200),
    stepKey: z.string().trim().min(1).max(200),
    status: z.enum(['todo', 'doing', 'done', 'skipped']),
    note: z.string().max(5000).nullable().optional(),
    confirmOpenEarlier: z.boolean().optional(),
    confirmEarlierOpen: z.boolean().optional(),
    confirm: z.boolean().optional(),
    updatedAt: timestampSchema.optional(),
    clientUpdatedAt: timestampSchema.optional(),
  })
  .strict();

export const checklistPutBodySchema = z
  .object({
    guideId: z.string().trim().min(1).max(200).nullable().optional(),
    kind: z.enum(['tool', 'material', 'safety', 'inspection']),
    itemKey: z.string().trim().min(1).max(200),
    checked: z.boolean(),
    updatedAt: timestampSchema.optional(),
    clientUpdatedAt: timestampSchema.optional(),
  })
  .strict();

const progressQuerySchema = z
  .object({
    guideId: z.string().trim().min(1).max(200).optional(),
  })
  .strict();

function requireProjectId(params: Record<string, string>): string {
  const id = params.id?.trim();
  if (!id) {
    throw new AppError('not_found', 404);
  }
  return id;
}

export function createProgressGetRoute(deps: GuideWorkspaceRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      query: progressQuerySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, query }) => {
      return getProgress(user.id, requireProjectId(params), {
        db: deps.db,
        guideId: query.guideId,
      });
    },
  );
}

export function createProgressPutRoute(deps: GuideWorkspaceRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: progressPutBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      return setStepStatus(user.id, requireProjectId(params), body, {
        db: deps.db,
      });
    },
  );
}

export function createChecklistGetRoute(deps: GuideWorkspaceRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const checklist = await getChecklist(user.id, requireProjectId(params), {
        db: deps.db,
      });
      return { checklist };
    },
  );
}

export function createChecklistPutRoute(deps: GuideWorkspaceRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: checklistPutBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const result = await setChecklistItem(
        user.id,
        requireProjectId(params),
        body,
        { db: deps.db },
      );
      return {
        ...result.item,
        item: result.item,
        checklist: result.checklist,
        ignored: result.ignored,
        ...(result.reason ? { reason: result.reason } : {}),
      };
    },
  );
}
