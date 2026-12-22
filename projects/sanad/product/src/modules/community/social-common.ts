import 'server-only';
import type { Db } from '@/db/client';
import { AppError } from '@/lib/errors';
import { resolveProfileHandle } from './profile';

export type SocialServiceOptions = { db?: Db; now?: Date };

export type SocialTarget =
  | string
  | {
      handle?: string | null;
      userId?: string | null;
      targetUserId?: string | null;
      blockedId?: string | null;
    };

function extractTargetKey(target: SocialTarget): string {
  if (typeof target === 'string') return target;
  return (
    target.handle ??
    target.userId ??
    target.targetUserId ??
    target.blockedId ??
    ''
  );
}

export async function resolveTargetProfile(
  db: Db,
  target: SocialTarget,
): Promise<{ userId: string; handle: string }> {
  const resolved = await resolveProfileHandle(db, extractTargetKey(target));
  if (!resolved) {
    throw new AppError('not_found', 404);
  }
  return resolved;
}
