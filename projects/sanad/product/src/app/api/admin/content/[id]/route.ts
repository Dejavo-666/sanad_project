import { NextResponse } from 'next/server';
import { AppError } from '@/lib/errors';
import { apiRoute } from '@/server/http';
import {
  approvePiece,
  hidePiece,
  listStudioVersions,
  markPieceStillCorrect,
  publishPiece,
  raisePieceRisk,
  restoreStudioVersion,
  retryPiece,
  saveStudioVersion,
  sendBackPiece,
  showPiece,
} from '@/modules/studio/service';
import { getStudioPieceDetail } from '@/modules/studio/service';
import { studioReviewActionSchema } from '@/modules/studio/types';

export const dynamic = 'force-dynamic';

export const GET = apiRoute(
  { auth: 'reviewer' },
  async ({ params }) => {
    const pieceId = params.id ?? '';
    const detail = await getStudioPieceDetail(pieceId);
    if (!detail) throw new AppError('not_found', 404);
    const versions = await listStudioVersions(pieceId);
    return NextResponse.json({ detail, versions });
  },
);

export const POST = apiRoute(
  { auth: 'reviewer', body: studioReviewActionSchema },
  async ({ user, params, body }) => {
    const pieceId = params.id ?? '';
    // Every action names the version the person was looking at.
    if (body.version === undefined && body.action !== 'retry') {
      throw new AppError('bad_request', 400, { detail: 'version_required' });
    }
    const base = { pieceId, actorId: user.id, version: body.version };
    switch (body.action) {
      case 'publish': {
        const piece = await publishPiece(base);
        return NextResponse.json({ piece });
      }
      case 'approve': {
        const piece = await approvePiece({ ...base, checklist: body.checklist });
        return NextResponse.json({ piece });
      }
      case 'send_back': {
        const piece = await sendBackPiece({ ...base, reason: body.reason });
        return NextResponse.json({ piece });
      }
      case 'hide': {
        const piece = await hidePiece(base);
        return NextResponse.json({ piece });
      }
      case 'show': {
        const piece = await showPiece(base);
        return NextResponse.json({ piece });
      }
      case 'raise_risk': {
        const piece = await raisePieceRisk({ ...base, riskLevel: body.riskLevel });
        return NextResponse.json({ piece });
      }
      case 'retry': {
        const result = await retryPiece(base);
        return NextResponse.json(result);
      }
      case 'edit': {
        const content = body.content as {
          en: Parameters<typeof saveStudioVersion>[1]['content']['en'];
          ar: Parameters<typeof saveStudioVersion>[1]['content']['ar'];
        };
        if (!content || typeof content !== 'object' || !('en' in content) || !('ar' in content)) {
          throw new AppError('bad_request', 400, { detail: 'content_required' });
        }
        const result = await saveStudioVersion(pieceId, {
          content,
          note: body.note ?? null,
          actorId: user.id,
          expectedVersion: body.version,
        });
        return NextResponse.json(result);
      }
      case 'restore': {
        if (body.restoreVersion === undefined) {
          throw new AppError('bad_request', 400, { detail: 'version_required' });
        }
        const result = await restoreStudioVersion(pieceId, body.restoreVersion, user.id, {
          expectedVersion: body.version,
        });
        return NextResponse.json(result);
      }
      case 'still_correct': {
        const piece = await markPieceStillCorrect(
          pieceId,
          user.id,
          body.outdatedAfter,
          { version: body.version },
        );
        return NextResponse.json({ piece });
      }
      default:
        throw new AppError('bad_request', 400, { detail: 'action_invalid' });
    }
  },
);
