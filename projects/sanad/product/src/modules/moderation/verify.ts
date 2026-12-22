import 'server-only';
import crypto from 'node:crypto';
import { and, eq, isNotNull, isNull, ne, or } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { moderationDecisions, posts, userProfiles, type UserRole } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { audit } from '@/server/audit';
import { resolveModerationDb } from './db';
import { computeVerifiedHash } from './verify-hash';
import { verificationChecksSchema, type VerificationChecks } from './types';

export type VerifyActor = string | { id: string; role?: UserRole };
export type VerifyServiceOptions = { db?: Db; now?: Date };

async function resolveActor(
  db: Db,
  actor: VerifyActor,
): Promise<{ id: string; role: UserRole }> {
  if (typeof actor === 'string') {
    const [row] = await db
      .select({ role: userProfiles.role })
      .from(userProfiles)
      .where(eq(userProfiles.userId, actor))
      .limit(1);
    return { id: actor, role: row?.role ?? 'user' };
  }
  if (actor.role) return { id: actor.id, role: actor.role };
  const [row] = await db
    .select({ role: userProfiles.role })
    .from(userProfiles)
    .where(eq(userProfiles.userId, actor.id))
    .limit(1);
  return { id: actor.id, role: row?.role ?? 'user' };
}

export async function verifyPost(
  actor: VerifyActor,
  postId: string,
  rawChecks: VerificationChecks,
  opts: VerifyServiceOptions = {},
): Promise<typeof posts.$inferSelect> {
  const db = await resolveModerationDb(opts.db);
  const now = opts.now ?? new Date();
  const resolved = await resolveActor(db, actor);
  if (resolved.role !== 'reviewer' && resolved.role !== 'admin') {
    throw new AppError('forbidden', 403, { detail: 'reviewer_required' });
  }
  const parsedChecks = verificationChecksSchema.safeParse(rawChecks);
  if (
    !parsedChecks.success ||
    !parsedChecks.data.causeFitsSymptoms ||
    !parsedChecks.data.stepsSafeComplete ||
    !parsedChecks.data.partsFit ||
    !parsedChecks.data.valuesSourced
  ) {
    throw new AppError('bad_request', 400, { detail: 'verify_checks' });
  }
  const [row] = await db
    .select()
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);
  if (!row) throw new AppError('not_found', 404);
  if (row.userId === resolved.id) {
    throw new AppError('forbidden', 403, { detail: 'own_content' });
  }
  if (
    row.kind !== 'project' ||
    row.status !== 'published' ||
    row.heldAt !== null
  ) {
    throw new AppError('bad_request', 400, { detail: 'verify_not_allowed' });
  }
  const hash = computeVerifiedHash({
    title: row.title,
    body: row.body,
    share: row.share,
    videoDescription: row.videoDescription,
    version: row.version,
  });
  if (row.verifiedHash === hash && row.verifiedAt !== null) {
    return row;
  }
  const [updated] = await db
    .update(posts)
    .set({
      verifiedAt: now,
      verifiedBy: resolved.id,
      verifiedHash: hash,
      trust: 'expert',
      updatedAt: now,
    })
    .where(
      and(
        eq(posts.id, postId),
        eq(posts.version, row.version),
        eq(posts.status, 'published'),
        isNull(posts.heldAt),
        or(isNull(posts.verifiedHash), ne(posts.verifiedHash, hash)),
      ),
    )
    .returning();
  if (!updated) {
    const [again] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);
    if (again && again.verifiedHash === hash && again.verifiedAt !== null) {
      return again;
    }
    throw new AppError('conflict', 409, { detail: 'already_decided' });
  }
  await db.insert(moderationDecisions).values({
    id: crypto.randomUUID(),
    target: `post:${postId}`,
    source: 'human',
    decision: 'verify',
    reasons: ['verify'],
    reviewerId: resolved.id,
    caseId: null,
    targetType: 'post',
    targetId: postId,
    note: null,
    until: null,
    createdAt: now,
  });
  await audit(
    {
      actorId: resolved.id,
      action: 'moderation.verify',
      target: `post:${postId}`,
      data: { version: row.version },
    },
    db,
  );
  return updated;
}

export async function unverifyPost(
  actor: VerifyActor,
  postId: string,
  opts: VerifyServiceOptions = {},
): Promise<typeof posts.$inferSelect> {
  const db = await resolveModerationDb(opts.db);
  const now = opts.now ?? new Date();
  const resolved = await resolveActor(db, actor);
  if (resolved.role !== 'reviewer' && resolved.role !== 'admin') {
    throw new AppError('forbidden', 403, { detail: 'reviewer_required' });
  }
  const [row] = await db
    .select()
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);
  if (!row) throw new AppError('not_found', 404);
  if (row.userId === resolved.id) {
    throw new AppError('forbidden', 403, { detail: 'own_content' });
  }
  const [updated] = await db
    .update(posts)
    .set({
      verifiedAt: null,
      verifiedBy: null,
      verifiedHash: null,
      trust: 'community',
      updatedAt: now,
    })
    .where(
      and(
        eq(posts.id, postId),
        eq(posts.version, row.version),
        or(isNotNull(posts.verifiedAt), isNotNull(posts.verifiedHash)),
      ),
    )
    .returning();
  if (!updated) {
    const [again] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);
    if (
      again &&
      again.verifiedAt === null &&
      again.verifiedHash === null &&
      again.verifiedBy === null
    ) {
      return again;
    }
    throw new AppError('conflict', 409, { detail: 'already_decided' });
  }
  await db.insert(moderationDecisions).values({
    id: crypto.randomUUID(),
    target: `post:${postId}`,
    source: 'human',
    decision: 'unverify',
    reasons: ['unverify'],
    reviewerId: resolved.id,
    caseId: null,
    targetType: 'post',
    targetId: postId,
    note: null,
    until: null,
    createdAt: now,
  });
  await audit(
    {
      actorId: resolved.id,
      action: 'moderation.unverify',
      target: `post:${postId}`,
      data: { version: row.version },
    },
    db,
  );
  return updated;
}
