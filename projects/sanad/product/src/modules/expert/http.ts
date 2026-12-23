import 'server-only';
import { NextResponse } from 'next/server';
import type { Db } from '@/db/client';
import { AppError } from '@/lib/errors';
import type { Ai } from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import { apiRoute, resolveRequestLocale } from '@/server/http';
import type { Storage } from '@/server/storage';
import './jobs';
import { messageTextIn, withEmergencyFlag } from './emergency';
import {
  createConversation,
  deleteConversation,
  getConversation,
  listConversations,
  promoteConversationToProject,
  retryMessage,
  sendMessage,
  synthesizeSpeech,
  transcribeVoiceUpload,
  updateConversation,
} from './service';
import {
  createConversationSchema,
  promoteConversationProjectSchema,
  retryMessageSchema,
  sendMessageSchema,
  updateConversationSchema,
  voiceSpeakSchema,
  voiceTranscribeSchema,
} from './types';

export type ExpertRouteDeps = {
  db?: Db;
  storage?: Storage;
  ai?: Ai;
  getSession?: (req: Request) => Promise<SessionUser | null>;
};

function requireId(params: Record<string, string>): string {
  const id = params.id?.trim();
  if (!id) {
    throw new AppError('not_found', 404);
  }
  return id;
}

function bufferToBodyInit(buf: Buffer): ArrayBuffer {
  const copy = new Uint8Array(buf.byteLength);
  copy.set(buf);
  return copy.buffer;
}

export function createConversationsGetRoute(deps: ExpertRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user }) => {
      const items = await listConversations(user.id, { db: deps.db });
      return { conversations: items };
    },
  );
}

export function createConversationsPostRoute(deps: ExpertRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: createConversationSchema,
      getSession: deps.getSession,
    },
    async ({ user, body }) => {
      const conversation = await createConversation(
        user.id,
        {
          title: body?.title ?? null,
          projectId: body?.projectId ?? null,
        },
        { db: deps.db },
      );
      return NextResponse.json({ conversation }, { status: 201 });
    },
  );
}

export function createConversationByIdGetRoute(deps: ExpertRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const conversation = await getConversation(user.id, requireId(params), {
        db: deps.db,
      });
      return { conversation };
    },
  );
}

export function createConversationByIdPatchRoute(deps: ExpertRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: updateConversationSchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const conversation = await updateConversation(
        user.id,
        requireId(params),
        {
          title: body.title,
          projectId: body.projectId,
        },
        { db: deps.db },
      );
      return { conversation };
    },
  );
}

export function createConversationByIdDeleteRoute(deps: ExpertRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      return deleteConversation(user.id, requireId(params), {
        db: deps.db,
        storage: deps.storage,
      });
    },
  );
}

export function createConversationMessagesPostRoute(
  deps: ExpertRouteDeps = {},
) {
  return apiRoute(
    {
      auth: 'user',
      body: sendMessageSchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body, req }) => {
      const locale = resolveRequestLocale(req, user);
      const result = await withEmergencyFlag(body.text, () =>
        sendMessage(
          user.id,
          requireId(params),
          {
            text: body.text ?? '',
            uploadIds: body.uploadIds ?? [],
            stepKey: body.stepKey ?? null,
            locale,
          },
          { db: deps.db, storage: deps.storage, ai: deps.ai },
        ),
      );
      return NextResponse.json(result, { status: 202 });
    },
  );
}

export function createConversationRetryPostRoute(deps: ExpertRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: retryMessageSchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body, req }) => {
      const locale = resolveRequestLocale(req, user);
      const conversationId = requireId(params);
      const conversation = await getConversation(user.id, conversationId, { db: deps.db });
      const result = await withEmergencyFlag(
        messageTextIn(conversation, body.messageId),
        () =>
          retryMessage(user.id, conversationId, body.messageId, locale, {
            db: deps.db,
            storage: deps.storage,
            ai: deps.ai,
          }),
      );
      return NextResponse.json(result, { status: 202 });
    },
  );
}

export function createConversationProjectPostRoute(deps: ExpertRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: promoteConversationProjectSchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const result = await promoteConversationToProject(
        user.id,
        requireId(params),
        {
          title: body?.title,
          goal: body?.goal,
          kind: body?.kind,
          categorySlug: body?.categorySlug,
        },
        { db: deps.db, storage: deps.storage },
      );
      return NextResponse.json(result, { status: 201 });
    },
  );
}

export function createVoiceTranscribePostRoute(deps: ExpertRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: voiceTranscribeSchema,
      getSession: deps.getSession,
    },
    async ({ user, body }) => {
      return transcribeVoiceUpload(user.id, body.uploadId, {
        db: deps.db,
        storage: deps.storage,
        ai: deps.ai,
      });
    },
  );
}

export function createVoiceSpeakPostRoute(deps: ExpertRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: voiceSpeakSchema,
      getSession: deps.getSession,
    },
    async ({ user, body, req }) => {
      const locale = body.locale ?? resolveRequestLocale(req, user);
      const audio = await synthesizeSpeech(
        user.id,
        { text: body.text, locale },
        { db: deps.db, storage: deps.storage, ai: deps.ai },
      );

      return new Response(bufferToBodyInit(audio.data), {
        status: 200,
        headers: {
          'Content-Type': audio.mime,
          'Content-Length': String(audio.data.byteLength),
          'Cache-Control': 'private, max-age=86400',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    },
  );
}
