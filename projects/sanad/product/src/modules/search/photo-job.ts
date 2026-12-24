import 'server-only';
import { eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { searchPhotos, userProfiles, type LocaleCode } from '@/db/schema';
import { sanitizeRead } from '@/modules/identification/normalize';
import {
  buildIdentifyReadSystemPrompt,
  buildIdentifyReadUserParts,
} from '@/modules/identification/prompts';
import { identificationReadSchema } from '@/modules/identification/types';
import { getUpload, toAiParts } from '@/modules/uploads/service';
import { AppError } from '@/lib/errors';
import {
  aiStatus,
  createAi,
  getAi,
  type Ai,
} from '@/server/ai';
import type { JobHandle } from '@/server/jobs';
import { logEvent } from '@/server/log';
import { getSearchJobDeps, type SearchJobDeps } from './job-deps';
import { buildSearchPhotoUserParts, buildSearchPhotoSystemPrompt } from './photo-prompts';
import { buildPhotoQueryText } from './photo-query';
import { search } from './service';
import {
  photoUnderstandingSchema,
  searchPhotoJobPayloadSchema,
  SEARCH_PHOTO_PURPOSE,
  type PhotoUnderstanding,
  type SearchPhotoJobResult,
} from './types';

function normalizeUnderstanding(raw: PhotoUnderstanding): PhotoUnderstanding {
  const cleanList = (items: string[], max: number): string[] => {
    const out: string[] = [];
    for (const item of items) {
      const trimmed = item.trim();
      if (trimmed && !out.some((existing) => existing.toLowerCase() === trimmed.toLowerCase())) {
        out.push(trimmed);
      }
      if (out.length >= max) break;
    }
    return out;
  };
  return {
    what: {
      en: raw.what.en.trim().slice(0, 240),
      ar: raw.what.ar.trim().slice(0, 240),
    },
    codes: cleanList(raw.codes, 30),
    words: {
      en: cleanList(raw.words.en, 30),
      ar: cleanList(raw.words.ar, 30),
    },
  };
}

type PhotoJobHandle = Pick<JobHandle, 'jobId' | 'userId' | 'setProgress'>;

export async function runSearchPhotoJob(
  payload: unknown,
  handle: PhotoJobHandle,
  options: SearchJobDeps = {},
): Promise<SearchPhotoJobResult> {
  const parsedPayload = searchPhotoJobPayloadSchema.parse(payload);
  const deps = { ...getSearchJobDeps(), ...options };
  const db = deps.db ?? (await getDb());
  const now = deps.now ?? new Date();

  await getUpload(handle.userId, parsedPayload.uploadId, {
    db,
    storage: deps.storage,
  });

  // Record the upload as a photo-search item before any AI call, so cleanup
  // can still remove it after 24 hours if the job fails before understanding.
  await db
    .insert(searchPhotos)
    .values({
      uploadId: parsedPayload.uploadId,
      userId: handle.userId,
      understood: { pending: true },
      createdAt: now,
    })
    .onConflictDoNothing();

  const [profile] = await db
    .select({ locale: userProfiles.locale })
    .from(userProfiles)
    .where(eq(userProfiles.userId, handle.userId))
    .limit(1);
  const locale: LocaleCode =
    parsedPayload.locale === 'ar' || parsedPayload.locale === 'en'
      ? parsedPayload.locale
      : profile?.locale === 'ar'
        ? 'ar'
        : 'en';

  const status = deps.aiStatusOverride ?? aiStatus();
  const aiAvailable = deps.ai
    ? (deps.aiStatusOverride?.available ?? true)
    : status.available;
  if (!aiAvailable) {
    throw new AppError('ai_unavailable', 503);
  }
  const ai: Ai =
    deps.ai ?? (deps.db ? createAi({ db }) : getAi());

  await handle.setProgress(10, 'reading');
  const fileParts = await toAiParts(handle.userId, [parsedPayload.uploadId], {
    db,
    storage: deps.storage,
  });

  const readRaw = await ai.generate(
    { userId: handle.userId, purpose: 'identify.read' },
    {
      schema: identificationReadSchema,
      system: buildIdentifyReadSystemPrompt(locale),
      parts: buildIdentifyReadUserParts(fileParts),
      tier: 'main',
      maxOutputTokens: 2048,
    },
  );
  const read = sanitizeRead(readRaw, fileParts.length);

  await handle.setProgress(50, 'understanding');
  const understoodRaw = await ai.generate(
    { userId: handle.userId, purpose: SEARCH_PHOTO_PURPOSE },
    {
      schema: photoUnderstandingSchema,
      system: buildSearchPhotoSystemPrompt(locale),
      parts: buildSearchPhotoUserParts(read, locale),
      tier: 'lite',
      maxOutputTokens: 1024,
    },
  );
  const understood = normalizeUnderstanding(understoodRaw);

  await db
    .insert(searchPhotos)
    .values({
      uploadId: parsedPayload.uploadId,
      userId: handle.userId,
      understood: understood as unknown as Record<string, unknown>,
      createdAt: now,
    })
    .onConflictDoUpdate({
      target: searchPhotos.uploadId,
      set: {
        understood: understood as unknown as Record<string, unknown>,
        createdAt: now,
      },
    });

  await handle.setProgress(80, 'searching');
  const queryText = buildPhotoQueryText(understood);
  const result = await search(handle.userId, queryText, {}, {
    db,
    ai: deps.ai,
    aiStatusOverride: deps.aiStatusOverride,
    now,
    locale,
  });

  await handle.setProgress(100, 'done');
  logEvent('info', 'search.photo_done', {
    uploadId: parsedPayload.uploadId,
    codes: understood.codes.length,
    total: result.total,
  });

  return {
    uploadId: parsedPayload.uploadId,
    understood,
    query: queryText,
    search: result,
  };
}
