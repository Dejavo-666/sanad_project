import 'server-only';
import { eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { communityProfiles, user } from '@/db/schema';
import { AppError } from '@/lib/errors';

export const SHARING_PAUSE_DAYS = [1, 7, 30] as const;
export type SharingPauseDays = (typeof SHARING_PAUSE_DAYS)[number];

export async function setSharingSuspendedUntil(
  db: Db,
  userId: string,
  until: Date | null,
  now: Date = new Date(),
): Promise<void> {
  const [existing] = await db
    .select({ userId: communityProfiles.userId })
    .from(communityProfiles)
    .where(eq(communityProfiles.userId, userId))
    .limit(1);
  if (!existing) {
    const [userRow] = await db
      .select({ name: user.name })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);
    if (!userRow) {
      throw new AppError('not_found', 404);
    }
    const baseHandle = `member-${userId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 18)}`;
    await db
      .insert(communityProfiles)
      .values({
        userId,
        handle: baseHandle,
        displayName: userRow.name.trim().slice(0, 80) || 'Member',
        visibility: 'everyone',
        seenAt: now,
        sharingSuspendedUntil: until,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing();
  }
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
