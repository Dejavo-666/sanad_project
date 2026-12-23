import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AppError } from '@/lib/errors';
import { apiRoute } from '@/server/http';
import {
  compareSharedFixVersions,
  editSharedFix,
  getAdminFix,
  restoreSharedFix,
  setSharedFixAction,
} from '@/modules/studio/fixes-admin';

export const dynamic = 'force-dynamic';

const bodySchema = z.union([
  z.object({ action: z.enum(['hide', 'approve', 'queue']) }).strict(),
  z
    .object({
      action: z.literal('edit'),
      content: z.unknown(),
      note: z.string().max(500).nullable().optional(),
      expectedVersion: z.coerce.number().int().min(1),
    })
    .strict(),
  z
    .object({
      action: z.literal('restore'),
      version: z.coerce.number().int().min(1),
      expectedVersion: z.coerce.number().int().min(1),
    })
    .strict(),
  z
    .object({
      action: z.literal('compare'),
      fromVersion: z.coerce.number().int().min(1),
      toVersion: z.coerce.number().int().min(1),
    })
    .strict(),
]);

export const GET = apiRoute(
  { auth: 'reviewer' },
  async ({ params }) => {
    const result = await getAdminFix(params.id ?? '');
    if (!result) throw new AppError('not_found', 404);
    return NextResponse.json(result);
  },
);

export const POST = apiRoute(
  { auth: 'reviewer', body: bodySchema },
  async ({ user, params, body }) => {
    const fixId = params.id ?? '';
    if (body.action === 'edit') {
      return NextResponse.json(
        await editSharedFix(user.id, fixId, {
          content: body.content,
          note: body.note ?? null,
          expectedVersion: body.expectedVersion,
        }),
      );
    }
    if (body.action === 'restore') {
      return NextResponse.json(
        await restoreSharedFix(user.id, fixId, body.version, {
          expectedVersion: body.expectedVersion,
        }),
      );
    }
    if (body.action === 'compare') {
      return NextResponse.json(
        await compareSharedFixVersions(fixId, body.fromVersion, body.toVersion),
      );
    }
    return NextResponse.json(
      await setSharedFixAction(user.id, fixId, body.action),
    );
  },
);
