import 'server-only';
import { NextResponse } from 'next/server';
import type { Db } from '@/db/client';
import { AppError } from '@/lib/errors';
import type { Ai, AiStatus } from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import { apiRoute, resolveRequestLocale } from '@/server/http';
import type { Storage } from '@/server/storage';
import './jobs';
import {
  addAssistantChangeToGuide,
  getProjectConversation,
  recordAssistantFeedback,
  sendAssistantMessage,
} from './service';
import { assistantSendBodySchema } from './types';

export type AssistantRouteDeps = {
  db?: Db;
  storage?: Storage;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
  getSession?: (req: Request) => Promise<SessionUser | null>;
};

function requireProjectId(params: Record<string, string>): string {
  const id = params.id?.trim();
  if (!id) {
    throw new AppError('not_found', 404);
  }
  return id;
}

function serviceOptions(deps: AssistantRouteDeps) {
  return {
    ...(deps.db ? { db: deps.db } : {}),
    ...(deps.storage ? { storage: deps.storage } : {}),
    ...(deps.ai ? { ai: deps.ai } : {}),
    ...(deps.aiStatusOverride
      ? { aiStatusOverride: deps.aiStatusOverride }
      : {}),
  };
}

export function createAssistantGetRoute(deps: AssistantRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const conversation = await getProjectConversation(
        user.id,
        requireProjectId(params),
        serviceOptions(deps),
      );
      return { conversation };
    },
  );
}

export function createAssistantPostRoute(deps: AssistantRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: assistantSendBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body, req }) => {
      const projectId = requireProjectId(params);
      const opts = serviceOptions(deps);
      const action = body.action;
      const isFeedback =
        action === 'feedback' ||
        (action === undefined &&
          body.helpful !== undefined &&
          Boolean(body.messageId));
      if (isFeedback) {
        if (!body.messageId || typeof body.helpful !== 'boolean') {
          throw new AppError('bad_request', 400, {
            detail: 'feedback_required',
          });
        }
        const result = await recordAssistantFeedback(
          user.id,
          projectId,
          { messageId: body.messageId, helpful: body.helpful },
          opts,
        );
        return result;
      }

      if (action === 'add_to_guide') {
        const result = await addAssistantChangeToGuide(
          user.id,
          projectId,
          {
            ...(body.messageId ? { messageId: body.messageId } : {}),
            ...(body.kind ? { kind: body.kind } : {}),
            ...(body.stepKey !== undefined ? { stepKey: body.stepKey } : {}),
            ...(body.title ? { title: body.title } : {}),
            ...(body.cause !== undefined ? { cause: body.cause } : {}),
            ...(body.problemAction || body.fixAction || body.actionText
              ? {
                  action:
                    body.problemAction ?? body.fixAction ?? body.actionText,
                }
              : {}),
            ...(body.instructions ? { instructions: body.instructions } : {}),
          },
          opts,
        );
        return NextResponse.json(result, { status: 201 });
      }

      const uploadIds = body.uploadIds ?? [];
      const text = body.text ?? '';
      const isCheck =
        action === 'check' ||
        body.mode === 'check' ||
        body.check === true ||
        (action === undefined &&
          body.mode === undefined &&
          body.check === undefined &&
          uploadIds.length > 0 &&
          text.trim().length === 0);
      const locale = resolveRequestLocale(req, user);
      const result = await sendAssistantMessage(
        user.id,
        projectId,
        {
          text,
          uploadIds,
          stepKey: body.stepKey ?? null,
          guideId: body.guideId ?? null,
          mode: isCheck ? 'check' : 'answer',
          locale,
        },
        opts,
      );
      return NextResponse.json(result, { status: 202 });
    },
  );
}
