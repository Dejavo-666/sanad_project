import 'server-only';
import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { communityProfiles, user } from '@/db/schema';
import { AppError } from '@/lib/errors';

export const SHARING_PAUSE_DAYS = [1, 7, 30] as const;
export type SharingPauseDays = (typeof SHARING_PAUSE_DAYS)[number];

/**
 * A pause is kept on the community profile. For somebody who never opened the
 * community an empty one is made that nobody can see; `seenAt` stays empty, so
 * the person still chooses a name and who may see them on their first visit.
 */
async function ensureProfileForPause(db: Db, userId: string, now: Date): Promise<void> {
  const [existing] = await db
    .select({ userId: communityProfiles.userId })
    .from(communityProfiles)
    .where(eq(communityProfiles.userId, userId))
    .limit(1);
  if (existing) return;
  const [userRow] = await db
    .select({ name: user.name })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  if (!userRow) throw new AppError('not_found', 404);
  await db
    .insert(communityProfiles)
    .values({
      userId,
      handle: `member-${crypto.randomBytes(6).toString('hex')}`,
      displayName: userRow.name.trim().slice(0, 80) || 'Member',
      visibility: 'nobody',
      seenAt: null,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing({ target: communityProfiles.userId });
}

export async function setSharingSuspendedUntil(
  db: Db,
  userId: string,
  until: Date | null,
  now: Date = new Date(),
): Promise<void> {
  if (until !== null) await ensureProfileForPause(db, userId, now);
  await db
    .update(communityProfiles)
    .set({ sharingSuspendedUntil: until, updatedAt: now })
    .where(eq(communityProfiles.userId, userId));
}

export async function pauseUserSharing(
  db: Db,
  _actorId: string,
  targetUserId: string,
  days: number,
  options: { now?: Date } = {},
): Promise<Date> {
  const now = options.now ?? new Date();
  if (!SHARING_PAUSE_DAYS.includes(days as SharingPauseDays)) {
    throw new AppError('bad_request', 400, { detail: 'invalid_days' });
  }
  const until = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  await setSharingSuspendedUntil(db, targetUserId, until, now);
  return until;
}

export async function resumeUserSharing(
  db: Db,
  targetUserId: string,
  options: { now?: Date } = {},
): Promise<void> {
  await setSharingSuspendedUntil(db, targetUserId, null, options.now ?? new Date());
}
