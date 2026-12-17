import 'server-only';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import type { Db } from '@/db/client';
import { AppError } from '@/lib/errors';
import { createAi } from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import { apiRoute, resolveRequestLocale } from '@/server/http';
import {
  addProjectUploads,
  createProject,
  deleteProject,
  getProject,
  listEvents,
  listProjects,
  suggestProjectCategory,
  updateProject,
} from './service';
import {
  projectCreateSchema,
  projectListQuerySchema,
  projectSuggestSchema,
  projectUpdateSchema,
  projectUploadsSchema,
} from './types';

export type ProjectsRouteDeps = {
  db?: Db;
  getSession?: (req: Request) => Promise<SessionUser | null>;
};

function requireId(params: Record<string, string>): string {
  const id = params.id?.trim();
  if (!id) {
    throw new AppError('not_found', 404);
  }
  return id;
}

export function createProjectsListGetRoute(deps: ProjectsRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      query: projectListQuerySchema,
      getSession: deps.getSession,
    },
    async ({ user, query }) => {
      return listProjects(
        user.id,
        {
          status: query.status,
          category: query.category,
          q: query.q,
          cursor: query.cursor,
        },
        { db: deps.db },
      );
    },
  );
}

export function createProjectsPostRoute(deps: ProjectsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', body: projectCreateSchema, getSession: deps.getSession },
    async ({ user, body }) => {
      const project = await createProject(
        user.id,
        {
          goal: body.goal,
          kind: body.kind,
          categorySlug: body.categorySlug ?? null,
          title: body.title ?? null,
        },
        { db: deps.db },
      );
      return NextResponse.json({ project }, { status: 201 });
    },
  );
}

export function createProjectSuggestPostRoute(deps: ProjectsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', body: projectSuggestSchema, getSession: deps.getSession },
    async ({ user, body, req }) => {
      const locale = resolveRequestLocale(req, user);
      // When a caller supplies its own database (unit tests), bind the AI
      // client to it so AI accounting rows are written there instead of the
      // shared singleton connection, whose ai_calls.user_id foreign key knows
      // nothing about the test's users.
      const ai = deps.db ? createAi({ db: deps.db }) : undefined;
      return suggestProjectCategory(
        user.id,
        { goal: body.goal, uploadIds: body.uploadIds, locale },
        { db: deps.db, ai },
      );
    },
  );
}

export function createProjectByIdGetRoute(deps: ProjectsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const project = await getProject(user.id, requireId(params), {
        db: deps.db,
      });
      return { project };
    },
  );
}

export function createProjectByIdPatchRoute(deps: ProjectsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', body: projectUpdateSchema, getSession: deps.getSession },
    async ({ user, params, body }) => {
      const project = await updateProject(
        user.id,
        requireId(params),
        {
          title: body.title,
          goal: body.goal,
          categorySlug: body.categorySlug === undefined ? undefined : body.categorySlug,
          kind: body.kind,
          status: body.status,
        },
        { db: deps.db },
      );
      return { project };
    },
  );
}

export function createProjectByIdDeleteRoute(deps: ProjectsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      return deleteProject(user.id, requireId(params), { db: deps.db });
    },
  );
}

export function createProjectUploadsPostRoute(deps: ProjectsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', body: projectUploadsSchema, getSession: deps.getSession },
    async ({ user, params, body }) => {
      return addProjectUploads(
        user.id,
        requireId(params),
        body.uploadIds,
        { db: deps.db, stepKey: body.stepKey ?? null },
      );
    },
  );
}

export function createProjectEventsGetRoute(deps: ProjectsRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      return {
        events: await listEvents(user.id, requireId(params), {
          db: deps.db,
        }),
      };
    },
  );
}

const projectEventPostSchema = z
  .object({
    type: z.literal('stopped'),
    guideId: z.string().trim().min(1).max(200).nullable().optional(),
    stepKey: z.string().trim().min(1).max(200).nullable().optional(),
    reason: z.string().trim().max(500).nullable().optional(),
  })
  .strict();

export function createProjectEventsPostRoute(deps: ProjectsRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: projectEventPostSchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const { recordStopped } = await import('@/modules/guides/progress');
      return recordStopped(
        user.id,
        requireId(params),
        {
          guideId: body.guideId ?? null,
          stepKey: body.stepKey ?? null,
          reason: body.reason ?? null,
        },
        { db: deps.db },
      );
    },
  );
}
