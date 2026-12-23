import { and, eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  approvePiece,
  compareStudioVersions,
  createStudioPieces,
  hidePiece,
  publishPiece,
  raisePieceRisk,
  restoreStudioVersion,
  retryPiece,
  saveStudioVersion,
  sendBackPiece,
} from '@/modules/studio/service';
import { getPublishedPieceBySlug } from '@/modules/studio/reader';
import {
  markStudioReportLookedAt,
  reportStudioPiece,
} from '@/modules/studio/reports';
import { applyTestEnv, PIECE_INPUT, seedUser, toolGuidePair } from './helpers';

const CHECKLIST = {
  correct: true as const,
  complete: true as const,
  safe: true as const,
  sources: true as const,
  language: true as const,
};

describe('senior studio publishing, versions and reports', () => {
  let restoreEnv: () => void = () => {};
  let db: Db;
  let reviewer: string;

  beforeEach(async () => {
    restoreEnv = applyTestEnv();
    db = await createTestDb();
    reviewer = await seedUser(db, { role: 'reviewer', name: 'Huda Reviewer' });
  });

  afterEach(() => {
    restoreEnv();
  });

  async function createPiece() {
    const [piece] = await createStudioPieces([PIECE_INPUT], reviewer, {
      db,
      start: false,
    });
    if (!piece) throw new Error('Expected a piece to be created.');
    return piece;
  }

  it('keeps showing the published version while a new round is draft or checking', async () => {
    const piece = await createPiece();
    const firstPair = toolGuidePair();
    await saveStudioVersion(
      piece.id,
      { content: firstPair, actorId: reviewer, note: 'First version' },
      { db },
    );
    await publishPiece({
      pieceId: piece.id,
      actorId: reviewer,
      version: 1,
      options: { db },
    });
    const published = await getPublishedPieceBySlug(piece.slug, 'en', { db });
    expect(published).not.toBeNull();

    const secondPair = toolGuidePair();
    secondPair.en.intro = 'A new introduction waiting for review.';
    await saveStudioVersion(
      piece.id,
      { content: secondPair, actorId: reviewer, note: 'Second version' },
      { db },
    );
    const duringReview = await getPublishedPieceBySlug(piece.slug, 'en', { db });
    expect(duringReview?.content.intro).toBe(firstPair.en.intro);

    await retryPiece({ pieceId: piece.id, actorId: reviewer, options: { db } });
    const afterRetry = await getPublishedPieceBySlug(piece.slug, 'en', { db });
    expect(afterRetry).not.toBeNull();
    expect(afterRetry?.content.intro).toBe(firstPair.en.intro);
  });

  it('hides a published piece after three distinct reports until every report is looked at', async () => {
    const piece = await createPiece();
    await saveStudioVersion(
      piece.id,
      { content: toolGuidePair(), actorId: reviewer },
      { db },
    );
    await publishPiece({
      pieceId: piece.id,
      actorId: reviewer,
      version: 1,
      options: { db },
    });
    const reports = [];
    for (let index = 0; index < 3; index += 1) {
      const reporter = await seedUser(db);
      reports.push(
        await reportStudioPiece(
          reporter,
          piece.id,
          { reason: 'unsafe', details: `Reader report number ${index + 1} with a real detail.` },
          { db },
        ),
      );
    }
    const [hidden] = await db
      .select()
      .from(schema.studioPieces)
      .where(eq(schema.studioPieces.id, piece.id));
    expect(hidden?.status).toBe('hidden');
    expect(await getPublishedPieceBySlug(piece.slug, 'en', { db })).toBeNull();

    await markStudioReportLookedAt(reports[0]!.id, reviewer, { db });
    await markStudioReportLookedAt(reports[1]!.id, reviewer, { db });
    const [stillHidden] = await db
      .select()
      .from(schema.studioPieces)
      .where(eq(schema.studioPieces.id, piece.id));
    expect(stillHidden?.status).toBe('hidden');

    await markStudioReportLookedAt(reports[2]!.id, reviewer, { db });
    const [restored] = await db
      .select()
      .from(schema.studioPieces)
      .where(eq(schema.studioPieces.id, piece.id));
    expect(restored?.status).toBe('published');
    expect(await getPublishedPieceBySlug(piece.slug, 'en', { db })).not.toBeNull();
  });

  it('does not un-hide a piece that an administrator hid when a report is looked at', async () => {
    const piece = await createPiece();
    await saveStudioVersion(
      piece.id,
      { content: toolGuidePair(), actorId: reviewer },
      { db },
    );
    await publishPiece({
      pieceId: piece.id,
      actorId: reviewer,
      version: 1,
      options: { db },
    });
    const reporter = await seedUser(db);
    const report = await reportStudioPiece(
      reporter,
      piece.id,
      { reason: 'unsafe', details: 'The cleaning step leaves the cover open.' },
      { db },
    );
    await hidePiece({
      pieceId: piece.id,
      actorId: reviewer,
      version: 1,
      options: { db },
    });
    await markStudioReportLookedAt(report.id, reviewer, { db });
    const [row] = await db
      .select()
      .from(schema.studioPieces)
      .where(eq(schema.studioPieces.id, piece.id));
    expect(row?.status).toBe('hidden');
  });

  it('creates a new numbered version on restore and resets trust to general_ai', async () => {
    const piece = await createPiece();
    const first = toolGuidePair();
    await saveStudioVersion(piece.id, { content: first, actorId: reviewer }, { db });
    await approvePiece({
      pieceId: piece.id,
      actorId: reviewer,
      version: 1,
      checklist: CHECKLIST,
      options: { db },
    });
    const second = toolGuidePair();
    const firstBlock = second.en.blocks[0];
    if (firstBlock?.type === 'text') {
      firstBlock.body = `${firstBlock.body} Added sentence for version two.`;
    }
    await saveStudioVersion(piece.id, { content: second, actorId: reviewer }, { db });
    const comparison = await compareStudioVersions(piece.id, 1, 2, { db });
    expect(comparison.en.blocks.some((block) => block.status === 'changed')).toBe(true);

    const restored = await restoreStudioVersion(piece.id, 1, reviewer, { db });
    expect(restored.version.version).toBe(3);
    expect(restored.piece.latestVersion).toBe(3);
    expect(restored.piece.status).toBe('review');
    expect(restored.piece.trust).toBe('general_ai');
    const stored = restored.version.content as unknown as typeof first;
    expect(stored.en).toEqual(first.en);
    expect(stored.ar).toEqual(first.ar);
  });

  it('enforces return reason lengths and the version guard for review decisions', async () => {
    const piece = await createPiece();
    await saveStudioVersion(
      piece.id,
      { content: toolGuidePair(), actorId: reviewer },
      { db },
    );
    await expect(
      sendBackPiece({
        pieceId: piece.id,
        actorId: reviewer,
        version: 1,
        reason: 'Too short',
        options: { db },
      }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    const reason = 'The step about the capacitor must say to wait five minutes after unplugging.';
    const sent = await sendBackPiece({
      pieceId: piece.id,
      actorId: reviewer,
      version: 1,
      reason,
      options: { db },
    });
    expect(sent.status).toBe('returned');
    expect(sent.returnReason).toBe(reason);
    await expect(
      publishPiece({
        pieceId: piece.id,
        actorId: reviewer,
        version: 1,
        options: { db },
      }),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });
  });

  it('raises risk monotonically and records the administrator action', async () => {
    const piece = await createPiece();
    const raised = await raisePieceRisk({
      pieceId: piece.id,
      actorId: reviewer,
      riskLevel: 'high',
      options: { db },
    });
    expect(raised.riskLevel).toBe('high');
    await expect(
      raisePieceRisk({
        pieceId: piece.id,
        actorId: reviewer,
        riskLevel: 'caution',
        options: { db },
      }),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'cannot_lower_risk' },
    });
    const same = await raisePieceRisk({
      pieceId: piece.id,
      actorId: reviewer,
      riskLevel: 'high',
      options: { db },
    });
    expect(same.riskLevel).toBe('high');
    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(and(eq(schema.auditLog.action, 'studio.raise_risk'), eq(schema.auditLog.target, `piece:${piece.id}`)));
    expect(audits).toHaveLength(1);
  });

  it('requires all five checklist boxes for expert approval and records own-piece approval', async () => {
    const piece = await createPiece();
    await saveStudioVersion(
      piece.id,
      { content: toolGuidePair(), actorId: reviewer },
      { db },
    );
    await expect(
      approvePiece({
        pieceId: piece.id,
        actorId: reviewer,
        version: 1,
        checklist: { ...CHECKLIST, sources: false },
        options: { db },
      }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    const ok = await approvePiece({
      pieceId: piece.id,
      actorId: reviewer,
      version: 1,
      checklist: CHECKLIST,
      options: { db },
    });
    expect(ok.trust).toBe('expert');
    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.action, 'studio.approve'));
    expect(audits).toHaveLength(1);
    expect(audits[0]?.data).toMatchObject({ ownPiece: true });
  });
});
