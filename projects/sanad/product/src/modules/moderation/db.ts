import 'server-only';
import { and, desc, eq, gte } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  comments,
  communityProfiles,
  posts,
  type ModerationReasonData,
  type RiskLevel,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { getRisk } from '@/modules/safety/service';
import { logEvent } from '@/server/log';
import { getCommunityPolicyVersion } from './policy-content';

export type ModerationServiceOptions = {
  db?: Db;
  storage?: unknown;
  now?: Date;
};

export async function resolveModerationDb(db?: Db): Promise<Db> {
  if (db) return db;
  const remembered = (globalThis as { __sanadActiveTestDb__?: Db })
    .__sanadActiveTestDb__;
  return remembered ?? (await getDb());
}

export async function assertNotSuspended(
  db: Db,
  userId: string,
  now: Date = new Date(),
): Promise<void> {
  const [profile] = await db
    .select({ until: communityProfiles.sharingSuspendedUntil })
    .from(communityProfiles)
    .where(eq(communityProfiles.userId, userId))
    .limit(1);
  if (profile?.until && profile.until.getTime() > now.getTime()) {
    throw new AppError('forbidden', 403, {
      detail: 'sharing_suspended',
      until: profile.until.toISOString(),
    });
  }
}

export function assertRulesAccepted(profile: {
  rulesAcceptedAt: Date | null;
  rulesVersion: number | null;
}): void {
  const version = getCommunityPolicyVersion();
  if (!profile.rulesAcceptedAt || profile.rulesVersion !== version) {
    throw new AppError('conflict', 409, { detail: 'rules_required' });
  }
}

export async function requireRulesAccepted(
  db: Db,
  userId: string,
): Promise<typeof communityProfiles.$inferSelect> {
  const [row] = await db
    .select()
    .from(communityProfiles)
    .where(eq(communityProfiles.userId, userId))
    .limit(1);
  if (!row) {
    throw new AppError('conflict', 409, { detail: 'profile_required' });
  }
  assertRulesAccepted(row);
  return row;
}

export function recordOf(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function collectStrings(
  value: unknown,
  out: string[],
  depth = 0,
  seen = new Set<unknown>(),
): void {
  if (value === null || value === undefined || depth > 6) return;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed) out.push(trimmed);
    return;
  }
  if (typeof value !== 'object') return;
  if (seen.has(value)) return;
  seen.add(value);
  if (Array.isArray(value)) {
    for (const item of value) {
      collectStrings(item, out, depth + 1, seen);
    }
    return;
  }
  for (const item of Object.values(value as Record<string, unknown>)) {
    collectStrings(item, out, depth + 1, seen);
  }
}

export function postTextForModeration(row: {
  title: string;
  body: string;
  videoDescription: string | null;
  share: unknown;
}): string {
  // Callers pass the title separately to the quick rules and AI prompt. The
  // snapshot repeats the title and the body: each text is checked once.
  const parts: string[] = [];
  collectStrings([row.body, row.videoDescription, row.share], parts);
  const title = row.title.trim();
  return Array.from(new Set(parts))
    .filter((part) => part !== title)
    .join('\n')
    .slice(0, 20_000);
}

export async function recentTextsForUser(
  db: Db,
  userId: string,
  now: Date = new Date(),
  exclude?: { targetType: 'post' | 'comment'; targetId: string },
): Promise<string[]> {
  const since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const [postRows, commentRows] = await Promise.all([
    db
      .select({
        id: posts.id,
        title: posts.title,
        body: posts.body,
        videoDescription: posts.videoDescription,
        share: posts.share,
      })
      .from(posts)
      .where(and(eq(posts.userId, userId), gte(posts.createdAt, since)))
      .orderBy(desc(posts.createdAt))
      .limit(50),
    db
      .select({ id: comments.id, body: comments.body })
      .from(comments)
      .where(and(eq(comments.userId, userId), gte(comments.createdAt, since)))
      .orderBy(desc(comments.createdAt))
      .limit(50),
  ]);
  const texts: string[] = [];
  for (const row of postRows) {
    if (exclude?.targetType === 'post' && row.id === exclude.targetId) continue;
    texts.push(postTextForModeration(row));
    if (row.body.trim().length > 0) texts.push(row.body);
  }
  for (const row of commentRows) {
    if (exclude?.targetType === 'comment' && row.id === exclude.targetId) {
      continue;
    }
    texts.push(row.body);
  }
  return texts;
}

export async function getProjectRiskLevel(
  db: Db,
  projectId: string | null | undefined,
): Promise<RiskLevel | null> {
  if (!projectId) return null;
  try {
    const risk = await getRisk(projectId, { db });
    return risk?.level ?? null;
  } catch (error) {
    logEvent('warn', 'moderation.project_risk_failed', {
      projectId,
      reason: error instanceof Error ? error.name : 'unknown',
    });
    // An unknown level must not publish by itself: a person decides.
    return 'high';
  }
}

export function moderationReason(
  code: string,
  extra: Partial<ModerationReasonData> = {},
): ModerationReasonData {
  return { code, ...extra };
}
