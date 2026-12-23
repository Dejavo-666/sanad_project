import { and, eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { loadAcademyContent } from '@/modules/academy/loader';
import { getPublishedPieceBySlug } from '@/modules/studio/reader';
import { markStudioReportLookedAt, reportStudioPiece } from '@/modules/studio/reports';
import {
  createStudioPieces,
  hidePiece,
  listStudioPieces,
  publishPiece,
  restoreStudioVersion,
  saveStudioVersion,
  showPiece,
} from '@/modules/studio/service';
import { categoryBaseRisk, nextReviewDate, statusAfterShow } from '@/modules/studio/status';
import { cleanFilterLesson } from '@/server/ai/scripted-studio-content';
import {
  applyTestEnv,
  PIECE_INPUT,
  seedUser,
  toolGuidePair,
} from '../senior/27-studio-plans/helpers';

const lessonPair = () => ({ en: cleanFilterLesson('en', 2), ar: cleanFilterLesson('ar', 2) });

describe('what may be published, and what a person sees first', () => {
  let restoreEnv: () => void = () => {};
  let db: Db;
  let reviewer: string;

  beforeEach(async () => {
    restoreEnv = applyTestEnv();
    db = await createTestDb();
    reviewer = await seedUser(db, { role: 'reviewer' });
  });

  afterEach(() => restoreEnv());

  async function pieceRow(id: string) {
    const [row] = await db
      .select()
      .from(schema.studioPieces)
      .where(eq(schema.studioPieces.id, id));
    return row!;
  }

  async function lessonPiece(replaceLessonSlug?: string) {
    const [piece] = await createStudioPieces(
      [
        {
          ...PIECE_INPUT,
          kind: 'lesson' as const,
          categorySlug: 'automotive',
          moduleSlug: 'auto-l1-basics',
          ...(replaceLessonSlug ? { replaceLessonSlug } : {}),
        },
      ],
      reviewer,
      { db, start: false },
    );
    await saveStudioVersion(piece!.id, { content: lessonPair(), actorId: reviewer }, { db });
    return piece!;
  }

  async function publishedGuide() {
    const [piece] = await createStudioPieces([PIECE_INPUT], reviewer, { db, start: false });
    await saveStudioVersion(piece!.id, { content: toolGuidePair(), actorId: reviewer }, { db });
    await publishPiece({ pieceId: piece!.id, actorId: reviewer, version: 1, options: { db } });
    return piece!;
  }

  it('hands a published lesson to the lesson editor, so it has one text only', async () => {
    const piece = await lessonPiece();
    await publishPiece({ pieceId: piece.id, actorId: reviewer, version: 1, options: { db } });
    await expect(
      saveStudioVersion(piece.id, { content: lessonPair(), actorId: reviewer }, { db }),
    ).rejects.toMatchObject({ status: 409, details: { detail: 'lesson_in_editor' } });
  });

  it('turns a replacement into an editor draft and never overwrites an open draft', async () => {
    await loadAcademyContent(db);
    const slug = 'auto-main-car-parts';
    const drafts = () =>
      db
        .select({ id: schema.lessonContents.id })
        .from(schema.lessonContents)
        .innerJoin(schema.lessons, eq(schema.lessonContents.lessonId, schema.lessons.id))
        .where(and(eq(schema.lessons.slug, slug), eq(schema.lessonContents.status, 'draft')));

    const first = await lessonPiece(slug);
    await publishPiece({ pieceId: first.id, actorId: reviewer, version: 1, options: { db } });
    expect(await drafts()).toHaveLength(2);

    const second = await lessonPiece(slug);
    await expect(
      publishPiece({ pieceId: second.id, actorId: reviewer, version: 1, options: { db } }),
    ).rejects.toMatchObject({ status: 409, details: { detail: 'lesson_draft_exists' } });
    const after = await pieceRow(second.id);
    expect(after.status).toBe('review');
    expect(after.publishedVersion).toBeNull();
    expect(await drafts()).toHaveLength(2);
  });

  it('refuses to save or restore on top of a version the reviewer has not seen', async () => {
    const [piece] = await createStudioPieces([PIECE_INPUT], reviewer, { db, start: false });
    const save = (expectedVersion?: number) =>
      saveStudioVersion(
        piece!.id,
        { content: toolGuidePair(), actorId: reviewer, expectedVersion },
        { db },
      );
    await save();
    await save(1);
    await expect(save(1)).rejects.toMatchObject({ status: 409 });
    await expect(
      restoreStudioVersion(piece!.id, 1, reviewer, { db, expectedVersion: 1 }),
    ).rejects.toMatchObject({ status: 409 });
    expect((await pieceRow(piece!.id)).latestVersion).toBe(2);
  });

  it('shows a reported and hidden piece in the waiting list until somebody looked', async () => {
    const piece = await publishedGuide();
    const waiting = async () =>
      (await listStudioPieces({ includeOutdated: true }, { db })).items.map((row) => row.piece.id);
    expect(await waiting()).not.toContain(piece.id);

    const reportIds: string[] = [];
    for (let index = 0; index < 3; index += 1) {
      const reader = await seedUser(db);
      reportIds.push((await reportStudioPiece(reader, piece.id, { reason: 'wrong' }, { db })).id);
      expect(await waiting()).toContain(piece.id);
    }
    expect((await pieceRow(piece.id)).status).toBe('hidden');

    const late = await seedUser(db);
    await expect(reportStudioPiece(late, piece.id, {}, { db })).rejects.toMatchObject({
      status: 404,
    });
    for (const id of reportIds) await markStudioReportLookedAt(id, reviewer, { db });
    expect((await pieceRow(piece.id)).status).toBe('published');
    expect(await waiting()).not.toContain(piece.id);
  });

  it.each(['edited', 'restored'])(
    'keeps a reported and hidden text away from readers when it is %s',
    async (how) => {
      const piece = await publishedGuide();
      const readable = async () =>
        (await getPublishedPieceBySlug(piece.slug, 'en', { db }))?.content.intro ?? null;
      for (let index = 0; index < 3; index += 1) {
        await reportStudioPiece(await seedUser(db), piece.id, { reason: 'unsafe' }, { db });
      }
      expect(await readable()).toBeNull();

      const safer = toolGuidePair();
      safer.en.intro = 'Close the water first, then look at the washer.';
      if (how === 'edited') {
        await saveStudioVersion(
          piece.id,
          { content: safer, actorId: reviewer, expectedVersion: 1 },
          { db },
        );
      } else {
        await restoreStudioVersion(piece.id, 1, reviewer, { db, expectedVersion: 1 });
      }
      expect((await pieceRow(piece.id)).status).toBe('review');
      expect(await readable()).toBeNull();

      await publishPiece({ pieceId: piece.id, actorId: reviewer, version: 2, options: { db } });
      expect(await readable()).toBe(how === 'edited' ? safer.en.intro : toolGuidePair().en.intro);
    },
  );

  it.each(['draft', 'checking'] as const)(
    'can hide a published piece whose rewrite is in state %s, and show it again',
    async (status) => {
      const piece = await publishedGuide();
      const readable = async () =>
        (await getPublishedPieceBySlug(piece.slug, 'en', { db })) !== null;
      await db
        .update(schema.studioPieces)
        .set({ status })
        .where(eq(schema.studioPieces.id, piece.id));
      expect(await readable()).toBe(true);
      const action = { pieceId: piece.id, actorId: reviewer, version: 1, options: { db } };
      await hidePiece(action);
      expect(await readable()).toBe(false);
      await expect(hidePiece(action)).rejects.toMatchObject({ status: 409 });
      await showPiece(action);
      expect((await pieceRow(piece.id)).status).toBe('published');
      expect(await readable()).toBe(true);
    },
  );

  it('lets a person improve the last text after a failed rewrite, not during one', async () => {
    const piece = await publishedGuide();
    const save = () =>
      saveStudioVersion(
        piece.id,
        { content: toolGuidePair(), actorId: reviewer, expectedVersion: 1 },
        { db },
      );
    const setDraft = (brief: Record<string, unknown>) =>
      db
        .update(schema.studioPieces)
        .set({ status: 'draft', brief })
        .where(eq(schema.studioPieces.id, piece.id));
    await setDraft(piece.brief);
    await expect(save()).rejects.toMatchObject({ status: 409 });
    await setDraft({ ...piece.brief, lastError: 'budget_reached' });
    expect((await save()).piece.status).toBe('review');
  });

  it('never publishes an unread version when a piece is shown again', () => {
    const piece = { kind: 'tool_guide' as const, brief: {} };
    const show = (publishedVersion: number | null, latestVersion: number) =>
      statusAfterShow({ ...piece, publishedVersion, latestVersion } as never);
    expect(show(2, 2)).toBe('published');
    expect(show(1, 2)).toBe('review');
    expect(show(null, 1)).toBe('review');
  });

  it('starts dangerous subjects at caution and only takes a real day in the future', () => {
    expect(categoryBaseRisk('electrical')).toBe('caution');
    const now = new Date('2026-12-23T10:00:00.000Z');
    expect(nextReviewDate(undefined, now)).toBe('2027-12-23');
    expect(nextReviewDate('2027-02-28', now)).toBe('2027-02-28');
    for (const wrong of ['2026-12-23', '2026-01-01', '2027-02-30', 'soon']) {
      expect(() => nextReviewDate(wrong, now)).toThrow(
        expect.objectContaining({ status: 400, details: { detail: 'invalid_date' } }),
      );
    }
  });
});
