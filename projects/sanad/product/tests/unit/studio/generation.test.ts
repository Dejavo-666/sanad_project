import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { getEnv } from '@/lib/env';
import {
  studioLessonAiSchema,
  studioPairAiSchema,
  toLessonContent,
  type StudioLessonAi,
} from '@/modules/studio/ai-schema';
import {
  claimPieceForGeneration,
  releasePieceOfFailedJob,
} from '@/modules/studio/generation-core';
import { runStudioGenerateJob } from '@/modules/studio/jobs';
import { createStudioPieces } from '@/modules/studio/service';
import { clearScripts, createAi } from '@/server/ai';
import { zodToGeminiJsonSchema } from '@/server/ai/json-schema';
import { createScriptedProvider } from '@/server/ai/scripted';
import { cleanFilterLesson } from '@/server/ai/scripted-studio-content';
import { applyTestEnv, PIECE_INPUT, seedUser } from '../senior/27-studio-plans/helpers';

const LESSON_INPUT = {
  ...PIECE_INPUT,
  kind: 'lesson' as const,
  categorySlug: 'automotive',
  moduleSlug: 'auto-l1-basics',
  title: {
    en: 'Clean the filter of a split air conditioner',
    ar: 'تنظيف فلتر مكيف سبليت',
  },
};

describe('studio text generation', () => {
  let restoreEnv: () => void = () => {};
  let db: Db;
  let reviewer: string;

  beforeEach(async () => {
    restoreEnv = applyTestEnv();
    clearScripts();
    db = await createTestDb();
    reviewer = await seedUser(db, { role: 'reviewer' });
  });

  afterEach(() => {
    clearScripts();
    restoreEnv();
  });

  it('asks the AI with a schema that can be sent, for one text and for a pair', () => {
    expect(() => zodToGeminiJsonSchema(studioLessonAiSchema)).not.toThrow();
    expect(() => zodToGeminiJsonSchema(studioPairAiSchema)).not.toThrow();
  });

  it('never lets the AI point at a stored file', () => {
    const lesson = structuredClone(cleanFilterLesson('en', 2)) as unknown as StudioLessonAi;
    const withPicture = {
      ...lesson,
      blocks: [
        ...lesson.blocks,
        {
          type: 'image',
          heading: 'Inside the cover',
          caption: 'The filter slides upwards.',
          picture: {
            brief: 'A split unit with its cover open',
            alt: 'The mesh filter behind the cover',
            uploadId: 'somebody-elses-upload',
          },
        },
      ],
    } as unknown as StudioLessonAi;
    const stored = JSON.stringify(toLessonContent(withPicture));
    expect(stored).toContain('The mesh filter behind the cover');
    expect(stored).not.toContain('somebody-elses-upload');
  });

  it.each([LESSON_INPUT, PIECE_INPUT])(
    'writes a $kind through the real AI wrapper and hands it to a person',
    async (input) => {
      const [piece] = await createStudioPieces([input], reviewer, { db, start: false });
      const ai = createAi({ provider: createScriptedProvider(), db, env: getEnv() });
      const result = await runStudioGenerateJob(
        { pieceId: piece!.id },
        { jobId: 'job-1', userId: reviewer, setProgress: async () => {} },
        { db, ai },
      );
      expect(result.status).toBe('review');
      expect(result.published).toBe(false);
      const [version] = await db
        .select()
        .from(schema.studioVersions)
        .where(eq(schema.studioVersions.pieceId, piece!.id));
      expect(version?.version).toBe(1);
      const lessons = await db
        .select()
        .from(schema.lessons)
        .where(eq(schema.lessons.slug, piece!.slug));
      expect(lessons).toEqual([]);
    },
  );

  it('lets the same job continue its own piece and frees the piece when that job fails', async () => {
    const [piece] = await createStudioPieces([PIECE_INPUT], reviewer, { db, start: false });
    const now = new Date();
    await claimPieceForGeneration(db, piece!.id, now, 'job-1');
    await expect(claimPieceForGeneration(db, piece!.id, now, 'job-2')).rejects.toMatchObject({
      status: 409,
    });
    const again = await claimPieceForGeneration(db, piece!.id, now, 'job-1');
    expect(again.status).toBe('checking');

    await releasePieceOfFailedJob('job-2', db);
    const status = async () =>
      (
        await db
          .select()
          .from(schema.studioPieces)
          .where(eq(schema.studioPieces.id, piece!.id))
      )[0]!;
    expect((await status()).status).toBe('checking');
    await releasePieceOfFailedJob('job-1', db);
    const freed = await status();
    expect(freed.status).toBe('draft');
    expect((freed.brief as { lastError?: string }).lastError).toBe('internal');
  });
});
