import 'server-only';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/db/client';
import { AppError } from '@/lib/errors';
import { apiRoute, resolveRequestLocale } from '@/server/http';
import {
  enqueueToolPictureJob,
  getGuideVisuals,
  getToolPicture,
  getVisual,
  hidePhotoMark,
  listProjectVisuals,
  requestIllustration,
  requestVisualsPlan,
} from '@/modules/visuals/service';
import { visualsPostBodySchema } from '@/modules/visuals/types';

export const dynamic = 'force-dynamic';

const visualsGetQuerySchema = z
  .object({
    guideId: z.string().trim().min(1).max(200).optional(),
    stepKey: z.string().trim().min(1).max(200).optional(),
    visualId: z.string().trim().min(1).max(200).optional(),
    toolKey: z.string().trim().min(1).max(200).optional(),
    toolName: z.string().trim().min(1).max(300).optional(),
    locale: z.string().trim().max(10).optional(),
  })
  .passthrough();

function requireProjectId(params: Record<string, string>): string {
  const id = params.id?.trim();
  if (!id) {
    throw new AppError('not_found', 404);
  }
  return id;
}

export const GET = apiRoute(
  { auth: 'user', query: visualsGetQuerySchema },
  async ({ user, params, query }) => {
    const db = await getDb();
    const projectId = requireProjectId(params);
    const projectVisuals = await listProjectVisuals(user.id, projectId, { db });

    if (query.visualId) {
      const visual = await getVisual(user.id, projectId, query.visualId, {
        db,
      });
      return { visual, visuals: [visual] };
    }

    if (query.toolKey && query.toolName) {
      const toolPicture = await getToolPicture(query.toolKey, query.toolName, {
        db,
      });
      return {
        visuals: [],
        toolPicture,
        visual: toolPicture,
      };
    }

    if (query.guideId) {
      const guideVisuals = await getGuideVisuals(projectId, query.guideId, {
        db,
        userId: user.id,
      });
      const visuals = query.stepKey
        ? guideVisuals.filter((item) => item.stepKey === query.stepKey)
        : guideVisuals;
      return {
        projectId,
        guideId: query.guideId,
        stepKey: query.stepKey ?? null,
        visuals,
        items: visuals,
      };
    }

    return {
      projectId,
      visuals: projectVisuals,
      items: projectVisuals,
    };
  },
);

export const POST = apiRoute(
  { auth: 'user', body: visualsPostBodySchema },
  async ({ user, params, body, req }) => {
    const db = await getDb();
    const projectId = requireProjectId(params);
    const locale = resolveRequestLocale(req, user);
    const action = body.action;
    const actionKey = (action ?? '').trim().toLowerCase();

    const isHideAction =
      actionKey === 'hide_mark' ||
      actionKey === 'dismiss_mark' ||
      actionKey === 'mark_wrong' ||
      actionKey === 'hide' ||
      actionKey === 'dismiss' ||
      actionKey.includes('mark_wrong') ||
      actionKey.includes('hide_mark') ||
      (Boolean(body.visualId) &&
        (body.markIndex !== undefined || body.index !== undefined));
    if (isHideAction) {
      if (!body.visualId) {
        throw new AppError('bad_request', 400, { detail: 'visual_required' });
      }
      const markIndex = body.markIndex ?? body.index ?? 0;
      const visual = await hidePhotoMark(
        user.id,
        projectId,
        body.visualId,
        markIndex,
        { db },
      );
      return { visual, ok: true };
    }

    const isToolAction =
      actionKey === 'tool_picture' ||
      actionKey === 'request_tool_picture' ||
      actionKey === 'tool' ||
      actionKey.includes('tool_picture') ||
      (Boolean(body.toolKey) && Boolean(body.toolName) && !body.guideId);
    if (isToolAction) {
      if (!body.toolKey || !body.toolName) {
        throw new AppError('bad_request', 400, { detail: 'tool_required' });
      }
      const result = await enqueueToolPictureJob(
        user.id,
        projectId,
        {
          toolKey: body.toolKey,
          toolName: body.toolName,
          locale,
        },
        { db },
      );
      return NextResponse.json(result, { status: 202 });
    }

    if (!body.guideId) {
      throw new AppError('bad_request', 400, { detail: 'guide_required' });
    }

    if (actionKey === 'illustrate' || actionKey === 'request_illustration' || actionKey.includes('illustrat')) {
      if (!body.stepKey) {
        throw new AppError('bad_request', 400, { detail: 'step_required' });
      }
      const result = await requestIllustration(
        user.id,
        projectId,
        body.guideId,
        body.stepKey,
        { db },
      );
      return NextResponse.json(result, {
        status: result.jobId ? 202 : 200,
      });
    }

    const isAll =
      actionKey === 'plan_all' ||
      actionKey === 'make_all' ||
      actionKey === 'make_pictures' ||
      actionKey === 'all' ||
      actionKey.includes('all') ||
      (actionKey.includes('make') && actionKey.includes('picture')) ||
      (action === undefined && body.mode === 'all');
    const mode = isAll
      ? 'all'
      : body.stepKey
        ? 'step'
        : body.mode ?? 'initial';
    const result = await requestVisualsPlan(
      user.id,
      projectId,
      {
        guideId: body.guideId,
        ...(body.stepKey ? { stepKey: body.stepKey } : {}),
        ...(body.stepKeys ? { stepKeys: body.stepKeys } : {}),
        mode,
      },
      { db },
    );
    return NextResponse.json(result, { status: 202 });
  },
);

export const PATCH = POST;
export const PUT = POST;
