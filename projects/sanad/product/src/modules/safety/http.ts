import 'server-only';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb, type Db } from '@/db/client';
import { projects } from '@/db/schema';
import { AppError } from '@/lib/errors';
import type { Ai } from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import { apiRoute } from '@/server/http';
import {
  assessRisk,
  getCurrentRisk,
  getRisk,
  getSafetyChecklist,
  isSafetyConfirmed,
  setSafetyChecklistItem,
  setSafetyChecklistItems,
} from './service';

export type SafetyRouteDeps = {
  db?: Db;
  ai?: Ai;
  getSession?: (req: Request) => Promise<SessionUser | null>;
};

const riskAssessBodySchema = z
  .object({
    extraText: z.string().max(20_000).nullable().optional(),
    text: z.string().max(20_000).nullable().optional(),
    product: z.unknown().optional(),
  })
  .strict()
  .optional();

const riskChecklistItemSchema = z
  .object({
    itemKey: z.string().trim().min(1).max(200),
    checked: z.boolean(),
  })
  .strict();

const riskPatchBodySchema = z
  .object({
    itemKey: z.string().trim().min(1).max(200).optional(),
    checked: z.boolean().optional(),
    items: z.array(riskChecklistItemSchema).min(1).max(100).optional(),
  })
  .strict()
  .refine(
    (data) =>
      Array.isArray(data.items) ||
      (typeof data.itemKey === 'string' && typeof data.checked === 'boolean'),
    { message: 'Provide itemKey and checked, or an items list.' },
  );

function requireParamId(params: Record<string, string>): string {
  const id = params.id?.trim();
  if (!id) {
    throw new AppError('not_found', 404);
  }
  return id;
}

async function requireOwnedProject(
  db: Db,
  userId: string,
  projectId: string,
): Promise<{
  id: string;
  userId: string;
  title: string;
  goal: string | null;
  categorySlug: string | null;
}> {
  const [row] = await db
    .select({
      id: projects.id,
      userId: projects.userId,
      title: projects.title,
      goal: projects.goal,
      categorySlug: projects.categorySlug,
    })
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }
  return row;
}

async function buildRiskResponse(
  db: Db,
  projectId: string,
  assessment: Awaited<ReturnType<typeof getRisk>>,
): Promise<{
  assessment: Awaited<ReturnType<typeof getRisk>>;
  risk: Awaited<ReturnType<typeof getRisk>>;
  level: string | null;
  checklist: Awaited<ReturnType<typeof getSafetyChecklist>>;
  confirmed: boolean;
}> {
  const [checklist, confirmed] = await Promise.all([
    getSafetyChecklist(projectId, db),
    isSafetyConfirmed(projectId, db),
  ]);
  return {
    assessment,
    risk: assessment,
    level: assessment?.level ?? null,
    checklist,
    confirmed,
  };
}

export function createProjectRiskPostRoute(deps: SafetyRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: riskAssessBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const db = deps.db ?? (await getDb());
      const projectId = requireParamId(params);
      const project = await requireOwnedProject(db, user.id, projectId);
      const extraText = body?.extraText ?? body?.text ?? null;
      const assessment = await assessRisk(
        project,
        body?.product ?? null,
        extraText,
        { db, ai: deps.ai },
      );
      const [checklist, confirmed] = await Promise.all([
        getSafetyChecklist(projectId, db),
        isSafetyConfirmed(projectId, db),
      ]);
      return {
        assessment,
        risk: assessment,
        level: assessment.level,
        checklist,
        confirmed,
      };
    },
  );
}

export function createProjectRiskGetRoute(deps: SafetyRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const db = deps.db ?? (await getDb());
      const projectId = requireParamId(params);
      await requireOwnedProject(db, user.id, projectId);
      return buildRiskResponse(
        db,
        projectId,
        await getCurrentRisk(projectId, { db, ai: deps.ai }),
      );
    },
  );
}

export function createProjectRiskPatchRoute(deps: SafetyRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: riskPatchBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const db = deps.db ?? (await getDb());
      const projectId = requireParamId(params);
      await requireOwnedProject(db, user.id, projectId);
      if (body.items) {
        await setSafetyChecklistItems(projectId, body.items, db);
      } else if (body.itemKey && typeof body.checked === 'boolean') {
        await setSafetyChecklistItem(projectId, body.itemKey, body.checked, db);
      }
      return buildRiskResponse(db, projectId, await getRisk(projectId, db));
    },
  );
}
