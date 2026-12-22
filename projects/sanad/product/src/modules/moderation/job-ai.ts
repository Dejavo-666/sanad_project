import 'server-only';
import { eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { communityPostMedia, uploads } from '@/db/schema';
import { isAppError } from '@/lib/errors';
import { aiStatus, createAi, getAi, type Ai, type AiPart } from '@/server/ai';
import { logEvent } from '@/server/log';
import type { Storage } from '@/server/storage';
import {
  buildModerationSystemPrompt,
  buildModerationUserText,
} from './prompts';
import {
  MODERATION_CHECK_PURPOSE,
  moderationAiResultSchema,
  type ModerationAiResult,
} from './types';
import type { ModerationJobOptions } from './job-support';

async function loadPostImageParts(
  db: Db,
  storage: Storage,
  postId: string,
): Promise<AiPart[]> {
  const rows = await db
    .select({
      uploadId: communityPostMedia.uploadId,
      role: communityPostMedia.role,
      position: communityPostMedia.position,
      kind: uploads.kind,
      mime: uploads.mime,
      storageKey: uploads.storageKey,
    })
    .from(communityPostMedia)
    .innerJoin(uploads, eq(communityPostMedia.uploadId, uploads.id))
    .where(eq(communityPostMedia.postId, postId));
  const rank: Record<string, number> = { before: 0, after: 1, poster: 2 };
  const chosen = rows
    .filter(
      (row) =>
        row.kind === 'image' &&
        (row.role === 'before' ||
          row.role === 'after' ||
          row.role === 'poster'),
    )
    .sort(
      (left, right) =>
        (rank[left.role] ?? 9) - (rank[right.role] ?? 9) ||
        left.position - right.position,
    )
    .slice(0, 6);
  const parts: AiPart[] = [];
  for (const row of chosen) {
    try {
      const data = await storage.get(row.storageKey);
      parts.push({ kind: 'image', mime: row.mime, data });
    } catch (error) {
      logEvent('warn', 'moderation.image_load_failed', {
        postId,
        uploadId: row.uploadId,
        reason: error instanceof Error ? error.name : 'unknown',
      });
    }
  }
  return parts;
}

function aiErrorLabel(error: unknown): string {
  if (isAppError(error)) {
    const details = error.details;
    if (
      typeof details === 'object' &&
      details !== null &&
      'reason' in details &&
      typeof (details as { reason?: unknown }).reason === 'string'
    ) {
      return `${error.code}:${(details as { reason: string }).reason}`;
    }
    return error.code;
  }
  return error instanceof Error ? error.name || 'ai_failed' : 'ai_failed';
}

export async function runAiModerationCheck(args: {
  db: Db;
  storage: Storage;
  opts: ModerationJobOptions;
  targetType: 'post' | 'comment';
  targetId: string;
  authorId: string;
  title: string;
  text: string;
  locale: 'en' | 'ar';
}): Promise<{ aiResult: ModerationAiResult | null; aiError: string | null }> {
  const parts: AiPart[] = [
    {
      kind: 'text',
      text: buildModerationUserText({
        targetType: args.targetType,
        title: args.title || null,
        text: args.text,
        locale: args.locale,
      }),
    },
  ];
  if (args.targetType === 'post') {
    parts.push(
      ...(await loadPostImageParts(args.db, args.storage, args.targetId)),
    );
  }

  let aiResult: ModerationAiResult | null = null;
  let aiError: string | null = null;
  const hasOverride = 'ai' in args.opts && args.opts.ai !== undefined;
  let aiClient: Ai | null = null;
  if (hasOverride) {
    aiClient = args.opts.ai ?? null;
    if (!aiClient) aiError = 'ai_unavailable';
  } else {
    const status = aiStatus();
    if (status.available) {
      aiClient = args.opts.db ? createAi({ db: args.db }) : getAi();
    } else {
      aiError = status.reason ?? 'ai_unavailable';
    }
  }
  if (!aiClient) {
    return { aiResult: null, aiError };
  }
  try {
    const rawResult = await aiClient.generate(
      { userId: args.authorId, purpose: MODERATION_CHECK_PURPOSE },
      {
        schema: moderationAiResultSchema,
        system: buildModerationSystemPrompt(args.locale),
        parts,
        tier: 'main',
        maxOutputTokens: 1500,
        timeoutMs: 30_000,
      },
    );
    const parsed = moderationAiResultSchema.safeParse(rawResult);
    if (parsed.success) {
      aiResult = parsed.data;
    } else {
      aiError = 'invalid_result';
      aiResult = null;
      logEvent('warn', 'moderation.ai_result_invalid', {
        targetType: args.targetType,
        targetId: args.targetId,
      });
    }
  } catch (error) {
    aiError = aiErrorLabel(error);
    aiResult = null;
    logEvent('warn', 'moderation.ai_check_failed', {
      targetType: args.targetType,
      targetId: args.targetId,
      reason: aiError,
    });
  }
  return { aiResult, aiError };
}
