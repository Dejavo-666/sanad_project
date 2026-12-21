import 'server-only';
import crypto from 'node:crypto';
import { and, asc, eq, inArray, or, sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { blocks, follows } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { isBlockedBetween, resolveCommunityDb } from './feed';
import { requireCommunityProfile } from './profile';
import {
  resolveTargetProfile,
  type SocialServiceOptions,
  type SocialTarget,
} from './social-common';
import { MAX_FOLLOWS } from './types';

export async function followUser(
  followerId: string,
  target: SocialTarget,
  opts: SocialServiceOptions = {},
): Promise<{ following: true; handle: string; followersCount: number }> {
  const db = await resolveCommunityDb(opts.db);
  const now = opts.now ?? new Date();
  await requireCommunityProfile(followerId, { db });
  const resolved = await resolveTargetProfile(db, target);
  if (resolved.userId === followerId) {
    throw new AppError('bad_request', 400, { detail: 'self_follow' });
  }
  if (await isBlockedBetween(db, followerId, resolved.userId)) {
    throw new AppError('forbidden', 403, { detail: 'blocked' });
  }

  const insertedId = crypto.randomUUID();
  const [inserted] = await db
    .insert(follows)
    .values({
      id: insertedId,
      followerId,
      followedId: resolved.userId,
      createdAt: now,
    })
    .onConflictDoNothing({
      target: [follows.followerId, follows.followedId],
    })
    .returning({ id: follows.id });

  if (inserted) {
    const rows = await db
      .select({ id: follows.id })
      .from(follows)
      .where(eq(follows.followerId, followerId))
      .orderBy(asc(follows.createdAt), asc(follows.id));
    if (rows.length > MAX_FOLLOWS) {
      const extraIds = rows.slice(MAX_FOLLOWS).map((row) => row.id);
      await db.delete(follows).where(inArray(follows.id, extraIds));
      if (extraIds.includes(inserted.id)) {
        throw new AppError('limit_reached', 429, { detail: 'follow_limit' });
      }
    }
  }

  const [countRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(follows)
    .where(eq(follows.followedId, resolved.userId));
  return {
    following: true,
    handle: resolved.handle,
    followersCount: Number(countRow?.count ?? 0),
  };
}

export async function unfollowUser(
  followerId: string,
  target: SocialTarget,
  opts: SocialServiceOptions = {},
): Promise<{ following: false; handle: string }> {
  const db = await resolveCommunityDb(opts.db);
  const resolved = await resolveTargetProfile(db, target);
  if (resolved.userId === followerId) {
    throw new AppError('bad_request', 400, { detail: 'self_follow' });
  }
  await db
    .delete(follows)
    .where(
      and(
        eq(follows.followerId, followerId),
        eq(follows.followedId, resolved.userId),
      ),
    );
  return { following: false, handle: resolved.handle };
}

export async function blockUser(
  blockerId: string,
  target: SocialTarget,
  opts: SocialServiceOptions = {},
): Promise<{ blocked: true; handle: string }> {
  const db = await resolveCommunityDb(opts.db);
  const now = opts.now ?? new Date();
  const resolved = await resolveTargetProfile(db, target);
  if (resolved.userId === blockerId) {
    throw new AppError('bad_request', 400, { detail: 'self_block' });
  }
  await db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await txDb
      .insert(blocks)
      .values({
        id: crypto.randomUUID(),
        blockerId,
        blockedId: resolved.userId,
        createdAt: now,
      })
      .onConflictDoNothing({
        target: [blocks.blockerId, blocks.blockedId],
      });
    await txDb
      .delete(follows)
      .where(
        or(
          and(
            eq(follows.followerId, blockerId),
            eq(follows.followedId, resolved.userId),
          ),
          and(
            eq(follows.followerId, resolved.userId),
            eq(follows.followedId, blockerId),
          ),
        ),
      );
  });
  return { blocked: true, handle: resolved.handle };
}

export async function unblockUser(
  blockerId: string,
  target: SocialTarget,
  opts: SocialServiceOptions = {},
): Promise<{ blocked: false; handle: string }> {
  const db = await resolveCommunityDb(opts.db);
  const resolved = await resolveTargetProfile(db, target);
  await db
    .delete(blocks)
    .where(
      and(
        eq(blocks.blockerId, blockerId),
        eq(blocks.blockedId, resolved.userId),
      ),
    );
  return { blocked: false, handle: resolved.handle };
}
